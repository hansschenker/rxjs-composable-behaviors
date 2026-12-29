# RxJS operator names built from base behaviors

[RxJS Composable Behaviors](README.md) · RxJS 7.8.2 · Hans Schenker and [ChatGPT](https://chatgpt.com/) (OpenAI), AI co-author

[Value-based · 61](#value-based-operators) · [Time-based · 53](#time-based-operators) · [Selected configurations](#selected-configurations)

**Learn each behavior once. Read the name to see how the behaviors combine.** In `switchMapAll`, `switch` closes the previous Branch, `Map` projects an input to a Branch and `All` flattens one level. Replace `switch` with `concat` to queue inputs. The words describe responsibilities. For example, `exhaustMap` can ignore an input before calling the projection.

Use the original names in RxJS code. Each original name links to the corresponding source in RxJS 7.8.2. The middle column gives the teaching name for the default policies. Cover **Behavior**, predict the result and reveal the hint to check your answer. The 114 names include four aliases, `combineAll`, `exhaust`, `flatMap` and the pipeable `onErrorResumeNext`. The 16 unchanged names already express the proposed behavior in this vocabulary.

## Value-based operators

We group values, counts, positions, sequence order and lifecycle events here when the default policy has no separate timing requirement. For example, `bufferCount(3)` releases a Batch after three values, however far apart they arrive.

| Original name | New name | Behavior |
| --- | --- | --- |
| [`map`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) | `map` | Transform each value |
| [`mapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mapTo.ts) | `mapConstant` | Emit one fixed value per input |
| [`pluck`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pluck.ts) | `mapPath` | Read a nested property from each value |
| [`filter`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) | `filter` | Keep values that pass the test |
| [`partition`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/partition.ts) | `partitionByPredicate` | Split matches from nonmatches |
| [`groupBy`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/groupBy.ts) | `partitionByKeyIntoLiveGroups` | Open one live group per key |
| [`pairwise`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pairwise.ts) | `bufferAdjacentPairs` | Pair each value with the previous one |
| [`ignoreElements`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/ignoreElements.ts) | `skipValuesKeepTermination` | Pass only completion or error |
| [`take`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/take.ts) | `takeFirstCount` | Take up to N values, then complete |
| [`skip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skip.ts) | `skipFirstCount` | Ignore the first N values |
| [`takeLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeLast.ts) | `takeLastCountOnComplete` | Emit the last N values on completion |
| [`skipLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipLast.ts) | `skipLastCount` | Hold back the last N values |
| [`takeWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeWhile.ts) | `takeWhileExclusive` | Stop before the first nonmatch |
| [`skipWhile`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipWhile.ts) | `skipWhile` | Skip until the first nonmatch |
| [`elementAt`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/elementAt.ts) | `takeAtIndexOrError` | Emit the value at the index or error |
| [`first`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/first.ts) | `takeFirstOrError` | Emit the first value or error if empty |
| [`last`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/last.ts) | `takeLastOrErrorOnComplete` | Emit last on completion, error if empty |
| [`single`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/single.ts) | `requireExactlyOneOrError` | Error unless exactly one value matches |
| [`find`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/find.ts) | `filterTakeFirstOrUndefined` | Emit the first match or undefined |
| [`findIndex`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/findIndex.ts) | `filterTakeFirstIndexOrMinusOne` | Emit the first matching index or -1 |
| [`distinct`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinct.ts) | `distinctHistory` | Skip previously seen keys |
| [`distinctUntilChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilChanged.ts) | `distinctConsecutive` | Skip repeats of the last emitted value |
| [`distinctUntilKeyChanged`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts) | `distinctConsecutiveKey` | Skip consecutive equal key values |
| [`every`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/every.ts) | `testEveryUntilFalse` | Emit false at the first failed test |
| [`isEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/isEmpty.ts) | `testEmptyUntilFirstValue` | Emit true only on empty completion |
| [`sequenceEqual`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sequenceEqual.ts) | `compareInOrderWith` | Check equal values in the same order |
| [`scan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts) | `scanEach` | Emit each updated state |
| [`reduce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/reduce.ts) | `reduceOnComplete` | Emit the final state on completion |
| [`count`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/count.ts) | `reduceCountOnComplete` | Emit the count on completion |
| [`max`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/max.ts) | `reduceMaxOnComplete` | Emit the largest value on completion |
| [`min`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/min.ts) | `reduceMinOnComplete` | Emit the smallest value on completion |
| [`toArray`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts) | `bufferOnComplete` | Emit one array on completion |
| [`concat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concat.ts) | `concatWith` | Connect to each source in turn |
| [`concatWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatWith.ts) | `concatWith` | Connect to each source in turn |
| [`startWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/startWith.ts) | `concatValuesBefore` | Emit given values before connecting |
| [`endWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/endWith.ts) | `concatValuesOnComplete` | Append values after normal completion |
| [`zip`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zip.ts) | `combineByIndexWith` | Pair values by position |
| [`zipWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipWith.ts) | `combineByIndexWith` | Pair values by position |
| [`zipAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/zipAll.ts) | `combineByIndexAllOnSourceComplete` | On source completion, pair by index |
| [`bufferCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferCount.ts) | `bufferCount` | Collect N values per Batch |
| [`windowCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowCount.ts) | `windowCount` | Open a live Window every N values |
| [`catchError`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/catchError.ts) | `switchOnError` | Switch to a replacement on error |
| [`onErrorResumeNext`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` | Move to the next source even on error |
| [`onErrorResumeNextWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/onErrorResumeNextWith.ts) | `concatWithSkipErrors` | Move to the next source even on error |
| [`retry`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retry.ts) | `retryOnError` | Reconnect after an error |
| [`repeat`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeat.ts) | `repeatOnComplete` | Reconnect after normal completion |
| [`defaultIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/defaultIfEmpty.ts) | `emitDefaultIfEmpty` | Emit a fallback on empty completion |
| [`throwIfEmpty`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throwIfEmpty.ts) | `errorIfEmpty` | Signal an error on empty completion |
| [`tap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/tap.ts) | `tap` | Observe events as they pass |
| [`finalize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/finalize.ts) | `tapOnTeardown` | Run on completion, error or cancellation |
| [`materialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/materialize.ts) | `materialize` | Turn notifications into values |
| [`dematerialize`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/dematerialize.ts) | `dematerialize` | Turn values back into notifications |
| [`connect`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/connect.ts) | `shareWithinSelector` | Share one source within the selector |
| [`multicast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/multicast.ts) | `shareViaSubjectOnConnect` | Share via a Subject when connected |
| [`publish`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publish.ts) | `publishLiveOnConnect` | Broadcast live on explicit connection |
| [`publishBehavior`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishBehavior.ts) | `publishCurrentFromInitial` | Start with a seed and share the latest |
| [`publishLast`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishLast.ts) | `publishLastOnComplete` | Share the last value on completion |
| [`publishReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/publishReplay.ts) | `publishReplayOnConnect` | Replay saved values to late readers |
| [`refCount`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/refCount.ts) | `connectByRefCount` | Connect while readers are present |
| [`share`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/share.ts) | `shareLiveRefCount` | Share until the last reader leaves |
| [`shareReplay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/shareReplay.ts) | `shareReplayKeepConnected` | Stay connected even with no readers |

## Time-based operators

A clock, a scheduler, a control signal or the relative progress of active Branches affects the result. This group includes operators that also inspect values. For example, `bufferTime(300)` releases a Batch after 300 ms, however many values arrived.

| Original name | New name | Behavior |
| --- | --- | --- |
| [`takeUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeUntil.ts) | `takeUntilSignal` | Stop when the signal emits |
| [`skipUntil`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipUntil.ts) | `skipUntilSignal` | Pass values once the signal emits |
| [`mergeAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) | `mergeAll` | Let Branches overlap |
| [`mergeMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) | `mergeMapAll` | Project inputs and let Branches overlap |
| [`mergeMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMapTo.ts) | `mergeMapConstantAll` | Run the same Branch with overlap |
| [`flatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/flatMap.ts) | `mergeMapAll` | Project inputs and let Branches overlap |
| [`concatAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) | `concatAll` | Run one Branch at a time in order |
| [`concatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts) | `concatMapAll` | Queue inputs before projection |
| [`concatMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMapTo.ts) | `concatMapConstantAll` | Queue runs of the same Branch |
| [`switchAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchAll.ts) | `switchAll` | Keep only the latest Branch connected |
| [`switchMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) | `switchMapAll` | Close the old Branch before projecting |
| [`switchMapTo`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMapTo.ts) | `switchMapConstantAll` | Restart the same Branch on each input |
| [`exhaustAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustAll.ts) | `exhaustAll` | Ignore new Branches while busy |
| [`exhaust`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaust.ts) | `exhaustAll` | Ignore new Branches while busy |
| [`exhaustMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/exhaustMap.ts) | `exhaustMapAll` | Skip new inputs while a Branch is active |
| [`expand`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/expand.ts) | `expandMergeMapAll` | Feed each result back into projection |
| [`mergeScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeScan.ts) | `mergeScanAll` | Update state from overlapping Branches |
| [`switchScan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchScan.ts) | `switchScanAll` | Update state from the latest Branch |
| [`merge`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/merge.ts) | `mergeWith` | Interleave values as they arrive |
| [`mergeWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeWith.ts) | `mergeWith` | Interleave values as they arrive |
| [`race`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/race.ts) | `raceFirstNotificationWith` | First notification wins the race |
| [`raceWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/raceWith.ts) | `raceFirstNotificationWith` | First notification wins the race |
| [`combineLatest`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatest.ts) | `combineLatestOnAnyWith` | Combine latest when any input emits |
| [`combineLatestWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestWith.ts) | `combineLatestOnAnyWith` | Combine latest when any input emits |
| [`withLatestFrom`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/withLatestFrom.ts) | `combineLatestOnSourceWith` | Combine latest when the source emits |
| [`combineLatestAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineLatestAll.ts) | `combineLatestAllOnSourceComplete` | On source completion, combine latest |
| [`combineAll`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/combineAll.ts) | `combineLatestAllOnSourceComplete` | On source completion, combine latest |
| [`buffer`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/buffer.ts) | `bufferSignal` | Release the Batch on each signal |
| [`window`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/window.ts) | `windowSignal` | Open a new live Window on each signal |
| [`bufferTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferTime.ts) | `bufferTime` | Release a Batch at each time boundary |
| [`windowTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowTime.ts) | `windowTime` | Open a live Window per time interval |
| [`bufferToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferToggle.ts) | `bufferOpenSignalCloseWhen` | Open on signal, close each Batch by rule |
| [`windowToggle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowToggle.ts) | `windowOpenSignalCloseWhen` | Open on signal, close by Window rule |
| [`bufferWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferWhen.ts) | `bufferCloseWhen` | Renew the close signal for each Batch |
| [`windowWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowWhen.ts) | `windowCloseWhen` | Renew the close signal for each Window |
| [`sample`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sample.ts) | `sampleFreshLatestSignal` | On signal, emit the latest if fresh |
| [`sampleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/sampleTime.ts) | `sampleFreshLatestPeriodicTime` | On each tick, emit the latest if fresh |
| [`throttle`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttle.ts) | `throttleLeadingOnlyWhen` | Emit first, then wait for a signal |
| [`throttleTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttleTime.ts) | `throttleLeadingOnlyTime` | Emit first, then wait a fixed time |
| [`audit`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/audit.ts) | `auditLatestWhen` | Emit the latest on the closing signal |
| [`auditTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/auditTime.ts) | `auditLatestTime` | Emit latest when the first timer ends |
| [`debounce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounce.ts) | `debounceLatestWhen` | Restart the wait for the latest value |
| [`debounceTime`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/debounceTime.ts) | `debounceLatestTime` | Emit the latest after a quiet interval |
| [`delay`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delay.ts) | `delayEachTime` | Delay each value by the given time |
| [`delayWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delayWhen.ts) | `delayEachWhen` | Each value waits for its own signal |
| [`timeout`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeout.ts) | `errorOnTimeout` | Signal an error if a deadline is missed |
| [`timeoutWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeoutWith.ts) | `switchOnTimeoutWith` | Switch to a fallback on timeout |
| [`timestamp`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timestamp.ts) | `mapWithTimestamp` | Attach the current time to each value |
| [`timeInterval`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeInterval.ts) | `mapWithElapsedTime` | Attach time since last value or start |
| [`retryWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/retryWhen.ts) | `retryOnErrorWhen` | After error, retry on a signal |
| [`repeatWhen`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/repeatWhen.ts) | `repeatOnCompleteWhen` | After completion, repeat on a signal |
| [`observeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/observeOn.ts) | `scheduleDeliveryOnScheduler` | Schedule delivery to the reader |
| [`subscribeOn`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/subscribeOn.ts) | `scheduleConnectionOnScheduler` | Schedule connection to the source |

## Selected configurations

Keep the numbers and functions in the arguments. Give distinct policies distinct names. For example, a finite `mergeMap` concurrency limit can make inputs wait. A trailing throttle can deliver a pending value at the end of the interval.

| Original call | New name | Behavior |
| --- | --- | --- |
| `first(predicate)` | `filterTakeFirstOrError` | Emit the first match or signal an error |
| `first(predicate, fallback)` | `filterTakeFirstOrDefault` | Emit the first match or a fallback |
| `last(predicate)` | `filterTakeLastOrErrorOnComplete` | On completion, emit last match or error |
| `takeWhile(test, true)` | `takeWhileInclusive` | Include the first value that fails |
| `shareReplay({ bufferSize: 1, refCount: true })` | `shareReplayRefCount` | Replay one, disconnect at zero readers |
| `mergeMap(project, 2)` | `mergeMapAllWithLimit` | Run at most two Branches at once |
| `throttleTime(d, clock, { leading: false, trailing: true })` | `throttleTrailingOnlyTime` | Emit the latest only at interval end |
| `throttleTime(d, clock, { leading: true, trailing: true })` | `throttleLeadingAndTrailingTime` | Emit first, then latest if pending |
| `retry({ count: 2, delay: 500 })` | `retryOnErrorAfterTime` | Retry up to twice, waiting 500 ms each |
| `repeat({ count: 3, delay: 500 })` | `repeatOnCompleteAfterTime` | Run three times with 500 ms gaps |

## How to read the table

- **Time and values.** This two-group reading uses the [Reactive Semantic Matrix](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/matrix.json). A required time dependency takes priority, including mixed cases such as `switchMap`. Conditional cases use the default policy. The value group includes structural choices such as `take(3)`. Those choices count occurrences without inspecting the payload.
- **Order and time.** `zipWith` pairs by position. `combineLatestWith` uses whichever values are current when an input arrives. `concatWith` follows a fixed input list. `concatMap` must decide what to do when a new input arrives during an active Branch.
- **[On, When and By](naming-rules.md).** `On<Event>` names a trigger. `When` means a function selects or creates a Control Source. `By<Criterion>` names the basis for a decision. `OnSourceComplete` refers to completion of the sequence supplying the Branches.
- **Control and scheduling.** `Signal` takes a Control Source directly. `Time` denotes a clock-based rule. `OnScheduler` specifies where delivery or connection is scheduled.
- **Sharing.** `publish` denotes explicit connection for the ordinary connectable form. `shareReplay(1)` keeps an active source connected at zero readers by default. Setting `refCount: true` releases the active connection when the last reader leaves.
- **Scope.** This table covers the [pipeable catalog](https://github.com/hansschenker/rxjs-cse-glossary/blob/f21fdaf3e4297aa82e9b347521917712f1ddd479/data/operators.tsv). For `combineLatest`, `concat`, `merge`, `onErrorResumeNext`, `partition`, `race` and `zip`, read the [rxjs/operators exports](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts). Their root names create sequences. The root also exports the pipeable `onErrorResumeNextWith`. An older export and a newer one can have the same teaching name without being interchangeable across overloads.

[Verification](test/operator-names.test.mjs) · [Earlier naming proposal](https://github.com/hansschenker/rxjs-operator-renaming/blob/1b3e90f9427d1eeeb25717a63cb9f26b285816a5/practical-naming.md) · [Sensitivity definitions](https://github.com/hansschenker/rxjs-rsm#sensitivity--the-two-fundamental-dimensions) · [Chapter 4 of RxJS Deep Dive](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#learning-and-combining-base-behaviors)
