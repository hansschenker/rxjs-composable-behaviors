import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { TestScheduler } from 'rxjs/testing'
import {
  bufferCount, bufferTime, concatMap, exhaustAll, exhaustMap,
  finalize, map, mergeMap, shareReplay, switchMap, takeLast, throttleTime
} from 'rxjs'

const require = createRequire(import.meta.url)
const directory = dirname(require.resolve('rxjs/package.json'))
const operators = require('rxjs/operators')
const exportsByName = { ...operators, onErrorResumeNextWith: require('rxjs').onErrorResumeNextWith }
const document = readFileSync(new URL('../operator-names.md', import.meta.url), 'utf8')
const [valueGroup, timeGroup] = document.split(/^## (?:Value|Time)-based operators$/m).slice(1)
const parse = section => [...section.matchAll(/^\| \[`(\w+)`\]\(https:\/\/github\.com\/ReactiveX\/rxjs\/blob\/7\.8\.2\/src\/internal\/operators\/(\w+\.ts)\) \| `([a-z]\w*)` \| ([^|\n]+) \|$/gm)]
  .map(([, original, file, proposal, behavior]) => ({ original, file, proposal, behavior }))
const values = parse(valueGroup)
const times = parse(timeGroup)
const rows = [...values, ...times]
const names = Object.fromEntries(rows.map(r => [r.original, r.proposal]))

test('each of the 114 catalog names occurs once, with a source link', () => {
  assert.equal(require('rxjs/package.json').version, '7.8.2')
  assert.equal(values.length, 61)
  assert.equal(times.length, 53)
  assert.deepEqual(rows.map(r => r.original).sort(), Object.keys(exportsByName).sort())
  assert.equal(rows.filter(r => r.original === r.proposal).length, 16)
  for (const {original, file} of rows) {
    const stem = original === 'onErrorResumeNext' ? 'onErrorResumeNextWith' : original
    assert.equal(file, stem + '.ts')
    assert.ok(existsSync(join(directory, 'src', 'internal', 'operators', file)), file)
  }
})

test('every operator and configuration has a Behavior hint of at most 40 characters', () => {
  assert.equal(document.match(/^\| Original name \| New name \| Behavior \|$/gm)?.length, 2)
  assert.match(document, /^\| Original call \| New name \| Behavior \|$/m)
  const variants = [...document.matchAll(/^\| `([^`\n]+)` \| `([a-z]\w*)` \| ([^|\n]+) \|$/gm)]
    .map(([, original, proposal, behavior]) => ({ original, proposal, behavior }))
  assert.equal(variants.length, 10)
  const hints = new Map()
  for (const {original, proposal, behavior} of [...rows, ...variants]) {
    assert.ok(behavior.trim() && behavior === behavior.trim(), original + ' needs a hint')
    assert.ok([...behavior].length <= 40, original + ' exceeds 40 characters')
    if (hints.has(proposal)) assert.equal(behavior, hints.get(proposal), proposal)
    hints.set(proposal, behavior)
  }
})

test('the four alias pairs use the same function and teaching name', () => {
  assert.equal(new Set(Object.values(exportsByName)).size, 110)
  for (const [alias, canonical] of Object.entries({
    combineAll: 'combineLatestAll', exhaust: 'exhaustAll',
    flatMap: 'mergeMap', onErrorResumeNext: 'onErrorResumeNextWith'
  })) {
    assert.equal(exportsByName[alias], exportsByName[canonical])
    assert.equal(names[alias], names[canonical])
  }
})

test('the four projection policies retain Map and All', () => {
  for (const policy of ['merge', 'concat', 'switch', 'exhaust']) {
    assert.equal(names[policy + 'Map'], policy + 'MapAll')
    assert.equal(names[policy + 'All'], policy + 'All')
  }
})

const runSearch = makeOperator => {
  const clock = new TestScheduler(assert.deepEqual)
  const trace = { projections: [], replies: [], closed: [], completed: null }
  clock.run(({cold}) => {
    const lookup = query => {
      trace.projections.push([query, clock.now()])
      return cold(query === 'Ber' ? '300ms (x|)' : '50ms (x|)', {x: query})
        .pipe(finalize(() => trace.closed.push([query, clock.now()])))
    }
    cold('a 99ms b|', {a: 'Ber', b: 'Bern'}).pipe(...makeOperator(lookup)).subscribe({
      next: value => trace.replies.push([value, clock.now()]),
      complete: () => { trace.completed = clock.now() }
    })
  })
  return trace
}

for (const [policy, projectB, replies, closeA, end] of [
  [mergeMap, 100, [['Bern', 150], ['Ber', 300]], 300, 300],
  [concatMap, 300, [['Ber', 300], ['Bern', 350]], 300, 350],
  [switchMap, 100, [['Bern', 150]], 100, 150],
  [exhaustMap, null, [['Ber', 300]], 300, 300]
]) {
  test(policy.name + ' controls projection, reply and connection times', () => {
    const trace = runSearch(lookup => [policy(lookup)])
    assert.deepEqual(trace.projections, projectB === null ? [['Ber', 0]] : [['Ber', 0], ['Bern', projectB]])
    assert.deepEqual(trace.replies, replies)
    assert.deepEqual(trace.closed.find(([q]) => q === 'Ber'), ['Ber', closeA])
    assert.equal(trace.completed, end)
  })
}

test('a separate map projects Bern even though exhaustAll never connects to it', () => {
  const separate = runSearch(lookup => [map(lookup), exhaustAll()])
  const combined = runSearch(lookup => [exhaustMap(lookup)])
  assert.deepEqual(separate.projections, [['Ber', 0], ['Bern', 100]])
  assert.deepEqual(separate.replies, combined.replies)
  assert.deepEqual(separate.closed, [['Ber', 300]])
})

test('a count boundary and a time boundary react differently to identical inputs', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({cold, expectObservable}) => {
    const source = cold('a-b---c|')
    expectObservable(source.pipe(bufferCount(3))).toBe('------x|', {x: ['a','b','c']})
    expectObservable(source.pipe(bufferTime(4, clock))).toBe('----x--(y|)', {x: ['a','b'],y: ['c']})
  })
})

test('takeLast needs completion and discards its pending values on cancellation', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({cold, expectObservable}) => {
    const result = cold('a-b-c--|').pipe(takeLast(2))
    expectObservable(result).toBe('-------(bc|)')
    expectObservable(result, '------!').toBe('------')
  })
})

test('the same throttle duration permits different leading and trailing policies', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({cold, expectObservable}) => {
    const source = cold('a 99ms b 99ms c 99ms |')
    expectObservable(source.pipe(throttleTime(250, clock))).toBe('a 299ms |')
    expectObservable(source.pipe(throttleTime(250, clock, {leading: true, trailing: true})))
      .toBe('a 249ms c 49ms |')
    expectObservable(source.pipe(throttleTime(250, clock, {leading: false, trailing: true})))
      .toBe('250ms c 49ms |')
  })
})

test('refCount changes whether an active replay connection outlives the last reader', () => {
  const clock = new TestScheduler(assert.deepEqual)
  clock.run(({cold, expectSubscriptions, expectObservable}) => {
    const kept = cold('a---b---|')
    const released = cold('a---b---|')
    expectObservable(kept.pipe(shareReplay(1)), '--!').toBe('a-')
    expectObservable(released.pipe(shareReplay({ bufferSize: 1, refCount: true })), '--!').toBe('a-')
    expectSubscriptions(kept.subscriptions).toBe('^-------!')
    expectSubscriptions(released.subscriptions).toBe('^-!')
  })
})
