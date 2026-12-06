---
layout: page
library: behavior-architectures
topic: state-machines
permalink: /docs/behavior-architectures/state-machines/
title: State machines
description: Identify states, select the first case, and tick the active case.
---

A `StateMachine` runs one `Case` at a time. `State.of("READY")` and `State.of` on an enum constant named `READY` produce the same state name; avoid accidentally defining both as separate cases.

Call `start()` once to enter the first case, or use `start(State)` to choose a specific state. Call `update()` on each loop. Log `getCurrentState()` when debugging a route through the machine, and use `isFinished()` to tell normal completion from a routine that simply stayed in its current case.

## The model

A machine is an ordered list of `Case`s, one active at a time; `update()` is the `switch`. Each tick runs the current case's `onExecute()`, then applies at most one requested transition. The machine's clock (nanoseconds, `System.nanoTime()` by default) is the single time source for cases that need one, so tests inject one fake clock and all timing follows it.

```java
enum IntakeStates { IDLE, INTAKING, FULL }

class IntakeCase extends Case {
    IntakeCase() { super(State.of(IntakeStates.IDLE)); }

    @Override public void onStart() { intake.start(); }
    @Override public void onExecute() { /* runs every tick while active */ }
    @Override public void onTransition(Case other) { intake.stop(); }
}

StateMachine machine = new StateMachine(intake, shoot, park);
machine.start();
machine.update();   // once per loop
```

## `State`: a string or an enum value

Internally a state is just its string form — the string itself, or the enum constant's `name()` — so `State.of("INTAKE")` and `State.of(IntakeStates.INTAKE)` are the same state. `State.of(null)`, `State.of("")`, and `State.of((Enum) null)` all throw `IllegalArgumentException`. Two cases may not share a state: `addCase` throws on a duplicate.

## API

| Method | What it does |
| --- | --- |
| `StateMachine(Case... cases)` | Machine over the cases in order, with its own `Blackboard` and the system clock. |
| `StateMachine(Blackboard, Case...)` / `StateMachine(Clock, Case...)` / `StateMachine(Blackboard, Clock, Case...)` | Same, sharing a blackboard and/or using an injected nanosecond clock. |
| `addCase(Case)` | Appends a case; returns the machine for chaining. |
| `start()` | Begins from the first case. If a case was active, it is transitioned out of first. |
| `start(State)` | Begins from the case with that state; throws if there is no such case. |
| `update()` | One tick: runs the current case, then applies a requested transition, if any. Does nothing when the machine is not running. |
| `transitionTo(State)` | Requests a jump (from outside a case); applied at the end of the current tick, or on the next `update()` if called between ticks. Throws for an unknown state or a machine that is not running. The last request in a tick wins. |
| `transitionToNext()` | Requests an advance to the next case. Same timing and error rules as `transitionTo`. |
| `stop()` | Stops the machine; the current case's `onTransition(null)` runs. A later `start()` begins again. |
| `reset()` | Stops the machine and resets it so the next `start()` begins from the first case. |
| `isFinished()` | `true` when the machine ran out of cases — or was never started. |
| `isRunning()` | `true` while a case is active. |
| `getCurrentCase()` / `getCurrentState()` | The active case / its state, or `null` when the machine is not running. |
| `getCases()` | The cases in order (unmodifiable view). |
| `blackboard()` / `getClock()` | The shared blackboard cases read and write; the nanosecond clock. |

## Building machines

Cases can be built from lambdas with `CaseBuilder`, or with the builders in the `ftc` module: `StateMachines.JavaBuilder` (with `addCase`, `waitMs`, `waitUntil`, `run`, `instant`, `startEnd`, `print`, `initial`, `blackboard`, `clock`) and `StateMachines.KotlinBuilder` / the `stateMachine { }` DSL (with `case(...)`, `addCase(...)` for Java, `initial(...)`, `blackboard(...)`, `clock(...)`). When a machine is built through `ArchitectureManager.stateMachine { }`, the manager's shared blackboard is applied after the block runs, even if the block sets its own.

## Pitfalls

- **A machine that looks finished immediately was probably never started.** `isFinished()` returns `true` for a machine that ran out of cases *and* for one that was never started. State machines do not start themselves — call `start()` once (or `manager.startAll()` in the manager) before the loop.
- **Calling `start()` again restarts from the first case.** That is also what `ArchitectureManager.startAll()` does on a second call, including to finished machines.
- **`update()` between ticks is safe but does nothing useful.** A transition requested outside a tick is applied on the next `update()`.
