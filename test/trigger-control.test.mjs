import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buffer, bufferWhen, catchError, combineLatestWith, defer,
  groupBy, map, mergeMap, publish, refCount, retry, retryWhen, scan,
  switchMap, withLatestFrom, zipAll, zipWith
} from 'rxjs'
import { partition } from 'rxjs/operators'
import { TestScheduler } from 'rxjs/testing'

const run = check => new TestScheduler(assert.deepEqual).run(check)

// The same failure at 100 ms opens both retry policies.
for (const [description, immediate, cancel, output, second, control] of [
  ['OnError with retry(1) reconnects immediately', true, null, '110ms (b|)', '100ms ^ 9ms !', []],
  ['OnErrorWhen follows the 200 ms permission signal', false, null, '310ms (b|)', '300ms ^ 9ms !', '100ms ^ 199ms !'],
  ['leaving at 200 ms cancels the pending permission', false, '200ms !', '', [], '100ms ^ 99ms !']
]) {
  test(description, () => run(({cold, expectObservable, expectSubscriptions}) => {
    const failure = cold('100ms #')
    const success = cold('10ms (b|)')
    const permission = cold('200ms (p|)')
    const attempts = [failure, success]
    const source = defer(() => attempts.shift())
    const policy = immediate ? retry(1) : retryWhen(errors => errors.pipe(switchMap(() => permission)))

    expectObservable(source.pipe(policy), cancel).toBe(output)
    expectSubscriptions(failure.subscriptions).toBe('^ 99ms !')
    expectSubscriptions(success.subscriptions).toBe(second)
    expectSubscriptions(permission.subscriptions).toBe(control)
  }))
}

test('catchError selects replacement data on error, with no permission signal', () => {
  run(({cold, expectObservable, expectSubscriptions}) => {
    const source = cold('100ms #')
    const cached = cold('10ms (c|)')
    expectObservable(source.pipe(catchError(() => cached))).toBe('110ms (c|)')
    expectSubscriptions(source.subscriptions).toBe('^ 99ms !')
    expectSubscriptions(cached.subscriptions).toBe('100ms ^ 9ms !')
  })
})

test('bufferSignal keeps one connection while bufferCloseWhen renews it per Batch', () => {
  run(({cold, hot, expectObservable, expectSubscriptions}) => {
    const source = cold('a-b-c-d-|')
    const direct = hot('---x---x--')
    const selected = hot('---x---x--')
    const batches = {x: ['a', 'b'], y: ['c', 'd'], z: []}
    expectObservable(source.pipe(buffer(direct))).toBe('---x---y(z|)', batches)
    expectObservable(source.pipe(bufferWhen(() => selected))).toBe('---x---y(z|)', batches)
    expectSubscriptions(direct.subscriptions).toBe('^-------!')
    expectSubscriptions(selected.subscriptions).toBe(['^--!', '---^---!', '-------^!'])
  })
})

test('OnAny and OnSource differ in who triggers a ready combination', () => {
  run(({cold, expectObservable}) => {
    const source = cold('a-----b|')
    const other = cold('---x-y|')
    const pairs = {p: ['a', 'x'], q: ['a', 'y'], r: ['b', 'y']}
    expectObservable(source.pipe(combineLatestWith(other))).toBe('---p-qr|', pairs)
    expectObservable(source.pipe(withLatestFrom(other))).toBe('------r|', pairs)
  })
})

test('ByPredicate splits two paths while ByKey opens a live group per initial', () => {
  run(({cold, expectObservable, expectSubscriptions}) => {
    const stations = {a: 'Bern', b: 'Geneva', c: 'Basel', d: 'Zurich'}
    const source = cold('a-b-c-d-|', stations)
    const [matches, others] = source.pipe(partition(name => name.startsWith('B')))
    expectObservable(matches).toBe('a---c---|', stations)
    expectObservable(others).toBe('--b---d-|', stations)
    expectSubscriptions(source.subscriptions).toBe(['^-------!', '^-------!'])

    const groupInput = cold('a-b-c-d-|', stations)
    const counts = groupInput.pipe(
      groupBy(name => name[0]),
      mergeMap(group => group.pipe(
        scan(n => n + 1, 0),
        map(n => group.key + n)
      ))
    )
    expectObservable(counts).toBe('a-b-c-d-|', {a: 'B1', b: 'G1', c: 'B2', d: 'Z1'})
    expectSubscriptions(groupInput.subscriptions).toBe('^-------!')
  })
})

test('combineByIndexWith pairs by position even if one input runs ahead', () => {
  run(({cold, expectObservable}) => {
    const letters = cold('a-b-c---|')
    const numbers = cold('---x--y-|', {x: 1, y: 2})
    expectObservable(letters.pipe(zipWith(numbers))).toBe('---p--q-|', {
      p: ['a', 1], q: ['b', 2]
    })
  })
})

test('combineByIndexAllOnSourceComplete waits before connecting either Branch', () => {
  run(({cold, expectObservable, expectSubscriptions}) => {
    const left = cold('a-b---|')
    const right = cold('-x--y-|')
    const branches = cold('l--r-|', {l: left, r: right})
    expectObservable(branches.pipe(zipAll())).toBe('------p--q-|', {
      p: ['a', 'x'], q: ['b', 'y']
    })
    expectSubscriptions(left.subscriptions).toBe('-----^-----!')
    expectSubscriptions(right.subscriptions).toBe('-----^-----!')
  })
})

test('connectByRefCount connects on the first reader and closes on the last departure', () => {
  run(({cold, expectObservable, expectSubscriptions}) => {
    const source = cold('a-b-c-d-e-f-|')
    const shared = source.pipe(publish(), refCount())
    expectObservable(shared, '-^----!').toBe('-a-b-c')
    expectObservable(shared, '----^----!').toBe('-----c-d')
    expectSubscriptions(source.subscriptions).toBe('-^-------!')
  })
})
