---
name: async_typescript_ai
description: Practical playbook for writing correct async TypeScript — Promises, async/await, concurrency, cancellation, and error handling. Use when the user is writing, reviewing, or debugging asynchronous TypeScript code.
---

# Async TypeScript

A focused guide for writing async code in TypeScript that is correct, concurrent where it should be, and typed precisely.

## 1. Core Types

| Construct | Type signature | Notes |
|---|---|---|
| Async function | `async () => Promise<T>` | Always returns a Promise, even if you `return 1`. |
| Awaited value | `Awaited<Promise<T>>` → `T` | Use `Awaited<U>` to unwrap nested Promise types. |
| Rejected promise | `Promise<never>` (from `Promise.reject`) | Errors are NOT in the type — TS does not track rejection types. |

## 2. The Four Rules

1. **`await` only what you must.** Awaiting sequentially when calls are independent silently kills concurrency.
2. **Never leave a floating Promise.** Either `await` it, `.catch()` it, or assign it to a tracked variable. Enable `no-floating-promises` lint.
3. **Always type the return.** Annotate `async function foo(): Promise<User>` — don't rely on inference for public APIs.
4. **Errors are `unknown`.** A `catch (e)` binds `e: unknown`. Narrow it before use: `if (e instanceof Error) ...`.

## 3. Concurrency Patterns

| Goal | Use | Behavior |
|---|---|---|
| Run N independent tasks, fail fast | `Promise.all([...])` | Rejects on first failure; cancels nothing. |
| Run N tasks, collect all outcomes | `Promise.allSettled([...])` | Never rejects; returns `{status, value/reason}[]`. |
| First success wins | `Promise.any([...])` | Rejects only if all fail (`AggregateError`). |
| First settled wins (success or fail) | `Promise.race([...])` | Use for timeouts. |

### Sequential vs parallel — the common mistake

```ts
// BAD: serial, 3× slower than needed
const a = await fetchA();
const b = await fetchB();
const c = await fetchC();

// GOOD: parallel
const [a, b, c] = await Promise.all([fetchA(), fetchB(), fetchC()]);
```

### Bounded concurrency (avoid unbounded `Promise.all` over large arrays)

```ts
async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx]);
    }
  });
  await Promise.all(workers);
  return results;
}
```

## 4. Cancellation with AbortSignal

```ts
async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

const ac = new AbortController();
setTimeout(() => ac.abort(), 5000);
await getJson('/api/x', ac.signal); // throws AbortError if aborted
```

- Plumb `signal` through every async layer you write.
- Use `AbortSignal.timeout(ms)` for one-shot timeouts.
- Combine multiple with `AbortSignal.any([s1, s2])`.

## 5. Error Handling

```ts
try {
  await risky();
} catch (e: unknown) {
  if (e instanceof MyDomainError) handle(e);
  else if (e instanceof Error) log(e.message);
  else throw e; // rethrow unknown shapes
}
```

- Do NOT type a catch as `catch (e: Error)` — illegal in strict mode.
- Wrap-and-rethrow with `cause`: `throw new Error('load failed', { cause: e })`.
- For `Promise.all`, one rejection discards other results — use `allSettled` if partial success matters.

## 6. Anti-Patterns

| Anti-pattern | Why it's wrong | Fix |
|---|---|---|
| `await` inside a `.forEach` | `forEach` ignores the returned Promise — runs in parallel but no waiting | Use `for...of` (serial) or `Promise.all(map)` (parallel) |
| `return await` at end of try | Subtle: needed inside `try` to catch rejection; redundant elsewhere | Keep `return await` inside `try`; drop it outside |
| `new Promise(async (resolve) => ...)` | Swallows thrown errors from the async executor | Just use an `async function` |
| Mixing `.then()` and `await` | Hard to read, easy to drop errors | Pick one — prefer `await` |
| `async` function with no `await` | Wraps return in a Promise for no reason | Remove `async` or add the missing `await` |

## 7. Typing Gotchas

- `Promise<void>` vs `Promise<undefined>`: prefer `void` for "no meaningful result".
- A function returning `Promise<void>` is assignable to a callback typed `() => void` — handlers may quietly become async. Be deliberate.
- `Awaited<T>` recursively unwraps: `Awaited<Promise<Promise<number>>>` is `number`.

## 8. Self-Check Before Shipping

- [ ] No floating Promises (every async call is awaited, returned, or `.catch`ed).
- [ ] Independent awaits are batched with `Promise.all`.
- [ ] Catches narrow `unknown` before using the error.
- [ ] Long-running ops accept an `AbortSignal`.
- [ ] Public async functions have explicit `Promise<T>` return types.
- [ ] No `await` inside `forEach`; no `async` Promise executors.
