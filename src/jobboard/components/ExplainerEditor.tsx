'use client'

/**
 * The editable parts of /review/social/explainer, one per account: the source
 * (with other suggestions to swap to), the slide text, the caption and the
 * decision. Writes through /api/review/social/explainer and refreshes the
 * server page after each change.
 *
 * /review/social/charity uses the same editor with `series="charity"`: the
 * source is one of Doneer Effectief's top charities, and instead of a Forum
 * link James can paste the evaluator's report when its site can't be read.
 * The pasted report and his guidance sit in one box and go to the model
 * together; the server keeps the report for the next redraft (10 Dec 2026).
 */

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import s from './review.module.css'
import u from './ui.module.css'
import x from './social.module.css'

type Channel = 'linkedinPersonal' | 'instagram'
type SlideText = {
  cover: { headline: string; marked: string; sub: string }
  points: { heading: string; body: string }[]
}
type SeriesKey = 'explainer' | 'charity'
type SourceView = { key: string; kind: 'forum' | 'instagram' | 'charity'; title: string; author: string; url: string }

export type ExplainerItemView = {
  status: 'draft' | 'approved' | 'skipped' | 'posted'
  source: SourceView | null
  topic: string | null
  suggestions: (SourceView & { reason: string })[]
  slides: SlideText | null
  caption: string | null
  flags: string[]
  guidance: string | null
  /** Charity deep dives: when the report text this draft was written from was pasted, if it was. */
  pastedAt: string | null
  error: string | null
}

const LIMIT = { headline: 80, sub: 160, heading: 70, body: 300 }
/** As the server's PASTE_MIN (social/charity/pasted.ts), which this client file can't import. */
const PASTE_MIN = 1500
const CAPTION_LIMIT: Record<Channel, number> = { linkedinPersonal: 3000, instagram: 2200 }

async function send(payload: Record<string, unknown>) {
  const res = await fetch('/api/review/social/explainer', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong saving that. Try again.')
}

function useAct() {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  async function act(key: string, payload: Record<string, unknown>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    setBusy(key)
    setError(null)
    try {
      await send(payload)
      router.refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }
  return { busy, error, act }
}

const sourceLine = (src: SourceView) =>
  src.kind === 'charity'
    ? `${src.author}’s evaluation`
    : src.kind === 'forum'
      ? `EA Forum, by ${src.author}`
      : 'Centre for Effective Altruism on Instagram'

const NOUN: Record<SeriesKey, string> = { explainer: 'explainer', charity: 'deep dive' }

const pastedDay = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' })

function Field({
  label,
  value,
  limit,
  rows = 1,
  readOnly,
  onChange,
}: {
  label: string
  value: string
  limit: number
  rows?: number
  readOnly: boolean
  onChange: (v: string) => void
}) {
  return (
    <label className={s.noteField}>
      <span className={s.noteLabel}>
        {label}
        <span className={value.length > limit ? s.countBad : s.count}>
          {value.length} / {limit}
        </span>
      </span>
      {rows > 1 ? (
        <textarea
          className={u.suggestTextarea}
          rows={rows}
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input className={u.suggestTextarea} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

const ACCOUNT_LABEL: Record<Channel, string> = { linkedinPersonal: 'your LinkedIn', instagram: 'EA Netherlands’ Instagram' }

/**
 * Drafts one account's explainer from a Forum post James pastes, curated or
 * not. A linkpost's text belongs to the site it links to, so the server
 * refuses it unless James ticks that it is to be summarised with credit.
 */
export function ExplainerFromLink({ channel: fixed, replacing }: { channel?: Channel; replacing?: boolean }) {
  const { busy, error, act } = useAct()
  const [channel, setChannel] = useState<Channel>(fixed ?? 'linkedinPersonal')
  const [url, setUrl] = useState('')
  const [author, setAuthor] = useState('')
  const [summarise, setSummarise] = useState(false)
  const [guidance, setGuidance] = useState('')
  return (
    <details className={x.more}>
      <summary>Draft from a Forum link</summary>
      <p className={s.hint}>
        Paste any EA Forum post, curated or not. Posts written on the Forum are CC BY, so they can be adapted with
        credit. A linkpost (crossposted from a blog or Substack) isn’t covered by that: tick the box and it’s
        summarised in our own words, credited “Summarised from …” with a link.
      </p>
      {fixed ? null : (
        <label className={s.noteField}>
          <span className={s.noteLabel}>Account</span>
          <select className={u.suggestTextarea} value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>
            <option value="linkedinPersonal">Your LinkedIn</option>
            <option value="instagram">EA Netherlands’ Instagram</option>
          </select>
        </label>
      )}
      <label className={s.noteField}>
        <span className={s.noteLabel}>Forum link</span>
        <input
          className={u.suggestTextarea}
          type="url"
          placeholder="https://forum.effectivealtruism.org/posts/…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </label>
      <label className={s.noteField}>
        <span className={s.noteLabel}>Credit as (optional)</span>
        <input
          className={u.suggestTextarea}
          placeholder="Leave empty to use the Forum author’s name"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </label>
      <label className={s.hint}>
        <input type="checkbox" checked={summarise} onChange={(e) => setSummarise(e.target.checked)} /> If it’s a
        linkpost, summarise it in our own words with a credit and link
      </label>
      <label className={s.noteField}>
        <span className={s.noteLabel}>Guidance (optional)</span>
        <textarea
          className={u.suggestTextarea}
          rows={3}
          maxLength={1500}
          placeholder="For example: the Anthropic IPO is the day this goes live, so reference it to make the relevance clear."
          value={guidance}
          onChange={(e) => setGuidance(e.target.value)}
        />
      </label>
      <div className={s.actions}>
        <button
          className={`${u.btn} ${u.btnSolid}`}
          disabled={busy !== null || !url.trim()}
          onClick={() =>
            act(
              'link',
              { action: 'draft', channel, link: { url, summarise, author }, guidance: guidance.trim() || undefined },
              replacing
                ? 'Draft this account’s explainer from this post instead? The current slides and caption, and your edits, will be replaced.'
                : undefined,
            )
          }
        >
          {busy === 'link' ? 'Drafting…' : `Draft for ${ACCOUNT_LABEL[channel]}`}
        </button>
      </div>
      {error ? <p className={s.error}>{error}</p> : null}
    </details>
  )
}

/** Before anything is drafted for the week. */
export function ExplainerFirstDraft({ day, series = 'explainer' }: { day: string; series?: SeriesKey }) {
  const { busy, error, act } = useAct()
  const charity = series === 'charity'
  return (
    <div className={x.decision}>
      <p className={s.hint}>
        {charity
          ? `Nothing drafted for ${day} yet. The Thursday cron does this at 11:30; you can also do it now. It takes the next charity in each account’s rotation, reads the evaluator’s report and writes both deep dives, which takes a few minutes.`
          : `Nothing drafted for ${day} yet. The Wednesday cron does this at 11:30; you can also do it now. It picks a source for each account and writes both explainers, which takes a minute or two.`}
      </p>
      <div className={s.actions}>
        <button
          className={`${u.btn} ${u.btnSolid}`}
          disabled={busy !== null}
          onClick={() => act('draft', { action: 'draft', series })}
        >
          {busy === 'draft' ? 'Drafting…' : charity ? 'Draft this week’s deep dives' : 'Draft this week’s explainers'}
        </button>
      </div>
      {error ? <p className={s.error}>{error}</p> : null}
      {charity ? null : <ExplainerFromLink />}
    </div>
  )
}

export function ExplainerEditor({
  channel,
  item,
  report: savedReport = null,
  postingTime,
  series = 'explainer',
}: {
  series?: SeriesKey
  channel: Channel
  item: ExplainerItemView | null
  /** Charity deep dives: the report text James pasted for this charity, kept by the server. */
  report?: { text: string; pastedAt: string } | null
  postingTime: string
}) {
  const { busy, error, act } = useAct()
  const [slides, setSlides] = useState(item?.slides ?? null)
  const [caption, setCaption] = useState(item?.caption ?? null)
  // Both boxes open with what this draft was written from, so a redraft changes only what James changes.
  const [guidance, setGuidance] = useState(item?.guidance ?? '')
  const [report, setReport] = useState(savedReport?.text ?? '')
  const editable = item?.status === 'draft'
  const dirty =
    JSON.stringify(slides) !== JSON.stringify(item?.slides ?? null) || caption !== (item?.caption ?? null)
  const send = (action: string, extra: Record<string, unknown> = {}, confirmText?: string) =>
    act(action, { action, series, channel, ...extra }, confirmText)
  const charity = series === 'charity'
  const noun = NOUN[series]

  if (!item) {
    return (
      <div className={x.decision}>
        <p className={s.hint}>Nothing drafted for this account yet.</p>
        <div className={s.actions}>
          <button className={`${u.btn} ${u.btnSolid}`} disabled={busy !== null} onClick={() => send('draft')}>
            {busy === 'draft' ? 'Drafting…' : 'Draft it'}
          </button>
        </div>
        {error ? <p className={s.error}>{error}</p> : null}
        {charity ? null : <ExplainerFromLink channel={channel} />}
      </div>
    )
  }

  const setCover = (field: keyof SlideText['cover'], value: string) =>
    slides && setSlides({ ...slides, cover: { ...slides.cover, [field]: value } })
  const setPoint = (i: number, field: 'heading' | 'body', value: string) =>
    slides && setSlides({ ...slides, points: slides.points.map((p, j) => (j === i ? { ...p, [field]: value } : p)) })
  const swapWarning = `Draft this account’s ${noun} from this ${charity ? 'charity' : 'source'} instead? The current slides and caption, and your edits, will be replaced.`

  // Every redraft takes what's in the guidance box and, for a charity, the report box. The
  // report goes only when changed: the server already has the saved one, and an emptied box
  // tells it to read the evaluator's site again.
  const reportChanged = report.trim() !== (savedReport?.text ?? '').trim()
  const reportShort = report.trim().length > 0 && report.trim().length < PASTE_MIN
  const usingPaste = charity && report.trim().length >= PASTE_MIN
  const redraft = () =>
    send(
      'draft',
      {
        source: item.source?.key,
        guidance: guidance.trim() || undefined,
        ...(charity && reportChanged ? { pasted: report } : {}),
      },
      `Rewrite the slides and caption from ${usingPaste ? 'the report text you pasted' : 'the same source'}${guidance.trim() ? ', following your guidance' : ''}? Your edits will be lost.`,
    )
  const redraftLabel = guidance.trim()
    ? 'Redraft with this guidance'
    : charity && reportChanged
      ? report.trim()
        ? 'Redraft from this report text'
        : 'Redraft from the evaluator’s site'
      : 'Redraft'

  return (
    <>
      <div className={x.decision}>
        <p className={x.status}>
          {item.status === 'draft'
            ? 'Draft: waiting for you'
            : item.status === 'approved'
              ? `Approved: it goes out ${postingTime}`
              : item.status === 'skipped'
                ? 'Skipped this week'
                : 'Posted'}
        </p>
        {item.source ? (
          <p>
            From{' '}
            <a href={item.source.url} target="_blank" rel="noreferrer">
              {item.source.title}
            </a>{' '}
            <span className={x.pickMeta}>
              ({sourceLine(item.source)}
              {item.topic ? ` · ${item.topic}` : ''})
            </span>
          </p>
        ) : null}
        {item.error ? <p className={s.error}>{item.error}</p> : null}
        {item.flags.length ? (
          <div>
            <p className={s.noteLabel}>Check before approving</p>
            <ul className={x.flags}>
              {item.flags.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className={s.actions}>
          {editable ? (
            <>
              <button
                className={`${u.btn} ${u.btnSolid}`}
                disabled={busy !== null || !item.slides || dirty}
                title={dirty ? 'Save your edits first' : undefined}
                onClick={() => send('approve')}
              >
                {busy === 'approve' ? 'Approving…' : 'Approve'}
              </button>
              <button className={`${u.btn} ${u.btnSubtle}`} disabled={busy !== null} onClick={() => send('skip')}>
                Skip this week
              </button>
              <button
                className={`${u.btn} ${u.btnGhost}`}
                disabled={busy !== null || !item.source || reportShort}
                title={reportShort ? 'The report text below is too short' : undefined}
                onClick={redraft}
              >
                {busy === 'draft' ? 'Working…' : 'Redraft'}
              </button>
              <button
                className={`${u.btn} ${u.btnGhost}`}
                disabled={busy !== null}
                onClick={() =>
                  send(
                    'draft',
                    { pass: true },
                    charity
                      ? 'Leave this charity for a later week and take the next one in the rotation? This takes a few minutes.'
                      : 'Drop this source for good and pick a new one? This takes a minute or two.',
                  )
                }
              >
                Not this one
              </button>
            </>
          ) : item.status !== 'posted' ? (
            <button className={`${u.btn} ${u.btnSubtle}`} disabled={busy !== null} onClick={() => send('reopen')}>
              Reopen to edit
            </button>
          ) : null}
        </div>
        {error ? <p className={s.error}>{error}</p> : null}
        {editable && item.source ? (
          <div>
            <label className={s.noteField}>
              <span className={s.noteLabel}>Redraft with guidance</span>
              <textarea
                className={u.suggestTextarea}
                rows={3}
                maxLength={1500}
                placeholder="For example: the Anthropic IPO is the day this goes live, so reference it to make the relevance clear."
                value={guidance}
                onChange={(e) => setGuidance(e.target.value)}
              />
            </label>
            {item.guidance && guidance.trim() !== item.guidance ? (
              <p className={s.hint}>This draft followed: “{item.guidance}”</p>
            ) : null}
            {charity ? (
              <>
                <p className={s.hint}>
                  {savedReport
                    ? `You pasted this on ${pastedDay(savedReport.pastedAt)}. ${item.pastedAt ? 'This draft was written from it, and every' : 'Every'} redraft uses it, with your guidance if you add some. Edit it or paste a different report; empty the box to read the evaluator’s site instead.`
                    : `If the evaluator’s site can’t be read automatically, open the report on ${item.source.title}, select all, copy, and paste it here. It’s summarised in our own words and credited as usual, and every redraft uses it, with your guidance if you add some.`}
                </p>
                <label className={s.noteField}>
                  <span className={s.noteLabel}>The report’s text</span>
                  <textarea
                    className={u.suggestTextarea}
                    rows={report ? 8 : 4}
                    value={report}
                    onChange={(e) => setReport(e.target.value)}
                  />
                </label>
                {reportShort ? <p className={s.error}>That is too little text to be the report. Paste the whole page.</p> : null}
              </>
            ) : null}
            <div className={s.actions}>
              <button
                className={`${u.btn} ${u.btnSubtle}`}
                disabled={busy !== null || reportShort || (!guidance.trim() && !(charity && reportChanged))}
                onClick={redraft}
              >
                {busy === 'draft' ? 'Working…' : redraftLabel}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {editable && item.suggestions.length ? (
        <details className={x.more}>
          <summary>{charity ? 'Other charities, in rotation order' : 'Other suggestions for this account'}</summary>
          <ul className={x.picks}>
            {item.suggestions.map((sug) => (
              <li key={sug.key} className={x.account}>
                <div>
                  <a className={x.pickTitle} href={sug.url} target="_blank" rel="noreferrer">
                    {sug.title}
                  </a>
                  <div className={x.pickMeta}>
                    {sourceLine(sug)}. {sug.reason}
                  </div>
                </div>
                <button
                  className={`${u.btn} ${u.btnGhost} ${u.btnSmall}`}
                  disabled={busy !== null}
                  onClick={() => send('draft', { source: sug.key }, swapWarning)}
                >
                  Use this one
                </button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {editable && !charity ? <ExplainerFromLink channel={channel} replacing /> : null}

      {slides ? (
        <details className={x.more} open={editable}>
          <summary>Slide text</summary>
          <p className={s.hint}>
            {charity
              ? 'The card on the first slide (charity, cause, evaluator), the slide after it (what Doneer Effectief is, which charity) and the last slide (give, pledge, monthly email, credit) are added for you.'
              : 'For an essay from the Forum, the slide after the hook (what the Forum is, which essay, by whom) and the last slide (credit and the monthly email) are added for you.'}
          </p>
          <div className={x.lang}>
            <span className={x.pairHead}>Hook (first slide)</span>
            <Field label="Headline" value={slides.cover.headline} limit={LIMIT.headline} readOnly={!editable} onChange={(v) => setCover('headline', v)} />
            <Field
              label="Highlighted end of the headline"
              value={slides.cover.marked}
              limit={40}
              readOnly={!editable}
              onChange={(v) => setCover('marked', v)}
            />
            <Field label="Line below" value={slides.cover.sub} limit={LIMIT.sub} rows={3} readOnly={!editable} onChange={(v) => setCover('sub', v)} />
          </div>
          {slides.points.map((point, i) => (
            <div key={i} className={x.lang}>
              <span className={x.pairHead}>
                Slide {i + (item.source?.kind === 'instagram' ? 2 : 3)}
                {editable && slides.points.length > 3 ? (
                  <button
                    className={`${u.btn} ${u.btnGhost} ${u.btnSmall}`}
                    disabled={busy !== null}
                    onClick={() => setSlides({ ...slides, points: slides.points.filter((_, j) => j !== i) })}
                  >
                    Remove slide
                  </button>
                ) : null}
              </span>
              <Field label="Heading" value={point.heading} limit={LIMIT.heading} readOnly={!editable} onChange={(v) => setPoint(i, 'heading', v)} />
              <Field label="Text" value={point.body} limit={LIMIT.body} rows={5} readOnly={!editable} onChange={(v) => setPoint(i, 'body', v)} />
            </div>
          ))}
        </details>
      ) : null}

      {caption !== null ? (
        <label className={s.noteField}>
          <span className={s.noteLabel}>
            Caption
            <span className={caption.length > CAPTION_LIMIT[channel] ? s.countBad : s.count}>
              {caption.length} / {CAPTION_LIMIT[channel]}
            </span>
          </span>
          <textarea
            className={`${u.suggestTextarea} ${x.caption}`}
            value={caption}
            rows={12}
            readOnly={!editable}
            onChange={(e) => setCaption(e.target.value)}
            disabled={busy !== null}
          />
        </label>
      ) : null}

      {editable && slides && caption !== null ? (
        <div className={s.actions}>
          <button
            className={`${u.btn} ${u.btnSolid}`}
            disabled={busy !== null || !dirty}
            onClick={() => send('save', { slides, caption })}
          >
            {busy === 'save' ? 'Saving…' : 'Save edits'}
          </button>
          {dirty ? (
            <button
              className={`${u.btn} ${u.btnGhost}`}
              disabled={busy !== null}
              onClick={() => {
                setSlides(item.slides)
                setCaption(item.caption)
              }}
            >
              Undo edits
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  )
}
