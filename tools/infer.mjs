import { describe } from '../dist/describe.js'
import { infer } from '../dist/rules.js'
import { lookup } from './catalog.mjs'

function decide(input) {
  if (!input.startsWith('{')) return describe(input)
  try {
    return infer(JSON.parse(input))
  } catch {
    return { status: 'unsupported', question: 'Supply a valid JSON object.' }
  }
}

const input = process.argv.slice(2).join(' ').trim()
const examples = [
  'Group readings by station.',
  'Pair first with first, second with second.',
  'After the outer source completes, pair branches by position.',
  'Retry when the source fails.',
  'On error retry using one notifier factory.',
  'Close each batch when the same signal emits.',
  'Close each batch using a fresh closing signal per batch.',
  'Split the readings.'
]
for (const request of input ? [input] : examples) {
  const decision = decide(request)
  const answer = decision.status === 'resolved'
    ? { ...decision, originals: lookup(decision.name) }
    : decision
  console.log(JSON.stringify({ request, ...answer }, null, 2))
}
