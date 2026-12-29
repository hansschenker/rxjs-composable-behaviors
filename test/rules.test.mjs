import { test } from 'node:test'
import assert from 'node:assert/strict'
import { infer, rules } from '../dist/rules.js'
import { describe } from '../dist/describe.js'
import { entries, lookup } from '../tools/catalog.mjs'

test('the three roles cover the catalog, including aliases and configurations', () => {
  const tagged = entries.filter(e => /By[A-Z]|On[A-Z]|When/.test(e.name))
  assert.equal(entries.length, 124)
  assert.equal(tagged.length, 44)
  assert.equal(tagged.filter(e => /By[A-Z]/.test(e.name)).length, 6)
  assert.equal(tagged.filter(e => /On(?!Scheduler)[A-Z]/.test(e.name)).length, 29)
  assert.equal(tagged.filter(e => e.name.endsWith('When')).length, 10)
  const generated = rules.filter(r => Object.values(r.parts).some(Boolean))
  assert.deepEqual(new Set(generated.map(r => r.name)), new Set(tagged.map(e => e.name)))
  assert.deepEqual(lookup('combineByIndexWith'), ['zip', 'zipWith'])
})

test('each supported decision reconstructs exactly one teaching name with the right parts', () => {
  for (const rule of rules) {
    const { goal, criterion, event, control, name, parts } = rule
    assert.deepEqual(infer({ goal, criterion, event, control }), { status: 'resolved', ...rule })
    assert.ok(lookup(name).length, name)
    assert.equal(parts.by, name.match(/By(?:Key|Predicate|Index|RefCount)/)?.[0] ?? '')
    assert.equal(parts.on, name.match(/On(?:SourceComplete|Complete|Error|Timeout|Teardown|Connect|Any|Source)/)?.[0] ?? '')
    assert.equal(parts.when, name.endsWith('When') ? 'When' : '')
    assert.equal(parts.scheduler, name.endsWith('OnScheduler'))
  }
})

const examples = {
  partitionByKeyIntoLiveGroups: ['Group readings by station.', 'One live group per station.'],
  partitionByPredicate: ['Split readings into matches and nonmatches.', 'Send matches and nonmatches to separate paths.'],
  combineByIndexWith: ['Pair by position.', 'Pair first with first, second with second.'],
  combineByIndexAllOnSourceComplete: ['After the outer source completes, pair branches by position.'],
  connectByRefCount: ['Connect on the first reader, disconnect on the last.'],
  combineLatestOnAnyWith: ['Combine the latest values whenever any input changes.'],
  combineLatestOnSourceWith: ['Combine latest only when the primary source emits.'],
  retryOnError: ['Retry when the source fails.', 'On error, retry immediately.'],
  retryOnErrorAfterTime: ['When the source fails, retry after 200 ms.'],
  retryOnErrorWhen: ['On error retry using one notifier factory.', 'After failure, try again once the policy-selected notifier gives permission.'],
  repeatOnCompleteWhen: ['When the source completes, repeat once the policy-selected notifier emits.'],
  switchOnError: ['On error, switch to the cache.'],
  bufferOnComplete: ['Buffer readings when the source completes.'],
  bufferCount: ['Buffer readings every 5 values.'],
  bufferTime: ['Buffer readings every 50 ms.'],
  bufferSignal: ['Close each batch when the same signal emits.', 'Buffer items using an existing signal.'],
  bufferCloseWhen: ['Close each batch using a fresh closing signal per batch.', 'Select a closing signal for each batch.'],
  windowCloseWhen: ['Close each window using a new signal each time.'],
  delayEachWhen: ['Delay each item until its own signal emits.'],
  delayEachTime: ['Delay each value by 200 ms.'],
  scheduleDeliveryOnScheduler: ['Schedule delivery on a scheduler.'],
  scheduleConnectionOnScheduler: ['Schedule connection.'],
  filter: ['Keep only matches.'],
  switchMapAll: ['Follow only the latest lookup.']
}
for (const [name, requests] of Object.entries(examples)) {
  test('recognize ' + name, () => {
    for (const text of requests) assert.equal(describe(text).name, name, text)
  })
}

test('retain independent criterion, event and permission decisions', () => {
  const pairs = infer({goal: 'pair', event: 'outerCompletion', criterion: 'position'})
  assert.deepEqual(pairs.parts, {by: 'ByIndex', on: 'OnSourceComplete', when: '', scheduler: false})
  const retry = infer({goal: 'reconnect', event: 'failure', control: 'controlFactory'})
  assert.deepEqual(retry.parts, {by: '', on: 'OnError', when: 'When', scheduler: false})
})

test('ask for the single missing distinction before committing to a name', () => {
  for (const [request, field] of [['Split the readings.', 'criterion'], ['Close the batch on a signal.', 'control'],
    ['Combine the latest values.', 'event'], ['Reconnect.', 'event'], ['Retry when online.', 'control'],
    ['On error retry only when the notifier emits.', 'control']]) {
    const answer = describe(request)
    assert.equal(answer.status, 'clarify', request)
    assert.equal(answer.field, field)
    assert.equal(answer.name, undefined)
  }
  assert.equal(infer({goal: 'reconnect', event: 'failure'}).field, 'control')
  assert.equal(infer({goal: 'pair', criterion: 'position'}).field, 'event')
})

test('do not invent answers for unsupported, negative or conflicting requirements', () => {
  for (const text of ['Do not retry when the source fails.', 'Repeat on failure.', 'Group readings by time.',
    'Group readings by station unless busy.', 'Wait for a signal.', 'By when?', '']) {
    assert.equal(describe(text).status, 'unsupported', text)
  }
  for (const input of [null, {}, {goal:'unknown'}, {goal:'pair', criterion:'truth'},
    {goal:'split', criterion:'truth', event:'failure'}, {goal:'recover', override:'OnError'}]) {
    assert.equal(infer(input).status, 'unsupported')
  }
})
