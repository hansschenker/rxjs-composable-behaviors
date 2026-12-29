import { infer, type UseCase } from './rules.js'

// A deliberately bounded English front end. Match an entire supported intention,
// never count the words "on", "when" or "by". Keep business bindings outside
// the name. A structured caller can bypass this layer by using infer directly.
type Template = readonly [RegExp, UseCase]
const templates: readonly Template[] = [
  [/^(?:split|partition) (?:the )?\w+ (?:into|by) (?:matches and nonmatches|pass and fail|true and false|predicate|a predicate)$/, {goal: 'split', criterion: 'truth'}],
  [/^(?:put|send) matches and nonmatches (?:in|to) (?:two )?separate (?:paths|outputs)$/, {goal: 'split', criterion: 'truth'}],
  [/^select (?:a |the )?closing signal for each batch$/, {goal: 'batch', control: 'controlFactory'}],
  [/^select (?:a |the )?closing signal for each window$/, {goal: 'liveWindow', control: 'controlFactory'}],
  [/^(?:group|partition|split) (?:the )?\w+ by (?:the )?(?:key )?[a-z_]\w*$/, {goal: 'split', criterion: 'equalKeys'}],
  [/^(?:open |create |keep )?(?:one |a )?(?:live )?group (?:for each|per) (?:distinct )?[a-z_]\w*$/, {goal: 'split', criterion: 'equalKeys'}],
  [/^(?:split|partition|group) (?:the )?\w+$/, {goal: 'split'}],
  [/^(?:pair|combine) (?:the )?(?:values |inputs |readings )?by (?:position|index)$/, {goal: 'pair', criterion: 'position', event: 'none'}],
  [/^pair first with first second with second$/, {goal: 'pair', criterion: 'position', event: 'none'}],
  [/^(?:after|when|once) the (?:outer )?source completes? (?:pair|combine) (?:the )?(?:values |branches )?by (?:position|index)$/, {goal: 'pair', criterion: 'position', event: 'outerCompletion'}],
  [/^(?:connect (?:while|only while) (?:there are )?readers(?: are present)?|connect on the first reader disconnect on the last|connect on the first subscriber disconnect on the last)$/, {goal: 'manageConnection', criterion: 'readers'}],
  [/^combine (?:the )?latest(?: values)? (?:whenever|when|on) any (?:input|source)(?: emits| changes)?$/, {goal: 'combineLatest', event: 'anyInput'}],
  [/^combine (?:the )?latest(?: values)? (?:only )?(?:whenever|when|on) (?:the )?(?:main |primary )?source(?: emits| changes)?$/, {goal: 'combineLatest', event: 'primaryInput'}],
  [/^combine (?:the )?latest(?: values)?$/, {goal: 'combineLatest'}],
  [/^(?:on error|when the source fails|after failure) (?:use cached data|switch to (?:the )?(?:fallback|cache))$/, {goal: 'recover', event: 'failure', control: 'dataFactory'}],
  [/^(?:clean up|release resources) (?:on teardown|when the reader leaves)$/, {goal: 'cleanup'}],
  [/^(?:emit|return) (?:the )?(?:total )?count (?:on completion|when the source completes)$/, {goal: 'total'}],
  [/^(?:emit|return) (?:the )?final state (?:on completion|when the source completes)$/, {goal: 'finalState'}],
  [/^delay each (?:value|item) (?:until|using) (?:a |its )?(?:separate |own |per-item )(?:release )?signal(?: emits)?$/, {goal: 'postponeEach', control: 'controlFactory'}],
  [/^delay each (?:value|item) (?:by |for )?\d+ (?:ms|milliseconds?)$/, {goal: 'postponeEach', control: 'clock'}],
  [/^(?:keep|pass) (?:only )?(?:matching values|matches)$/, {goal: 'keepMatches'}],
  [/^(?:follow|keep) only the latest lookup$/, {goal: 'latestLookup'}],
  [/^schedule (?:delivery|notifications)(?: on a scheduler)?$/, {goal: 'scheduleDelivery'}],
  [/^schedule (?:subscription|connection)(?: on a scheduler)?$/, {goal: 'scheduleConnection'}],
  [/^(?:retry|try again)$/, {goal: 'reconnect', event: 'failure'}],
  [/^repeat$/, {goal: 'reconnect', event: 'completion'}]
]

const boundaries: readonly [RegExp, UseCase['control']][] = [
  [/^(?:on|using|with|when) (?:the |an? )?(?:existing|shared|supplied|same) (?:save |closing )?signal(?: emits)?$/, 'directSignal'],
  [/^(?:using|with) (?:a )?(?:new|fresh|separate) (?:closing )?signal (?:each time|per batch|per window)$/, 'controlFactory'],
  [/^every \d+ (?:ms|milliseconds?)$/, 'clock'],
  [/^every \d+ (?:values|items|readings)$/, 'count']
]

export function describe(text: string): ReturnType<typeof infer> {
  const s = text.trim().toLowerCase().replace(/[.!?]$/, '').replace(/,/g, ' ').replace(/\s+/g, ' ')
  const unsupported = { status: 'unsupported', question: 'Give one supported intention or use structured facts.' } as const
  if (/\b(?:not|never|except|unless|without|instead)\b/.test(s)) return unsupported

  if (/^(?:group|partition|split) .* by (?:time|duration|count|position|index)$/.test(s)) return unsupported
  if (/^group .* by (?:a )?predicate$/.test(s)) return infer({goal: 'split'})

  const batch = /^(?:close (?:each |the )?(batch|window)|buffer (values|items|readings)) (.+)$/.exec(s)
  if (batch) {
    const goal = batch[1] === 'window' ? 'liveWindow' : 'batch'
    if (goal === 'batch' && /^(on completion|when the source completes)$/.test(batch[3])) {
      return infer({goal, event: 'completion'})
    }
    if (batch[3].endsWith(goal === 'batch' ? 'per window' : 'per batch')) return unsupported
    for (const [pattern, control] of boundaries) {
      if (pattern.test(batch[3])) return infer({goal, control})
    }
    if (/^(on|using|with|when) (?:a |the )?(?:save |closing )?signal(?: emits)?$/.test(batch[3])) {
      return {status: 'clarify', field: 'control', choices: ['directSignal', 'controlFactory'],
        candidates: [goal === 'batch' ? 'bufferSignal' : 'windowSignal', goal === 'batch' ? 'bufferCloseWhen' : 'windowCloseWhen'],
        question: 'Is the signal supplied once, or selected separately for each boundary?'}
    }
  }

  // Normalize the same event in either word order, then read the independent wait.
  const restart = s
    .replace(/^(on error|after failure|when the source fails) (retry|try again|reconnect)\b/, '$2 on error')
    .replace(/^(on completion|after completion|when the source completes) (repeat|reconnect)\b/, '$2 on completion')
  const reaction = /^(retry|try again|repeat|reconnect) (?:on|when|after) (?:the source |an? )?(error|failure|fails|completion|completes)(?: (.+))?$/.exec(restart)
  if (reaction) {
    const event = ['error','failure','fails'].includes(reaction[2]) ? 'failure' : 'completion'
    if ((event === 'failure' && reaction[1] === 'repeat') ||
        (event === 'completion' && ['retry','try again'].includes(reaction[1]))) return unsupported
    const wait = reaction[3] ?? 'immediately'
    if (wait === 'immediately') return infer({goal: 'reconnect', event, control: 'immediate'})
    if (/^(?:after|by waiting) \d+ (?:ms|milliseconds?)$/.test(wait)) {
      return infer({goal: 'reconnect', event, control: 'delay'})
    }
    if (/^using (?:one|a) notifier factory$/.test(wait) ||
        /^(?:only )?(?:when|once|after) (?:the |a )?policy[ -]selected notifier (?:emits|gives permission)$/.test(wait)) {
      return infer({goal: 'reconnect', event, control: 'controlFactory'})
    }
    if (/^(?:only )?(?:when|once|after) (?:the |a )?notifier (?:emits|gives permission)$/.test(wait)) {
      return {status: 'clarify', field: 'control', choices: ['notifier factory', 'other signal'],
        candidates: [], question: 'Does one factory supply the notifier for the whole sequence of attempts?'}
    }
    return unsupported
  }
  if (/^retry (?:when|once) (?:back )?online$/.test(s)) {
    return { status: 'clarify', field: 'control', choices: ['persistent notifier', 'per-attempt check'],
      candidates: [], question: 'Does one notifier govern all failures, or do you check connectivity for each attempt?' }
  }
  if (s === 'reconnect') return infer({goal: 'reconnect'})
  for (const [pattern, facts] of templates) if (pattern.test(s)) return infer(facts)
  return unsupported
}
