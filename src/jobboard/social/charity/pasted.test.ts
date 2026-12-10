import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PASTE_MAX, reportToUse, type PastedReport } from './pasted'

const now = new Date('2026-12-10T10:00:00Z')
const amf: PastedReport = { charity: 'charity:amf', text: 'The AMF report…', pastedAt: '2026-12-09T08:00:00.000Z' }

test('pasted text with guidance: the text is used and kept', () => {
  assert.deepEqual(reportToUse('  New report text  ', null, 'charity:amf', now), {
    use: { charity: 'charity:amf', text: 'New report text', pastedAt: now.toISOString() },
    save: true,
    drop: false,
  })
})

test('a redraft that sends nothing reads what was pasted before (the bug of 10 Dec 2026)', () => {
  assert.deepEqual(reportToUse(undefined, amf, 'charity:amf', now), { use: amf, save: false, drop: false })
})

test('the same text sent again keeps its date and isn’t written twice', () => {
  assert.deepEqual(reportToUse(amf.text, amf, 'charity:amf', now), { use: amf, save: false, drop: false })
})

test('another charity’s paste is never used for this one', () => {
  assert.deepEqual(reportToUse(undefined, amf, 'charity:helen-keller', now), { use: null, save: false, drop: false })
})

test('an emptied box drops the paste, so the evaluator’s site is read again', () => {
  assert.deepEqual(reportToUse('   ', amf, 'charity:amf', now), { use: null, save: false, drop: true })
  assert.deepEqual(reportToUse('', null, 'charity:amf', now), { use: null, save: false, drop: false })
})

test('a very long paste is cut to what the model is given', () => {
  const { use } = reportToUse('x'.repeat(PASTE_MAX + 500), null, 'charity:amf', now)
  assert.equal(use?.text.length, PASTE_MAX)
})
