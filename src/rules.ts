// The inputs describe an intention. No lookup uses substrings of an operator name.
const criteria = {
  truth: 'ByPredicate', equalKeys: 'ByKey', position: 'ByIndex', readers: 'ByRefCount'
} as const
const events = {
  none: '',
  failure: 'OnError', completion: 'OnComplete', outerCompletion: 'OnSourceComplete',
  deadline: 'OnTimeout', teardown: 'OnTeardown', connection: 'OnConnect',
  anyInput: 'OnAny', primaryInput: 'OnSource'
} as const
const controls = {
  none: '',
  controlFactory: 'When', directSignal: 'Signal', clock: 'Time', delay: 'AfterTime',
  scheduler: 'OnScheduler', count: 'Count', immediate: '', dataFactory: '', test: ''
} as const

type Criterion = keyof typeof criteria
type Event = keyof typeof events
type Control = keyof typeof controls
type Facts = Readonly<{ criterion?: Criterion, event?: Event, control?: Control }>

// The stem and its fixed qualifiers belong to the family. The three decision
// fields supply the variable parts. A Control Source determines permission,
// while a replacement or projected Branch supplies data.
const rule = <G extends string>(goal: G, stem: string, facts: Facts = {}, tail = '') => {
  const { criterion, event = 'none', control = 'none' } = facts
  const by = criterion ? criteria[criterion] : ''
  const on = event ? events[event] : ''
  const form = control ? controls[control] : ''
  const all = event === 'outerCompletion' ? 'All' : ''
  return {
    goal, criterion, event, control, name: stem + by + all + on + form + tail,
    parts: { by, on, when: form === 'When' ? form : '', scheduler: control === 'scheduler' }
  } as const
}

const boundary = <G extends 'batch' | 'liveWindow'>(goal: G, stem: string) => [
  rule(goal, stem, { control: 'count' }),
  rule(goal, stem, { control: 'clock' }),
  rule(goal, stem, { control: 'directSignal' }),
  rule(goal, stem + 'Close', { control: 'controlFactory' })
]
const timed = <G extends string>(goal: G, stem: string) => [
  rule(goal, stem, { control: 'clock' }), rule(goal, stem, { control: 'controlFactory' })
]
const restart = (event: 'failure' | 'completion') => {
  const stem = event === 'failure' ? 'retry' : 'repeat'
  return (['immediate', 'delay', 'controlFactory'] as const)
    .map(control => rule('reconnect', stem, { event, control }))
}

type Entry<G extends string> = ReturnType<typeof rule<G>>
const catalog = <G extends string>(entries: readonly Entry<G>[]) => entries
export const rules = catalog([
  // One criterion decides which output, which pair or which connection.
  rule('split', 'partition', { criterion: 'truth' }),
  rule('split', 'partition', { criterion: 'equalKeys' }, 'IntoLiveGroups'),
  rule('pair', 'combine', { criterion: 'position' }, 'With'),
  rule('pair', 'combine', { criterion: 'position', event: 'outerCompletion' }),
  rule('manageConnection', 'connect', { criterion: 'readers' }),
  rule('combineLatest', 'combineLatest', { event: 'anyInput' }, 'With'),
  rule('combineLatest', 'combineLatest', { event: 'primaryInput' }, 'With'),
  rule('combineLatest', 'combineLatest', { event: 'outerCompletion' }),

  ...restart('failure'), ...restart('completion'),
  rule('recover', 'switch', { event: 'failure', control: 'dataFactory' }),
  rule('recover', 'switch', { event: 'deadline' }, 'With'),
  rule('fail', 'error', { event: 'deadline' }),
  rule('cleanup', 'tap', { event: 'teardown' }),
  rule('finalState', 'reduce', { event: 'completion' }),
  rule('total', 'reduceCount', { event: 'completion' }),
  rule('largest', 'reduceMax', { event: 'completion' }),
  rule('smallest', 'reduceMin', { event: 'completion' }),
  rule('lastN', 'takeLastCount', { event: 'completion' }),
  rule('lastOrFail', 'takeLastOrError', { event: 'completion' }),
  rule('lastMatchOrFail', 'filterTakeLastOrError', { event: 'completion', control: 'test' }),
  rule('append', 'concatValues', { event: 'completion' }),
  rule('broadcast', 'publishLive', { event: 'connection' }),
  rule('broadcastViaSubject', 'shareViaSubject', { event: 'connection' }),
  rule('broadcastHistory', 'publishReplay', { event: 'connection' }),
  rule('broadcastFinal', 'publishLast', { event: 'completion' }),

  ...boundary('batch', 'buffer'), ...boundary('liveWindow', 'window'),
  rule('batch', 'buffer', { event: 'completion' }),
  // An opening signal is supplied directly. Each closing rule is a factory.
  rule('openBatches', 'bufferOpenSignalClose', { control: 'controlFactory' }),
  rule('openWindows', 'windowOpenSignalClose', { control: 'controlFactory' }),
  ...timed('waitForQuiet', 'debounceLatest'),
  ...timed('waitFromFirst', 'auditLatest'),
  ...timed('passFirst', 'throttleLeadingOnly'),
  ...timed('postponeEach', 'delayEach'),
  rule('sample', 'sampleFreshLatest', { control: 'directSignal' }),
  rule('sample', 'sampleFreshLatestPeriodic', { control: 'clock' }),
  rule('stop', 'takeUntil', { control: 'directSignal' }),
  rule('skipUntil', 'skipUntil', { control: 'directSignal' }),

  // The scheduler is an execution binding, never an event.
  rule('scheduleDelivery', 'scheduleDelivery', { control: 'scheduler' }),
  rule('scheduleConnection', 'scheduleConnection', { control: 'scheduler' }),

  // Negative controls. None of these implies By, On<Event> or When.
  rule('keepMatches', 'filter', { control: 'test' }),
  rule('keepWhile', 'takeWhileExclusive', { control: 'test' }),
  rule('latestLookup', 'switchMapAll', { control: 'dataFactory' }),
  rule('firstOrFail', 'takeFirstOrError'),
  rule('failIfEmpty', 'errorIfEmpty'),
  rule('shareLive', 'shareLiveRefCount')
])

export type UseCase = Facts & Readonly<{ goal: typeof rules[number]['goal'] }>
export type Rule = typeof rules[number]
export type Decision =
  | (Readonly<{status: 'resolved'}> & Rule)
  | Readonly<{status: 'clarify', field: keyof Facts, question: string,
              choices: readonly string[], candidates: readonly string[]}>
  | Readonly<{status: 'unsupported', question: string}>

const fields = ['criterion', 'event', 'control'] as const
const questions = {
  goal: 'What should happen to the values or connection?',
  criterion: 'Should two paths keep matches and nonmatches, or should each key get its own live group?',
  event: 'Which event or input makes this action eligible?',
  control: 'What determines when this action is allowed to proceed?'
}

// Return no name for incomplete, contradictory or unsupported decisions.
export const infer = (need: UseCase): Decision => {
  const unknown = { status: 'unsupported', question: questions.goal } as const
  if (!need || typeof need !== 'object' ||
      Object.keys(need).some(k => !['goal', ...fields].includes(k))) return unknown
  const matching = rules.filter(r => r.goal === need.goal &&
    fields.every(k => need[k] === undefined || need[k] === r[k]))
  if (!matching.length) return unknown
  if (matching.length === 1) return { status: 'resolved', ...matching[0] } as const
  for (const field of fields) {
    const choices = [...new Set(matching.map(r => r[field] ?? 'none'))]
    if (choices.length < 2) continue
    let question: string = questions[field]
    if (field === 'event' && need.goal === 'reconnect') {
      question = 'Should the source reconnect after failure or after normal completion?'
    } else if (field === 'event' && need.goal === 'combineLatest') {
      question = 'After all inputs have emitted, can any input trigger output, only the primary, or must we first collect the inputs?'
    } else if (field === 'event' && need.goal === 'pair') {
      question = 'Are the inputs already available or must the sequence supplying them complete first?'
    } else if (field === 'event' && need.goal === 'batch') {
      question = 'Is there one Batch at completion, or does another boundary release each Batch?'
    } else if (field === 'control' && need.goal === 'reconnect') {
      question = 'Reconnect immediately, after a fixed wait, or on permission from a notifier policy?'
    }
    return { status: 'clarify', field, question, choices, candidates: matching.map(m => m.name) } as const
  }
  return unknown
}
