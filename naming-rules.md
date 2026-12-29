# How to infer On, When and By

[Operator tables](operator-names.md) · [Decision rules](src/rules.ts) · [Examples](test/rules.test.mjs) · [RxJS experiments](test/trigger-control.test.mjs)

“Retry **when** the source fails” gives `retryOnError`. “Pair first with first, second with second” gives `combineByIndexWith`. In both cases the decision comes from the behavior. The connecting words in the sentence can change.

| Part | Ask about the use case | Write the part if… |
| --- | --- | --- |
| `On<Event>` | What happens that activates this policy? | The family distinguishes a particular event or triggering input. |
| `When` | How do we obtain the signal that controls the action? | A supplied function creates or selects a Control Source. |
| `By<Criterion>` | What determines which values go together, where they go, or whether to stay connected? | A named criterion governs that decision. |

These are independent questions. An answer can call for several parts or none. The original names in the [tables](operator-names.md) are the RxJS 7.8.2 API. Use the proposed names for reasoning and lookup.

## On identifies a trigger

An event can make an action eligible before the action actually runs. Identify the action first. For example, a failure can trigger recovery, while an error can also be the **result** of an empty sequence.

| Trigger | Part | Example |
| --- | --- | --- |
| Source fails | `OnError` | `switchOnError` switches to replacement data. |
| Source completes normally | `OnComplete` | `bufferOnComplete` releases one Batch. |
| Source supplying Branches completes | `OnSourceComplete` | `combineByIndexAllOnSourceComplete` starts pairing the collected Branches. |
| Deadline expires | `OnTimeout` | `errorOnTimeout` reports an error. |
| Connection ends, including cancellation | `OnTeardown` | `tapOnTeardown` runs cleanup. |
| An explicit connection starts | `OnConnect` | `publishLiveOnConnect` connects the shared source. |
| Any input emits after all have supplied a value | `OnAny` | `combineLatestOnAnyWith` emits the latest combination. |
| Only the primary input triggers a ready combination | `OnSource` | `combineLatestOnSourceWith` samples the others. |

Ordinary processing of each input is implicit. We leave `map` as `map`. In `takeFirstOrError`, error is a possible outcome. In `scheduleDeliveryOnScheduler` and `scheduleConnectionOnScheduler`, the complete token `OnScheduler` names the execution resource and fills no event slot.

## When identifies a function supplying control

Look at what the returned sequence **does**. A Control Source governs a boundary, release or permission. A data Branch carries the values the reader wants. A Boolean test produces a decision directly.

| Intention | Teaching name | RxJS example |
| --- | --- | --- |
| Close each Batch using one supplied signal | `bufferSignal` | `buffer(save$)` |
| Select a closing signal for each Batch | `bufferCloseWhen` | `bufferWhen(selectClose)` |
| Close every 200 ms on a clock | `bufferTime` | `bufferTime(200)` |
| Close every five values | `bufferCount` | `bufferCount(5)` |
| Keep a prefix while a test passes | `takeWhileExclusive` | `takeWhile(test)` |
| Replace failed data with cached data | `switchOnError` | `catchError(loadCache)` |

A factory can return the same sequence every time. The difference is **who selects it and when the operator connects to it**. The experiment with `buffer` and `bufferWhen` produces identical Batches. It records one continuous signal subscription in the first run and three successive subscriptions in the second.

### Combine On and When

Suppose a lookup fails at 100 ms. In a private run with `retry(1)`, the second connection starts at 100 ms. With `retryWhen`, a function receives the sequence of failures and supplies the permission sequence. In our experiment it signals 200 ms later, so the next connection starts at 300 ms. A reader who leaves at 200 ms cancels the wait.

- `retry` gives the action.
- `OnError` identifies the event that brings the action into play.
- `When` says a function supplies the Control Source.

Together they give **`retryOnErrorWhen`**. The same reasoning gives `repeatOnCompleteWhen` for normal completion. A fixed delay alone gives `AfterTime`. The catalog distinguishes the original `retryWhen` and `repeatWhen` forms from configurations of `retry` and `repeat`. A single notifier over a sequence of failures and a delay function called per attempt have different inputs and lifetimes.

## By identifies a criterion

Ask what two values must have in common, or what state governs the connection. Keep business details such as the station field in the argument.

| Criterion | Test in the use case | Teaching name | Original name |
| --- | --- | --- | --- |
| `ByPredicate` | Keep two paths, one for true and one for false | `partitionByPredicate` | `partition` |
| `ByKey` | Open a live group for each distinct station | `partitionByKeyIntoLiveGroups` | `groupBy` |
| `ByIndex` | Pair the nth value of each available input | `combineByIndexWith` | `zipWith`, pipeable `zip` |
| `ByIndex` | Collect Branches, then pair their nth values | `combineByIndexAllOnSourceComplete` | `zipAll` |
| `ByRefCount` | Connect at the first reader and close when the last leaves | `connectByRefCount` | `refCount` |

A Boolean key still permits two different intentions. `partition` gives two paths up front. `groupBy` creates a live group when its key first appears. Ask which output structure the reader needs. A plain `filter` keeps just one path. In `shareLiveRefCount`, reader count qualifies the sharing policy. In `connectByRefCount`, it directly governs the connection.

**Combine two rules.** “After the outer source completes, pair Branches by position.” The position selects partners (`ByIndex`). The source supplies Branches (`All`). Its completion permits the operator to connect to them (`OnSourceComplete`). A pair still requires one value from each Branch. The resulting name is **`combineByIndexAllOnSourceComplete`**.

## How the builder decides

1. Determine the goal and output shape. Identify data inputs, Control Sources and any clock separately.
2. Fill the applicable criterion, event and control fields independently. An omitted field means unknown. An explicit `event: 'none'` means no separate event condition.
3. Keep only compatible rows from the [rule catalog](src/rules.ts). Each family fixes the order of its parts. For example, pairing uses `combine + ByIndex + With` or `combine + ByIndex + All + OnSourceComplete`. Reconnection uses the action, the event and then the optional wait.
4. One matching decision gives a name. Several decisions give a clarification question. No match gives an unsupported result. Look up the completed name in the actual tables, keeping aliases and configuration examples visible.

“Split the readings” leaves the output structure open. “Retry when online” leaves the lifetime of the permission rule open. A builder should ask for the missing distinction. “Delay each value **by** 200 ms” specifies a duration and gives `delayEachTime`.

### Run the examples

With Node.js 22 or later, run these commands in the repository root.

```bash
npm ci
npm test
npm run --silent infer -- "Group readings by station"
npm run --silent infer -- "Select a closing signal for each batch"
npm run --silent infer -- "Retry when the source fails"
npm run --silent infer -- "Split the readings"
node tools/infer.mjs '{"goal":"reconnect","event":"failure","control":"controlFactory"}'
```

The [English reader](src/describe.ts) supports a limited set of phrases. In this shorthand a named retry event with no further wait uses the default immediate retry. For a caller that has yet to decide the wait, pass the [structured facts](src/rules.ts) with `control` omitted. The structured rules cover all 44 rows containing these spellings, including both scheduler bindings. The reader returns lookup candidates, leaving arguments, overloads, sharing and cancellation choices to the application. Numbers in a configuration row illustrate one call.

*Hans Schenker and ChatGPT (OpenAI), AI co-author · [RxJS 7.8.2 sources](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators)*
