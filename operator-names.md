# RxJS operator names built from base behaviors

[RxJS Composable Behaviors](README.md) · RxJS 7.8.2 · Hans Schenker and [ChatGPT](https://chatgpt.com/) (OpenAI), AI co-author

[Value-based · 61](#value-based-operators) · [Time-based · 53](#time-based-operators) · [Selected configurations](#selected-configurations)

**Learn each behavior once. Read the name to see how the behaviors combine.** In `switchMapAll`, `switch` closes the previous Branch, `Map` projects an input to a Branch and `All` flattens one level. Replace `switch` with `concat` to queue inputs. The words describe responsibilities. For example, `exhaustMap` can ignore an input before calling the projection.

Use the original names in RxJS code. Each original name links to the corresponding source in RxJS 7.8.2. The right column gives the proposed name for the usual call with default policies. The 114 names include four aliases, `combineAll`, `exhaust`, `flatMap` and the pipeable `onErrorResumeNext`. The 16 unchanged names already express the proposed behavior in this vocabulary.

## Value-based operators

We group values, counts, positions, sequence order and lifecycle events here when the default policy has no separate timing requirement. For example, `bufferCount(3)` releases a Batch after three values, however far apart they arrive.

| Original name | New name |
| --- | --- |
| [`map`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) | `map` |
| [`mapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mapTo.ts) | `mapConstant` |
| [`pluck`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pluck.ts) | `mapPath` |
| [`filter`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) | `filter` |
| [`partition`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/partition.ts) | `partitionByPredicate` |
| [`groupBy`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/groupBy.ts) | `partitionByKeyIntoLiveGroups` |
| [`pairwise`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pairwise.ts) | `bufferAdjacentPairs` |
| [`ignoreElements`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/ignoreElements.ts) | `skipValuesKeepTermination` |
| [`take`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) | `takeFirstCount` |
| [`skip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skip.ts) | `skipFirstCount` |
| [`takeLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts) | `takeLastCountOnComplete` |
| [`skipLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipLast.ts) | `skipLastCount` |
| [`takeWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeWhile.ts) | `takeWhileExclusive` |
| [`skipWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipWhile.ts) | `skipWhile` |
| [`elementAt`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/elementAt.ts) | `takeAtIndexOrError` |
| [`first`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/first.ts) | `takeFirstOrError` |
| [`last`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/last.ts) | `takeLastOrErrorOnComplete` |
| [`single`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/single.ts) | `requireExactlyOneOrError` |
| [`find`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/find.ts) | `filterTakeFirstOrUndefined` |
| [`findIndex`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/findIndex.ts) | `filterTakeFirstIndexOrMinusOne` |
| [`distinct`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinct.ts) | `distinctHistory` |
| [`distinctUntilChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) | `distinctConsecutive` |
| [`distinctUntilKeyChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts) | `distinctConsecutiveKey` |
| [`every`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/every.ts) | `testEveryUntilFalse` |
| [`isEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/isEmpty.ts) | `testEmptyUntilFirstValue` |
| [`sequenceEqual`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sequenceEqual.ts) | `compareInOrderWith` |
| [`scan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) | `scanEach` |
| [`reduce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/reduce.ts) | `reduceOnComplete` |
| [`count`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/count.ts) | `reduceCountOnComplete` |
| [`max`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/max.ts) | `reduceMaxOnComplete` |
| [`min`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/min.ts) | `reduceMinOnComplete` |
| [`toArray`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts) | `bufferOnComplete` |
| [`concat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concat.ts) | `concatWith` |
| [`concatWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatWith.ts) | `concatWith` |
| [`startWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/startWith.ts) | `concatValuesBefore` |
| [`endWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/endWith.ts) | `concatValuesOnComplete` |
| [`zip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zip.ts) | `combineByIndexWith` |
| [`zipWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipWith.ts) | `combineByIndexWith` |
| [`zipAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipAll.ts) | `combineByIndexAllOnSourceComplete` |
| [`bufferCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferCount.ts) | `bufferCount` |
| [`windowCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowCount.ts) | `windowCount` |
| [`catchError`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/catchError.ts) | `switchOnError` |
| [`onErrorResumeNext`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` |
| [`onErrorResumeNextWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` |
| [`retry`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retry.ts) | `retryOnError` |
| [`repeat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeat.ts) | `repeatOnComplete` |
| [`defaultIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/defaultIfEmpty.ts) | `emitDefaultIfEmpty` |
| [`throwIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throwIfEmpty.ts) | `errorIfEmpty` |
| [`tap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/tap.ts) | `tap` |
| [`finalize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/finalize.ts) | `tapOnTeardown` |
| [`materialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/materialize.ts) | `materialize` |
| [`dematerialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/dematerialize.ts) | `dematerialize` |
| [`connect`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/connect.ts) | `shareWithinSelector` |
| [`multicast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/multicast.ts) | `shareViaSubjectOnConnect` |
| [`publish`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publish.ts) | `publishLiveOnConnect` |
| [`publishBehavior`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishBehavior.ts) | `publishCurrentFromInitial` |
| [`publishLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishLast.ts) | `publishLastOnComplete` |
| [`publishReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishReplay.ts) | `publishReplayOnConnect` |
| [`refCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/refCount.ts) | `connectByRefCount` |
| [`share`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts) | `shareLiveRefCount` |
| [`shareReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) | `shareReplayKeepConnected` |

## Time-based operators

A clock, a scheduler, a control signal or the relative progress of active Branches affects the result. This group includes operators that also inspect values. For example, `bufferTime(300)` releases a Batch after 300 ms, however many values arrived.

| Original name | New name |
| --- | --- |
| [`takeUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts) | `takeUntilSignal` |
| [`skipUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipUntil.ts) | `skipUntilSignal` |
| [`mergeAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) | `mergeAll` |
| [`mergeMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) | `mergeMapAll` |
| [`mergeMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMapTo.ts) | `mergeMapConstantAll` |
| [`flatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/flatMap.ts) | `mergeMapAll` |
| [`concatAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) | `concatAll` |
| [`concatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts) | `concatMapAll` |
| [`concatMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMapTo.ts) | `concatMapConstantAll` |
| [`switchAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchAll.ts) | `switchAll` |
| [`switchMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) | `switchMapAll` |
| [`switchMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMapTo.ts) | `switchMapConstantAll` |
| [`exhaustAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustAll.ts) | `exhaustAll` |
| [`exhaust`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaust.ts) | `exhaustAll` |
| [`exhaustMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts) | `exhaustMapAll` |
| [`expand`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/expand.ts) | `expandMergeMapAll` |
| [`mergeScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeScan.ts) | `mergeScanAll` |
| [`switchScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchScan.ts) | `switchScanAll` |
| [`merge`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/merge.ts) | `mergeWith` |
| [`mergeWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeWith.ts) | `mergeWith` |
| [`race`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/race.ts) | `raceFirstNotificationWith` |
| [`raceWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/raceWith.ts) | `raceFirstNotificationWith` |
| [`combineLatest`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatest.ts) | `combineLatestOnAnyWith` |
| [`combineLatestWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestWith.ts) | `combineLatestOnAnyWith` |
| [`withLatestFrom`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/withLatestFrom.ts) | `combineLatestOnSourceWith` |
| [`combineLatestAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts) | `combineLatestAllOnSourceComplete` |
| [`combineAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineAll.ts) | `combineLatestAllOnSourceComplete` |
| [`buffer`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/buffer.ts) | `bufferSignal` |
| [`window`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/window.ts) | `windowSignal` |
| [`bufferTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferTime.ts) | `bufferTime` |
| [`windowTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowTime.ts) | `windowTime` |
| [`bufferToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferToggle.ts) | `bufferOpenSignalCloseWhen` |
| [`windowToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowToggle.ts) | `windowOpenSignalCloseWhen` |
| [`bufferWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferWhen.ts) | `bufferCloseWhen` |
| [`windowWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowWhen.ts) | `windowCloseWhen` |
| [`sample`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sample.ts) | `sampleFreshLatestSignal` |
| [`sampleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sampleTime.ts) | `sampleFreshLatestPeriodicTime` |
| [`throttle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttle.ts) | `throttleLeadingOnlyWhen` |
| [`throttleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttleTime.ts) | `throttleLeadingOnlyTime` |
| [`audit`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/audit.ts) | `auditLatestWhen` |
| [`auditTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/auditTime.ts) | `auditLatestTime` |
| [`debounce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounce.ts) | `debounceLatestWhen` |
| [`debounceTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounceTime.ts) | `debounceLatestTime` |
| [`delay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delay.ts) | `delayEachTime` |
| [`delayWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delayWhen.ts) | `delayEachWhen` |
| [`timeout`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeout.ts) | `errorOnTimeout` |
| [`timeoutWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeoutWith.ts) | `switchOnTimeoutWith` |
| [`timestamp`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timestamp.ts) | `mapWithTimestamp` |
| [`timeInterval`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeInterval.ts) | `mapWithElapsedTime` |
| [`retryWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retryWhen.ts) | `retryOnErrorWhen` |
| [`repeatWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeatWhen.ts) | `repeatOnCompleteWhen` |
| [`observeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/observeOn.ts) | `scheduleDeliveryOn` |
| [`subscribeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/subscribeOn.ts) | `scheduleConnectionOn` |

## Selected configurations

Keep the numbers and functions in the arguments. Give distinct policies distinct names. For example, a finite `mergeMap` concurrency limit can make inputs wait. A trailing throttle can deliver a pending value at the end of the interval.

| Original call | New name |
| --- | --- |
| `first(predicate)` | `filterTakeFirstOrError` |
| `first(predicate, fallback)` | `filterTakeFirstOrDefault` |
| `last(predicate)` | `filterTakeLastOrErrorOnComplete` |
| `takeWhile(test, true)` | `takeWhileInclusive` |
| `shareReplay({ bufferSize: 1, refCount: true })` | `shareReplayRefCount` |
| `mergeMap(project, 2)` | `mergeMapAllWithLimit` |
| `throttleTime(d, clock, { leading: false, trailing: true })` | `throttleTrailingOnlyTime` |
| `throttleTime(d, clock, { leading: true, trailing: true })` | `throttleLeadingAndTrailingTime` |
| `retry({ count: 2, delay: 500 })` | `retryOnErrorAfterTime` |
| `repeat({ count: 3, delay: 500 })` | `repeatOnCompleteAfterTime` |

## How to read the table

- **Time and values.** This two-group reading uses the [Reactive Semantic Matrix](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/matrix.json). A required time dependency takes priority, including mixed cases such as `switchMap`. Conditional cases use the default policy. The value group includes structural choices such as `take(3)`. Those choices count occurrences without inspecting the payload.
- **Order and time.** `zipWith` pairs by position. `combineLatestWith` uses whichever values are current when an input arrives. `concatWith` follows a fixed input list. `concatMap` must decide what to do when a new input arrives during an active Branch.
- **Control.** `Signal` means a supplied Control Source. `When` denotes a selector or factory. `Time` denotes a clock-based rule. `OnSourceComplete` on an `All` operator refers to completion of the sequence supplying the Branches.
- **Sharing.** `publish` denotes explicit connection for the ordinary connectable form. `shareReplay(1)` keeps an active source connected at zero readers by default. Setting `refCount: true` releases the active connection when the last reader leaves.
- **Scope.** This table covers the [pipeable catalog](https://github.com/hansschenker/rxjs-cse-glossary/blob/f21fdaf3e4297aa82e9b347521917712f1ddd479/data/operators.tsv). For `combineLatest`, `concat`, `merge`, `onErrorResumeNext`, `partition`, `race` and `zip`, read the [rxjs/operators exports](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts). Their root names create sequences. The root also exports the pipeable `onErrorResumeNextWith`. An older export and a newer one can have the same teaching name without being interchangeable across overloads.

[Verification](test/operator-names.test.mjs) · [Earlier naming proposal](https://github.com/hansschenker/rxjs-operator-renaming/blob/1b3e90f9427d1eeeb25717a63cb9f26b285816a5/practical-naming.md) · [Sensitivity definitions](https://github.com/hansschenker/rxjs-rsm#sensitivity--the-two-fundamental-dimensions) · [Chapter 4 of RxJS Deep Dive](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#learning-and-combining-base-behaviors)
