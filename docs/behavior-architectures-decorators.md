---
layout: page
library: behavior-architectures
topic: decorators
permalink: /docs/behavior-architectures/decorators/
title: Tree decorators
description: Wrap a child with timeout, retry, repeat, or result handling.
---

Use `RetryNode` for a bounded repeat after failure and `RepeatNode` when repeating work is the goal. `InverterNode` flips success and failure; `SucceederNode` can mask failure, so don't use it around a mandatory precondition.

In `v0.2.4`, `TimeoutNode` accepts an injectable clock. Test behavior before and after the deadline with a fake clock, including cleanup of a child that was still running when the deadline elapsed.

## Tree decorators (`com.rmsftc.bttree.nodes`)

A decorator wraps exactly one child. In the builders, the block form requires the block to build a single node — wrap several nodes in `sequence()` first — and the node form takes an already-built node.

| Decorator | What it does |
| --- | --- |
| `InverterNode` | Swaps the child's `SUCCESS` and `FAILURE`; `RUNNING` passes through. |
| `SucceederNode` | Turns the child's `FAILURE` into `SUCCESS`; `SUCCESS` and `RUNNING` pass through. |
| `RetryNode(name, board, maxAttempts, child)` | Re-ticks the child until it succeeds, up to `maxAttempts` attempts. On `FAILURE` it re-ticks the child *immediately*, in the same tick — a finished child restarts fresh on its next tick. Returns `FAILURE` when the attempts are exhausted; `RUNNING` passes through. `maxAttempts` must be at least 1. |
| `RepeatNode(name, board, targetCount, child)` | Ticks the child until it has succeeded `targetCount` times, re-ticking immediately after each success. Returns `SUCCESS` at the target, `FAILURE` as soon as the child fails once; `RUNNING` passes through. `targetCount` must be at least 1. |
| `TimeoutNode(name, board, durationMs, child, clock = Clock.SYSTEM)` | Ticks the child until `durationMs` milliseconds elapse, then invalidates the child and returns `FAILURE`. |

In the DSL: `inverter(name) { ... }`, `succeeder(name) { ... }`, `retry(name, maxAttempts) { ... }`, `repeat(name, targetCount) { ... }`, and `waitMs(name, durationMs) { ... }` — the last builds a `TimeoutNode` whose child is a reactive selector, so that when the timeout expires the entire subtree is invalidated.

## `TimeoutNode` and the injectable clock

`TimeoutNode` takes a nanosecond `Clock` (default `Clock.SYSTEM`, i.e. `System.nanoTime()`) so tests can drive it with a fake clock instead of sleeping — that clock injection arrived in v0.2.4. The elapsed time is measured on a monotonic clock, so wall-clock jumps do not affect it. When the deadline elapses, the node invalidates the child (forcing its `onEnd()` to run, so a running action cleans up) and returns `FAILURE`. Its own `onEnd()` also invalidates the child, which is a no-op if the child already finished — so `onEnd()` is never called twice for the child.

Test behavior before and after the deadline with a fake clock, including cleanup of a child that was still running when the deadline elapsed.

## Command-side decorators

Commands have the same idea as fluent methods on `Command` (each returns a new command; the original is consumed), backed by classes in `com.rmsftc.cmdlib.cmd.decorators` in `v0.2.4` (`com.rmsftc.cmd1.cmd.decorators` on `main`) (`WrapperCommand` is the single-child base; `RepeatCommand` restarts the wrapped command every time it finishes until interrupted; `FinallyDoCommand` runs a handler on end; `InterruptBehaviorCommand`, `RunsWhenDisabledCommand`, and `NamedCommand` override one property):

| Method | What it does |
| --- | --- |
| `andThen(...)` / `beforeStarting(...)` | Runs another command after / before this one. |
| `alongWith(...)` / `raceWith(...)` / `deadlineWith(...)` / `withDeadline(...)` | Runs commands at the same time; finishes when all finish / the first finishes / the deadline finishes / this command finishes. |
| `withTimeout(millis)` | Finishes this command after `millis` ms, even if it would run longer (a race against `WaitCommand`). |
| `until(condition)` | Finishes this command as soon as the condition becomes true (a race against `WaitUntilCommand`). |
| `onlyWhile(condition)` | Runs this command only while the condition stays true. |
| `onlyIf(condition)` / `unless(condition)` | Runs this command only if the condition is true / false when it starts. |
| `repeatedly()` | Restarts this command from the beginning every time it finishes, until interrupted. |
| `asProxy()` / `asProxy(scheduler)` | Schedules this command through the scheduler instead of running it inline (for use inside groups); ends when the scheduled command ends. |
| `finallyDo(handler)` / `finallyDo(action)` | Runs a handler after this command ends, with the `EndCondition` it ended with. |
| `handleInterrupt(handler)` | Runs a handler only if this command is interrupted. |
| `withInterruptBehavior(behavior)` | Changes what happens to this command when a same-priority command conflicts with it. |
| `ignoringDisable(ignore)` | Whether this command may run while the OpMode is inactive. |
| `withName(name)` | Sets this command's name. |

See [Command lifecycle]({{ '/docs/behavior-architectures/command-lifecycle/' | relative_url }}) for the `Commands` factories these compose with.

## Pitfalls

- **A decorator's block must build exactly one child.** The builders throw if a decorator block builds zero or more than one node — wrap several nodes in `sequence()` first.
- **`SucceederNode` masks failure.** Do not use it around a mandatory precondition: a failed precondition becomes `SUCCESS` and the parent proceeds as if the check passed.
- **`RetryNode` retries immediately, in the same tick.** A child that fails instantly is re-ticked up to `maxAttempts` times without a loop boundary in between. If the child needs time between attempts, put the delay inside the child.
- **`RepeatNode` fails on the first child failure.** It repeats successes, not failures — one `FAILURE` ends the whole node as `FAILURE`.
