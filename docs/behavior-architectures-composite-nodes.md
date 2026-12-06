---
layout: page
library: behavior-architectures
topic: composite-nodes
permalink: /docs/behavior-architectures/composite-nodes/
title: Sequence, fallback, and parallel nodes
description: Choose how a parent advances through its children.
---

Use a sequence when steps must succeed in order. Use a fallback when a second strategy should run after the first fails. A reactive selector reevaluates priorities, which can invalidate a still-running lower-priority child.

A parallel node needs a policy that determines its result from the child results. Decide whether all branches or only a subset need to succeed, and test how the node handles a branch that keeps returning `RUNNING`.

## `SequenceNode`

Ticks children in order: `RUNNING` while the current child is running, `FAILURE` as soon as a child fails (the rest never run), `SUCCESS` when all children succeed. It resumes from the current child on the next tick, and `onStart()` resets the index to 0, so a finished sequence starts from the first child when ticked again. In the DSL: `sequence("score preload") { ... }`.

A sequence only aborts its current child when the sequence itself is being aborted (or failed while the child was still running) — `invalidate()` on a finished child is a no-op, so `onEnd()` is never called twice for the same activation.

## `ReactiveSelectorNode`

Re-evaluates children from highest priority on every tick: it ticks each child in order and returns the first `RUNNING` or `SUCCESS` result; `FAILURE` only when every child has failed. When a higher-priority child starts running while a lower-priority child was already running, the lower child is invalidated — its `onEnd()` runs, so it stops the work it began. That preemption is the point of the node: a higher-priority branch ("emergency stop", "target lost") takes over automatically.

In the DSL, `selector(...)` is a reactive selector; `reactiveSelector(...)` is the same node under its explicit name. Every tree root built through `Trees` is a `ReactiveSelectorNode` named `"Root"`.

## `FallbackNode`

A selector with memory: ticks children in priority order and returns the first `SUCCESS` or `RUNNING` result, but — unlike the reactive selector — it does not re-evaluate higher-priority children on every tick. Once a child is `RUNNING`, later ticks resume from that child, so a lower-priority branch is never preempted mid-execution by a higher-priority child that became true meanwhile. Returns `FAILURE` only when every child has failed. In the DSL: `fallback(...)`.

| | Reactive selector | Fallback |
| --- | --- | --- |
| Re-evaluates from the first child every tick | Yes | No — resumes from the running child |
| A running lower-priority branch can be preempted | Yes, invalidated when a higher child runs | No |
| Returns `FAILURE` when | Every child failed | Every child failed |

## `ParallelNode` and `ParallelPolicy`

Ticks all unfinished children every tick and reports a result from its `ParallelPolicy`. A child that already finished is not re-ticked until the node starts a fresh activation, so a finished action's `onStart()` / `tick` do not run again on every parallel tick. When the parallel node ends, it aborts only its still-running children. In the DSL: `parallel("name", policy) { ... }`.

| Policy | Result |
| --- | --- |
| `JOIN` | `RUNNING` while any child is running; otherwise `SUCCESS` regardless of whether individual children succeeded or failed. It only waits for all children — it does not judge them. |
| `SUCCESS` | `RUNNING` while any child is running; otherwise `SUCCESS` only if every child succeeded, `FAILURE` if any child failed. |
| `FAILURE` | `RUNNING` while any child is running; otherwise `FAILURE` only if every child failed, `SUCCESS` otherwise — including mixed success/failure results. Despite the name, it does not fail the node when only some children fail. |
| `ANY_SUCCESS` | `RUNNING` while any child is running; otherwise `SUCCESS` if at least one child succeeded, `FAILURE` only if every child failed. An empty child list reports `FAILURE`: no child succeeded. |
| `atLeast(n)` | `RUNNING` while any child is running; otherwise `SUCCESS` when at least `n` children succeeded, `FAILURE` otherwise. Use it for "two out of three sensors agree" redundancy checks. `n` must be at least 1. |

## Pitfalls

- **`JOIN` reports `SUCCESS` even when every child failed.** If a failure must fail the node, use `SUCCESS`; if any single success is enough, use `ANY_SUCCESS`.
- **`FAILURE` reports `SUCCESS` on mixed results.** It only fails when *all* children failed. The name does not say what it does — `ANY_SUCCESS` does.
- **A branch that keeps returning `RUNNING` holds the parallel node at `RUNNING` under every policy.** All policies wait for running children first. A stuck branch stalls the whole node; bound it with a timeout.
- **A reactive selector invalidates the child it preempts — make sure the child's `onEnd` cleans up.** A sequence or fallback that merely stops ticking a child does not call its `onEnd()`; a reactive selector does, via `invalidate()`.
