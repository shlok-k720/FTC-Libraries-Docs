---
layout: page
library: behavior-architectures
topic: cases
permalink: /docs/behavior-architectures/cases/
title: Built-in cases
description: Pick an instant, repeated, timed, or condition-based case.
---

| Case | Use it for |
| --- | --- |
| `InstantCase` | Run one action and move on. |
| `RunCase` | Run a task each tick; provide a separate transition. |
| `StartEndCase` | Pair entering a case with cleanup when leaving it. |
| `WaitCase` | Wait a duration in milliseconds without blocking the OpMode. |
| `WaitUntilCase` | Advance when a condition becomes true. |
| `PrintCase` | Print a message once (to `System.out`, and through `Logger`), then move on. |

Use `CaseBuilder` for a case that doesn't fit the built-ins. A builder with no transition logic can keep running indefinitely, so test the condition that moves it forward and what happens if the condition never becomes true.

## The `Case` lifecycle

Every case is a `Case` subclass with three hooks:

- `onStart()` — runs once when the case becomes active. Default: nothing.
- `onExecute()` — runs every tick while the case is active. This is the body of the `case` in the switch, and it is abstract: every case must define it.
- `onTransition(Case other)` — runs on the case being left, just before the switch, with the case being transitioned into (or `null` when the machine stops or finishes). Default: nothing.

A case moves the machine with `transition(State)`, `transition(Case)`, or `transitionToNext()`. The request is applied at the end of the current tick, so `onExecute()` always finishes its tick before the switch happens. See [Transitions and cleanup]({{ '/docs/behavior-architectures/transitions/' | relative_url }}).

Cases also get two helpers from the machine they belong to: `blackboard()` returns the machine's shared `Blackboard`, and `nowNanos()` returns the current time from the machine's clock. Both throw `IllegalStateException` if the case is not part of a machine yet. Build a case from lambdas with the static factory `Case.build(state)`, which returns a `CaseBuilder`.

## Built-in cases in detail

The seven built-ins mirror the `cmdlib` leaf commands. Each takes its `State` first; the ones that move on accept an optional target state — with no target they advance to the next case, with a target they jump there instead.

| Case | Constructor | Behavior |
| --- | --- | --- |
| `InstantCase` | `(State, Runnable)` or `(State, Runnable, State target)` | Runs the action once in `onStart()`, then moves on. The move is requested in `onStart()` and applied at the end of the first tick. Action must not be `null`. |
| `RunCase` | `(State, Runnable)` | Runs the action every tick, forever. It never finishes on its own; something else has to transition the machine away from it. |
| `StartEndCase` | `(State, Runnable onStart, Runnable onEnd)` | Runs the start action on entry and the end action in `onTransition` — so the end action runs on any exit, including a stop or finish. Never finishes on its own. Both actions must not be `null`. |
| `WaitCase` | `(State, long millis)` or `(State, long millis, State target)` | Records the start time from the machine's clock in `onStart()`; advances once `(nowNanos() - startNanos) / 1_000_000 >= millis`. Times are plain `long` milliseconds (no `java.time.Duration`: it is API 26+ and the library targets minSdk 24). Negative `millis` throws. |
| `WaitUntilCase` | `(State, Supplier<Boolean>)` or `(State, Supplier<Boolean>, State target)` | Advances as soon as the condition holds. Condition must not be `null`. |
| `PrintCase` | `(State, String message)` or `(State, String, State target)` | Prints the message once in `onStart()` (to `System.out` and through `Logger`), then moves on. Message must not be `null`. |

## `CaseBuilder`: a case from lambdas

```java
CaseBuilder wait = new CaseBuilder(State.of("WAIT"));
wait.setOnExecute(() -> {
    if (intake.isFull()) wait.transitionToNext();
});
```

- `setOnStart(Runnable)`, `setOnExecute(Runnable)`, `setOnTransition(Consumer<Case>)` — each returns the builder for chaining. The `onTransition` consumer receives the case being transitioned into (`null` on stop/finish).
- Defaults are all no-ops, so a bare builder runs forever until something transitions the machine away — like Ivy's `NOOP`.
- The lambdas run on the built case, so they can move the machine through it (`wait.transitionToNext()` above).

In the Kotlin DSL the same idea is `case("wait") { onExecute { ... } }`, where `transitionTo("shoot")` and `transitionToNext()` are called on the `CaseDsl` receiver. In `StateMachines.JavaBuilder`, the same built-ins are one-liners: `waitMs(state, millis)`, `waitUntil(state, condition)`, `run(state, action)`, `instant(state, action)`, `startEnd(state, onStart, onEnd)`, `print(state, message)`.

## Pitfalls

- **`RunCase` and `StartEndCase` never advance on their own.** If nothing transitions away from them, the machine sits in that case forever. A `WaitCase` or `WaitUntilCase` after them never runs.
- **A `CaseBuilder` with no transition logic is the same trap.** Test the condition that moves it forward, and what happens if the condition never becomes true.
- **Do not rely on `onTransition` for work that must happen on entry.** It only runs on exit; entry work belongs in `onStart()`.
