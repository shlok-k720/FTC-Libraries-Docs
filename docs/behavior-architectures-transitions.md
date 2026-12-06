---
layout: page
library: behavior-architectures
topic: transitions
permalink: /docs/behavior-architectures/transitions/
title: Transitions and cleanup
description: Know when a state change takes effect and where to stop the old work.
---

A case can request `transition(State)` or `transitionToNext()` while it runs. The transition is applied at the end of the current tick. Advancing past the last case finishes the machine.

Use `onStart()` for entry work, `onExecute()` for repeated work, and `onTransition(Case other)` for exit cleanup. The next case can be `null` when the machine stops or finishes. Test that every transition out of a case releases anything it started, not just the normal transition.

## How a transition is requested

From inside a case (the usual place):

```java
// jump to a named state
transition(State.of("SHOOT"));
// jump to a case object directly
transition(shootCase);
// advance to the next case in the machine's list
transitionToNext();
```

From outside a case, the machine itself takes the request: `machine.transitionTo(State.of("SHOOT"))` or `machine.transitionToNext()`. In the Kotlin DSL the same calls are `transitionTo("shoot")` / `transitionTo("SHOOT")` / `transitionToNext()` on the `CaseDsl` receiver inside `onExecute { }`.

## When it takes effect

- **At the end of the current tick.** `update()` runs the current case's `onExecute()` first, then applies the transition. The case always finishes its tick before the switch happens.
- **At most one transition per tick.** If several are requested in one tick, the last request wins.
- **A request between ticks waits.** `transitionTo` called outside `update()` is applied on the next `update()`.
- **Advancing past the last case finishes the machine.** The outgoing case's `onTransition(null)` runs, `running` becomes `false`, and `isFinished()` returns `true`.

## The switch, step by step

On every switch, the outgoing case's `onTransition(incoming)` runs first, then the incoming case's `onStart()`. The `other` argument to `onTransition` is the case being transitioned into — or `null` when the machine stops (`stop()`), finishes (advances past the last case), or is restarted by `start()` while a case is active. Both `onTransition` and `onStart` run exactly once per switch.

## What throws

| Call | Throws when |
| --- | --- |
| `transition(State)` / `machine.transitionTo(State)` | The state has no case in this machine (`IllegalArgumentException`), or the machine is not running (`IllegalStateException`). |
| `transition(Case)` | The target case is `null` (`IllegalArgumentException`). |
| `transitionToNext()` / `machine.transitionToNext()` | The machine is not running (`IllegalStateException`). |
| Any `transition*` on a case | The case is not part of a machine yet (`IllegalStateException`). |

A case built with `CaseBuilder` but never added to a machine cannot transition at all — add it first.

## Where cleanup belongs

Put exit work in `onTransition`, not at the end of `onExecute()`: `onTransition` runs on *every* exit — a normal transition, a jump to another state, a `stop()`, and a finish — while code after a transition request in `onExecute()` only covers the path you thought of. `StartEndCase` exists for exactly this pairing: its end action runs in `onTransition`, so it fires on any exit.

Test that every transition out of a case releases anything it started, not just the normal transition. The dangerous case is a jump: a case that starts a motor in `onStart()` and stops it only on its "normal" exit will keep the motor running if another case jumps the machine elsewhere.
