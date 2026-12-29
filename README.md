# RxJS Composable Behaviors

**[Original name → New name → Behavior](operator-names.md)** · [61 value-based operators](operator-names.md#value-based-operators) · [53 time-based operators](operator-names.md#time-based-operators) · [Selected configurations](operator-names.md#selected-configurations)

*RxJS 7.8.2 · First teaching proposal*

A traveller types **Ber** and then **Bern**. The first search is still running. Should the second search wait, replace it, run alongside it or be ignored?

Our design goal is to make every policy visible in the operator name. A reader should be able to predict the answer. **Learn a small set of base behaviors once. Combine familiar words to describe a new operator.** In the tables, the original names are the RxJS API. The new names are our teaching vocabulary. Cover **Behavior** and predict the result, then check the hint. Each hint fits in 40 characters.

## Build a name

Read **`switchMapAll`** in three parts.

| Part | Decision |
| --- | --- |
| `switch` | Close the previous Branch when a new query arrives. |
| `Map` | Project the admitted query to a lookup Branch. |
| `All` | Flatten one level so the reader receives replies in one sequence. |

Read across to add projection. Read down to change the policy. Cover one cell and see if you can reconstruct it.

| Policy | The source supplies Branches | The source supplies queries |
| --- | --- | --- |
| Allow overlap | `mergeAll` | `mergeMapAll` |
| Queue | `concatAll` | `concatMapAll` |
| Only latest | `switchAll` | `switchMapAll` |
| Ignore while busy | `exhaustAll` | `exhaustMapAll` |

**Why keep `All`?** After `map(lookup)`, a reader receives lookup descriptions. After `switchMap(lookup)`, the reader receives replies. The suffix makes the change in output visible. The prefix tells us which Branches can contribute.

## From an intention to a name

Use the [rules for On, When and By](naming-rules.md) to read a use case in either direction.

| Ask | Name part | Example |
| --- | --- | --- |
| Which event activates the action? | `On<Event>` | Failure activates `retryOnError`. |
| Does a function supply a Control Source? | `When` | Select a closing signal for each Batch with `bufferCloseWhen`. |
| Which criterion governs the decision? | `By<Criterion>` | Pair first with first, second with second using `combineByIndexWith`. |

A single name can answer two questions. In `retryOnErrorWhen`, the source failure and the permission to retry can occur at different times. In `combineByIndexAllOnSourceComplete`, the position determines the partners and completion of the Branch source determines when to connect.

Try the [lookup tool](tools/infer.mjs) with the commands below. It accepts [structured facts](src/rules.ts) and a [limited set of English descriptions](src/describe.ts). “Split the readings” asks for clarification. “One live group per station” identifies `partitionByKeyIntoLiveGroups` and finds `groupBy`.

## The starting vocabulary

| Question | Base behaviors |
| --- | --- |
| What value should pass? | `map`, `filter`, `skip`, `take`, `distinct` |
| Which Branches can contribute? | `merge`, `concat`, `switch`, `exhaust`, `all` |
| How do inputs meet or separate? | `combine`, `race`, `partition` |
| How do we divide a sequence? | `buffer`, `window` |
| When should a value pass? | `sample`, `throttle`, `delay`, `debounce`, `audit` |
| What do we remember or expand? | `scan`, `reduce`, `expand` |
| When do we connect again? | `retry`, `repeat` |
| How do we observe or represent notifications? | `tap`, `materialize`, `dematerialize` |

These 28 words are a starting set. The full catalog adds verbs such as `share`, `publish`, `connect` and `schedule` to express connection and scheduling policies. In this vocabulary, `All` means flatten one level. It makes no promise that every Branch will run.

## Predict a run

Give each policy a separate, unshared run. **Ber** arrives at 0 ms and takes 300 ms from connection to reply. **Bern** arrives at 100 ms and takes 50 ms. The input completes at 101 ms. Each lookup completes with its reply.

| RxJS call | When is the projection called for Bern? | Replies |
| --- | --- | --- |
| `mergeMap(lookup)` | 100 ms | Bern at 150 ms, Ber at 300 ms |
| `concatMap(lookup)` | 300 ms | Ber at 300 ms, Bern at 350 ms |
| `switchMap(lookup)` | 100 ms, after closing Ber | Bern at 150 ms |
| `exhaustMap(lookup)` | Never | Ber at 300 ms |

Now move the projection into a separate `map(lookup)` before `exhaustAll()`. Bern still produces no reply, but the projection runs at 100 ms. **The words in a name describe responsibilities. The policy decides whether and when a projection runs.** Replacing an operator with a sequence of separate operators can change that timing.

## Two ways to group the names

The [Reactive Semantic Matrix](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/matrix.json) records value and time sensitivity independently. For this reference we give each original name one home.

- **Value-based** includes data, counts, positions, sequence structure and lifecycle events. `bufferCount(3)` waits for a third value. `takeLast(2)` waits for normal completion. The count tells us how many values to retain.
- **Time-based** includes clock time, Control Sources and the relative progress of overlapping work. `bufferTime(300)` follows the clock. `takeUntil(stop$)` follows a signal. `switchMap` follows competing arrivals, even if no timer is involved.

A required time dependency takes precedence when both dimensions apply. For an optional timing policy we use the default call. For example, ordinary `retry(2)` counts retries after failure. Adding a delay makes the wait part of the policy.

## Read other combinations

- **Keep the base behavior and change the boundary.** `bufferCount` and `bufferTime` deliver Batches. `windowCount` and `windowTime` open live Windows under the corresponding rules.
- **Keep the boundary and change the payload.** With `bufferCount(3)`, the reader receives an array when the Batch closes. With `windowCount(3)`, the reader can connect to a Window as soon as it opens.
- **Make a default visible.** `throttleLeadingOnlyTime(250)` and `throttleLeadingAndTrailingTime(250)` share a duration. Only the second allows a pending value through at the trailing edge. These are teaching names for two configurations of `throttleTime`.
- **Keep the argument separate.** In `takeLastCountOnComplete(2)`, the name tells us which values to keep and when to deliver them. The argument tells us how many.

## Three essential statements

1. Each name should reveal the base behaviors and policies the operator applies.
2. A familiar part should carry the same meaning wherever it appears.
3. A reader should be able to work in both directions, from a name to a prediction and from an intention to a name.

## Verify the examples

Use Node.js 22 or later and npm. The [tests](test/operator-names.test.mjs) check the names against the installed exports, enforce the 40-character hint limit and run selected examples on a virtual clock. The naming choices remain proposals for readers to evaluate.

```bash
npm ci
npm test
npm run --silent infer -- "One live group per station"
```

## Authors and sources

**Hans Schenker** proposed the teaching approach, the base behaviors and the explicit `MapAll` names. **[ChatGPT](https://chatgpt.com/) (OpenAI)** contributed as AI co-author to the analysis, naming tables and verification examples.

[RxJS 7.8.2 operator sources](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators) · [Operator catalog](https://github.com/hansschenker/rxjs-cse-glossary/blob/f21fdaf3e4297aa82e9b347521917712f1ddd479/data/operators.tsv) · [Earlier naming scheme](https://github.com/hansschenker/rxjs-operator-renaming/blob/1b3e90f9427d1eeeb25717a63cb9f26b285816a5/practical-naming.md) · [RxJS Deep Dive, Chapter 4](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/main/chapters/04-first-principles.md#learning-and-combining-base-behaviors)
