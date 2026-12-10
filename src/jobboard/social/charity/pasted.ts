/**
 * The report text James pasted for a charity deep dive, kept on the server
 * (10 Dec 2026).
 *
 * Some evaluators' sites turn the server away (GiveWell's), so James pastes the
 * report on /review/social/charity. The page reloads its editor after every
 * draft, so the paste box came back empty, and the next redraft (with his
 * guidance, say) went back to the evaluator's site and never saw the paste.
 * Now the text is kept per week and account, and every redraft of the same
 * charity on that account reads it, until James edits it, pastes another
 * report or empties the box.
 *
 * A document of its own rather than a field on the week's post: a report runs
 * to tens of thousands of characters, and seriesHistory reads every week's
 * items. The id has a dot, so, like the posts (../private-ids.ts), only a
 * request with a token can read it. The text is the evaluator's, not ours to
 * publish.
 */

import { writeClient } from '../../sanity/client'
import type { ExplainerChannel } from '../explainer/store'

/** Shorter than this isn't a whole report: a paragraph, or the wrong thing copied. */
export const PASTE_MIN = 1500
/** What the model is given of it. */
export const PASTE_MAX = 90_000

export type PastedReport = {
  /** Source key of the charity it is the report of. */
  charity: string
  text: string
  pastedAt: string
}

export const pastedId = (postDate: string, channel: ExplainerChannel) => `charityReport.${postDate}.${channel}`

export async function getPasted(postDate: string, channel: ExplainerChannel): Promise<PastedReport | null> {
  return writeClient().fetch<PastedReport | null>(`*[_id == $id][0]{ charity, text, pastedAt }`, {
    id: pastedId(postDate, channel),
  })
}

/**
 * What a draft of `charity` reads, given what came with the request (`sent`)
 * and what James pasted before (`stored`):
 * - text sent: that text, kept for the next redraft (unchanged text keeps its date);
 * - an empty box sent: nothing pasted; the stored text is dropped, so the
 *   evaluator's site is read again;
 * - nothing sent (Redraft, "Use this one", the cron): the stored text, if it
 *   is this charity's.
 */
export function reportToUse(
  sent: string | undefined,
  stored: PastedReport | null,
  charity: string,
  now: Date = new Date(),
): { use: PastedReport | null; save: boolean; drop: boolean } {
  const text = sent?.trim().slice(0, PASTE_MAX)
  if (text) {
    const same = stored?.charity === charity && stored.text === text
    return { use: same ? stored : { charity, text, pastedAt: now.toISOString() }, save: !same, drop: false }
  }
  if (sent !== undefined) return { use: null, save: false, drop: Boolean(stored) }
  return { use: stored?.charity === charity ? stored : null, save: false, drop: false }
}

/** Works out the pasted report for this draft and keeps the store in step. */
export async function pastedFor(
  postDate: string,
  channel: ExplainerChannel,
  charity: string,
  sent: string | undefined,
): Promise<PastedReport | null> {
  const stored = await getPasted(postDate, channel)
  const { use, save, drop } = reportToUse(sent, stored, charity)
  const id = pastedId(postDate, channel)
  // Kept before drafting, so a draft that fails doesn't lose what James pasted.
  if (save && use) await writeClient().createOrReplace({ _id: id, _type: 'charityReport', postDate, channel, ...use })
  if (drop) await writeClient().delete(id)
  return use
}
