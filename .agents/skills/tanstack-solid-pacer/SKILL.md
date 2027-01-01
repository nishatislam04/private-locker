---
name: tanstack-solid-pacer
description: Use TanStack Solid Pacer (@tanstack/solid-pacer) for debouncing, throttling, rate limiting, queuing, and batching in this Solid 2 app. Project-local guide derived from the official Solid docs because @tanstack/solid-pacer@0.25.0 ships no bundled skill. Covers createDebouncer, createDebouncedValue/Signal, throttlers, async variants, reactive options, and state selectors.
---

# TanStack Solid Pacer (project-local guide)

> **Status (Solid 2 blocker):** `@tanstack/solid-pacer@0.25.0` is installed but its Solid adapter imports Solid 1 runtime APIs (`createComponent` from `solid-js/web` in providers; built against Solid 1.9), so **do not import `@tanstack/solid-pacer` directly in this Solid 2 app**. The framework-agnostic core `@tanstack/pacer` is installed transitively and can be adapted if needed.
>
> This guide describes the upstream adapter API from the official docs (`https://tanstack.com/pacer/latest/docs/framework/solid/quick-start.md`) and declarations. Treat it as reference for adapting core `@tanstack/pacer`; follow the Solid 2 rules in `AGENTS.md` (accessors, two-function effects, no Solid 1 subpath imports).

## Choose the right utility

| Need                                                          | Use                                                                                           | Why                                      |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Wait until activity stops; only the latest value/call matters | Debounce (`createDebouncer`, `createDebouncedValue`, `createDebouncedSignal`, async variants) | Search input, autosave draft, validation |
| Keep a bounded rate while activity continues                  | Throttle (`createThrottler`, `createThrottledValue`, `createThrottledSignal`)                 | Scroll/resize, progress reporting        |
| At most N calls per window                                    | Rate limiter (`createRateLimiter`, `createRateLimitedValue/Signal`)                           | API quota / expensive action             |
| Every call must eventually run (FIFO/LIFO/priority)           | Queuer (`createQueuer`, `createAsyncQueuer`)                                                  | Save queue, sequential operations        |
| Group calls into batches by size or time                      | Batcher (`createBatcher`, `createAsyncBatcher`)                                               | Coalesce writes/requests                 |
| Async work with retries/abort                                 | Async debouncer/throttler/queuer/batcher/rate limiter                                         | Promise-aware versions                   |

All adapters re-export the core from `@tanstack/pacer`; install only `@tanstack/solid-pacer`.

## Delayed values (simplest)

```tsx
import { createSignal } from "solid-js";
import { createDebouncedValue } from "@tanstack/solid-pacer";

export function Search() {
  const [query, setQuery] = createSignal("");
  const [debouncedQuery] = createDebouncedValue(query, { wait: 500 });

  return (
    <div>
      <input
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
        placeholder="Search..."
      />
      <p>Searching for: {debouncedQuery()}</p>
    </div>
  );
}
```

- Pass the accessor itself (`query`), not `query()`; otherwise the debouncer cannot track changes.
- `createDebouncedValue` returns `[debouncedValue, debouncer]`; `createDebouncedSignal` returns `[value, setValue, debouncer]`; `createDebouncedValue` is usually enough for derived lagging values.
- Throttled equivalents are `createThrottledValue` / `createThrottledSignal`.

## Callback instances and state

`createDebouncer(fn, options, stateSelector)` is created inside the current reactive owner and cancels pending work when that owner is disposed. Pass a state selector as the third argument to opt into reactive state; `state` is an accessor.

```tsx
import { createSignal } from "solid-js";
import { createDebouncer } from "@tanstack/solid-pacer";

export function DraftEditor() {
  const [draft, setDraft] = createSignal("");

  const saver = createDebouncer(
    (text: string) => saveDraft(text),
    { wait: 1000 },
    (state) => ({ isPending: state.isPending }),
  );

  return (
    <div>
      <textarea
        value={draft()}
        onInput={(e) => {
          setDraft(e.currentTarget.value);
          saver.maybeExecute(e.currentTarget.value);
        }}
      />
      <button onClick={() => saver.flush()}>Save now</button>
      <button onClick={() => saver.cancel()}>Discard</button>
      {saver.state().isPending && <p>Unsaved changes...</p>}
    </div>
  );
}
```

- Without a selector, `saver.state()` returns `{}` and does not subscribe; provide a selector for fields you render. For a localized subscription use `<saver.Subscribe selector={(state) => ({ isPending: state.isPending })}>{(state) => ...}</saver.Subscribe>`.
- Execution controls: `maybeExecute(...args)`, `flush()` (run pending work now), `cancel()` (drop pending work), `reset()` (restore counters/timing; call `cancel()` first if pending work must be dropped).
- `leading` / `trailing` options choose edges: default debounce is trailing-only; default throttle is leading+trailing. Changing `wait` applies to later scheduling, not an already-running timeout.
- For async variants use `createAsyncDebouncer` / `createAsyncThrottler` / etc.; they expose promise results, error handling, retry, and abort options. On unmount the default cleanup cancels pending work; customize with `onUnmount` if the pending work must be flushed or logged.

## Reactive options and owners

- Options are read once. To follow signals, pass a getter object or an accessor function: `createDebouncer(save, { get wait() { return wait() } })` or `createDebouncer(save, () => ({ wait: wait() }))`.
- Call `create*` inside the component (or another reactive owner) that should own the lifetime. For elements inside `<Show>` / `<For>`, create the utility in a component that unmounts with the element rather than in a ref callback.
- Prefer accessors and JSX reads; do not copy `saver.state()` into signals or sync with effects. Do not use Pacer to replace user-owned storage/crypto logic; debounced saves should still call the user's storage contract.

## Docs

- Solid quick start: https://tanstack.com/pacer/latest/docs/framework/solid/quick-start.md
- Debouncing: https://tanstack.com/pacer/latest/docs/framework/solid/guides/debouncing.md
- Throttling: https://tanstack.com/pacer/latest/docs/framework/solid/guides/throttling.md
- Package declarations after install: `node_modules/@tanstack/solid-pacer/dist/index.d.ts` and per-utility folders (`debouncer/createDebouncer.d.ts`, etc.).
