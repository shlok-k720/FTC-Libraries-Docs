---
layout: page
library: behavior-architectures
topic: choosing-an-architecture
permalink: /docs/behavior-architectures/choosing-an-architecture/
title: Choosing an architecture
description: Decide whether a state machine, commands, or a behavior tree fit your robot.
---

| If your problem looks like this | Start with |
| --- | --- |
| An intake has named phases, and you can list when it moves between them. | A [state machine]({{ '/docs/behavior-architectures/state-machines/' | relative_url }}). |
| Multiple actions compete for mechanisms or need to run together. | [Commands]({{ '/docs/behavior-architectures/command-lifecycle/' | relative_url }}) with explicit requirements. |
| Autonomous must reconsider a decision as conditions change. | A [behavior tree]({{ '/docs/behavior-architectures/behavior-trees/' | relative_url }}) with clearly defined statuses. |

Start with one model. If you later mix them, define who updates each behavior and who can operate each mechanism. A shared blackboard carries data, not ownership of hardware.

## Decision hints grounded in what each model provides

- **Pick the FSM when the flow is a fixed sequence of named states.** Its model is a Java `switch` statement: one active case, `update()` per loop, explicit transitions. It is the smallest of the three and the easiest to trace when something goes wrong mid-match. A state is a `State` — a string or an enum value, compared by its string form — so `State.of("INTAKE")` and `State.of(IntakeStates.INTAKE)` are the same state.
- **Pick commands when actions overlap and contend.** Only commands give you requirement tokens (no two running commands may hold the same mechanism), priorities, interruption behavior, and triggers bound to buttons or conditions. If two routines can both want the shooter, commands are the model that arbitrates. Commands also compose: sequences, parallel groups, races, deadlines, and selectors choose a child once at start.
- **Pick a behavior tree when the decision logic is the hard part.** Reactive selectors re-evaluate children from highest priority on every tick, so a higher-priority branch (say, "emergency stop" or "target lost") preempts a running lower-priority branch automatically. `FallbackNode` is the same idea with memory — a running branch is never preempted. Parallel policies (`JOIN`, `SUCCESS`, `FAILURE`, `ANY_SUCCESS`, `atLeast(n)`) let you spell out exactly what a set of concurrent branches means.

## You do not have to pick just one

The library is built for mixing: `ArchitectureManager` runs trees, machines, and commands together on one blackboard, and `ArchitectureConverter` converts between them — a machine as a command, a command as a case, a tree as a command, and so on:

```kotlin
val command = ArchitectureConverter.toCommand(machine)           // StateMachine -> Command
val case = ArchitectureConverter.toCase(command, State.of("run")) // Command -> Case
val node = ArchitectureConverter.toNode(machine, board)           // StateMachine -> BehaviorNode
```

Read the converter's KDoc before relying on it: a converted thing runs inline where it lands (a command-as-case is ticked by the machine, not by a scheduler, so its requirements are not checked and it keeps its own blackboard), it must be driven in exactly one place, a single case converts through a one-case machine (so it can only finish by advancing), and commands have no FAILURE (a finished command-as-node reports SUCCESS; a FAILED tree-as-command still counts as finished). See [ArchitectureConverter]({{ '/docs/behavior-architectures/architecture-converter/' | relative_url }}) for the full conversion table.

## Watch the parallel-policy surprises

`JOIN` reports SUCCESS even when every child failed (it only waits for all children, it does not judge them), and `FAILURE` reports SUCCESS on mixed results (it only fails when *all* children failed). If a failure must fail the node, use `SUCCESS`; if any single success is enough, use `ANY_SUCCESS`. See [composite nodes]({{ '/docs/behavior-architectures/composite-nodes/' | relative_url }}) for the full policy table.

## What not to build on yet

`cmd2` exists on `main` as a second command framework based on WPILib commands v3, but it is an early sketch, not a usable framework yet. Its `Command` interface is a single `execute(): Boolean` method, there is a `Token` / `Mechanism` requirement sketch and coroutine stubs, and `MyClass.kt` states in its own KDoc that "the framework itself has not been designed yet". The `ftc` module does not depend on it. Do not build robot code on `cmd2` until a release announces it.
