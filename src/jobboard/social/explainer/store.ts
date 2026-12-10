/**
 * The weekly explainer: one Sanity document per Thursday, beside the jobs
 * post's (../store.ts), for the same reasons: written as a published document
 * straight away, edited only on /review/social/explainer, and not registered
 * in the Studio.
 *
 * Each account gets its own explainer from its own source (James, 11 Nov
 * 2026), so someone who follows both doesn't see the same carousel twice: one
 * for James's LinkedIn, one for EA Nederland's Instagram. Both in English
 * (James, 11 Nov 2026: he can't review Dutch with confidence).
 * Each has its own status (draft → approved → posted, or skipped), so one can
 * go out while the other is skipped.
 */

import { writeClient } from '../../sanity/client'
import { BY_DATE_QUERY, byDateParams, legacySocialId, privateSocialId } from '../private-ids'
import type { ChannelResult, PostStatus } from '../store'
import { sourceKey, type SourceRef } from './sources'
import { claimable } from '../once'
import { EXPLAINER, type Series } from './series'

/** The accounts an explainer goes to. */
export type ExplainerChannel = 'linkedinPersonal' | 'instagram'
export const EXPLAINER_CHANNELS: ExplainerChannel[] = ['linkedinPersonal', 'instagram']
/** Short forms for slide URLs. */
export const CHANNEL_CODE: Record<ExplainerChannel, string> = { linkedinPersonal: 'li', instagram: 'ig' }
export const EXPLAINER_LIMIT: Record<ExplainerChannel, number> = { linkedinPersonal: 3000, instagram: 2200 }

export const isExplainerChannel = (v: unknown): v is ExplainerChannel => v === 'linkedinPersonal' || v === 'instagram'

/**
 * One explainer's slides. The cover's `marked` is the phrase of its headline
 * that carries the yellow marker; the closing slide (credit, newsletter) is
 * drawn by the code and isn't stored.
 */
export type SlideText = {
  cover: { headline: string; marked: string; sub: string }
  points: { heading: string; body: string }[]
}

/** A source James was offered, with why it was suggested. */
export type Suggestion = SourceRef & { reason: string; topic: string }

/** One account's explainer for the week. */
export type ExplainerItem = {
  status: PostStatus
  source: SourceRef | null
  /** Short label for the topic ("Farmed animal welfare"), for rotating topics. */
  topic: string | null
  /** The other good candidates for this account, best first, to swap to. */
  suggestions: Suggestion[]
  slides: SlideText | null
  caption: string | null
  /** James's note for the model on the latest draft, if he redrafted with guidance. */
  guidance?: string | null
  /** Charity deep dives: when the report text this draft was written from was pasted, if it was (../charity/pasted.ts). */
  pastedAt?: string | null
  /** Things to check before approving: US-only figures, dates, claims the model wasn't sure of. */
  flags: string[]
  generatedAt: string | null
  approvedAt: string | null
  /** Set on approval: binds it to the exact slides and caption (../approval.ts). */
  seal?: string | null
  result?: ChannelResult | null
  error: string | null
}

export type ExplainerPost = {
  _id: string
  _type: 'explainerPost' | 'charityPost'
  _rev?: string
  /** The week's Thursday in Amsterdam, YYYY-MM-DD (Instagram posts the Sunday after). Also the id suffix. */
  postDate: string
  postAt: string
  linkedinPersonal: ExplainerItem | null
  instagram: ExplainerItem | null
  /** Source keys James turned down this week; never suggested again. */
  passed: string[]
}

/** Private (dotted) id; see ../private-ids.ts. */
export const explainerId = (postDate: string, series: Series = EXPLAINER) => privateSocialId(series.docType, postDate)

/** A week's post in a series: the essay explainer unless told otherwise. */
export async function getExplainer(postDate: string, series: Series = EXPLAINER): Promise<ExplainerPost | null> {
  return writeClient().fetch<ExplainerPost | null>(BY_DATE_QUERY, byDateParams(series.docType, postDate))
}

/**
 * Sources never to suggest again: anything approved, posted or skipped on
 * either account, and anything James passed on. Plus the latest topics, so
 * the weeks rotate.
 */
export async function usedSources(): Promise<{ used: Set<string>; recentTopics: string[] }> {
  const rows = await seriesHistory(EXPLAINER)
  const used = new Set<string>()
  const recentTopics: string[] = []
  for (const r of rows) {
    for (const c of EXPLAINER_CHANNELS) {
      const item = r[c]
      if (!item?.source) continue
      if (item.status !== 'draft') used.add(sourceKey(item.source))
      if ((item.status === 'approved' || item.status === 'posted') && item.topic) recentTopics.push(item.topic)
    }
    for (const k of r.passed ?? []) used.add(k)
  }
  return { used, recentTopics: recentTopics.slice(0, 6) }
}

/** Every week of a series, newest first. */
export async function seriesHistory(
  series: Series,
): Promise<Pick<ExplainerPost, 'postDate' | 'linkedinPersonal' | 'instagram' | 'passed'>[]> {
  return writeClient().fetch(
    `*[_type == $type] | order(postDate desc){ postDate, linkedinPersonal, instagram, passed }`,
    { type: series.docType },
  )
}

/** Saves a week's explainer on its private id, removing any public copy from before the move. */
export async function saveExplainer(post: Omit<ExplainerPost, '_type'>, series: Series = EXPLAINER): Promise<ExplainerPost> {
  const doc = { ...post, _id: explainerId(post.postDate, series), _type: series.docType }
  await writeClient()
    .transaction()
    .createOrReplace(doc)
    .delete(legacySocialId(series.docType, post.postDate))
    .commit()
  return (await getExplainer(post.postDate, series)) ?? (doc as ExplainerPost)
}

/** Sets fields on one account's explainer. */
export async function patchItem(
  postDate: string,
  channel: ExplainerChannel,
  set: Partial<ExplainerItem>,
  series: Series = EXPLAINER,
): Promise<ExplainerPost> {
  // The whole item, not `channel.field` paths: Sanity can't set into a null.
  const post = await getExplainer(postDate, series)
  const current = post?.[channel]
  if (!post || !current) throw new Error('There is no explainer for that account this week.')
  return writeClient()
    .patch(post._id)
    .ifRevisionId(post._rev!)
    .set({ [channel]: { ...current, ...set } })
    .commit<ExplainerPost>()
}

export async function patchExplainer(
  postDate: string,
  set: Partial<Omit<ExplainerPost, '_id' | '_type'>>,
): Promise<ExplainerPost> {
  // Patch whichever copy exists: a week saved before the move is still on its old id.
  const current = await getExplainer(postDate)
  return writeClient()
    .patch(current?._id ?? explainerId(postDate))
    .set(set)
    .commit<ExplainerPost>()
}

/**
 * Claims one account's approved explainer for this run (../once.ts). False if
 * it is no longer approved, is posted or being posted, or another run changed
 * the document first.
 */
export async function claimItem(
  postDate: string,
  channel: ExplainerChannel,
  claim: ChannelResult,
  now: Date,
  series: Series = EXPLAINER,
): Promise<boolean> {
  const post = await getExplainer(postDate, series)
  const item = post?.[channel]
  if (!post || !item || item.status !== 'approved' || !claimable(item.result, now)) return false
  try {
    await writeClient()
      .patch(post._id)
      .ifRevisionId(post._rev!)
      .set({ [channel]: { ...item, result: claim } })
      .commit()
    return true
  } catch (err) {
    if ((err as { statusCode?: number })?.statusCode === 409) return false
    throw err
  }
}
