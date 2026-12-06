---
layout: page
library: behavior-architectures
topic: architecture-converter
permalink: /docs/behavior-architectures/architecture-converter/
title: ArchitectureConverter
description: Wrap a routine for a caller that uses a different behavior model.
---

`ArchitectureConverter` lives in the `ftc` module. Use it for an existing routine that you need to invoke from another architecture, not as a reason to mix models unnecessarily.

The wrapper becomes the routine's owner. Remove the original manual update path and test that start, completion, and cancellation propagate to the child. Review the [tagged FTC API guide](https://github.com/shlok-k720/BehaviorArchitectures/tree/v0.2.4/ftc#architectureconverter) for the supported conversion pairs.

## The conversion table

`ArchitectureConverter` (`com.rmsftc.ftc`) is an object of `@JvmStatic` factories. Not every direction exists — a case has no "to machine" conversion (wrap its cases instead), a command has no "to command" conversion, and a node already is one:

| From | To command | To case | To node |
| --- | --- | --- | --- |
| StateMachine | `toCommand(machine)` | — (wrap its cases instead) | `toNode(machine, board)` |
| Case | `toCommand(case)` | — | `toNode(case, board)` |
| Command | — | `toCase(command, state)` | `toNode(command, board)` |
| BehaviorNode | `toCommand(root)` | `toCase(root, state)` | — (it already is one) |

Every factory has an overload taking a custom name (`toCommand(machine, name)`, `toNode(command, board, name)`, ...). `toNode` also needs the blackboard the node will use.

```kotlin
val command = ArchitectureConverter.toCommand(machine)           // StateMachine -> Command
val case = ArchitectureConverter.toCase(command, State.of("run")) // Command -> Case
val node = ArchitectureConverter.toNode(machine, board)           // StateMachine -> BehaviorNode
```

## What each wrapper does

- **`StateMachineCommand`** (from `toCommand(machine)`): `start()` starts the machine, each `loop()` ticks it once, and the command finishes when the machine runs out of cases. Interrupting the command stops the machine.
- **`TreeCommand`** (from `toCommand(root)`): each `loop()` ticks the tree once, and the command finishes when the tick returns anything other than `RUNNING`. A tree that returns `FAILURE` still finishes the command — commands have no failure, so `FAILURE` maps to "done" just like `SUCCESS`. Interrupting the command invalidates the tree.
- **`CommandCase`** (from `toCase(command, state)`): each `onExecute()` ticks the command once, and the case advances to the next case when the command finishes. Leaving the case early (a jump, or the machine stopping) interrupts the command — `onTransition` calls `command.invalidate()`, which is a no-op once `end()` has run, so it is safe after a natural finish too.
- **`TreeCase`** (from `toCase(root, state)`): each `onExecute()` ticks the tree once, and the case advances when the tick returns anything other than `RUNNING`. Leaving the case early invalidates the tree. (A tree that returns `FAILURE` still advances the case.)
- **`CommandNode`** (from `toNode(command, board)`): each tick executes the command once. A finished command reports `SUCCESS` — commands have no failure, so there is no `FAILURE` mapping. Invalidating the node interrupts the command.
- **`StateMachineNode`** (from `toNode(machine, board)`): the first tick starts the machine, each tick updates it once, and the node reports `SUCCESS` when the machine runs out of cases. Ending the node (including invalidation) stops the machine. Ticking the node again after it finished restarts the machine from its first case.

## The rules that apply to every conversion

- **A converted thing runs inline where it lands.** A command-as-case or command-as-node is ticked by the machine or tree directly, not by a scheduler, so its requirements are not checked against anything else and it keeps its own blackboard. Only a command scheduled through a scheduler shares the manager's board. Schedule the command instead if it must share data or conflict with other commands.
- **A converted thing must be driven in exactly one place.** Do not tick a machine (or tree) both through its wrapper and through an `ArchitectureManager` or the OpMode loop — the machine would advance twice per loop.
- **A single case converts through a one-case machine, so it can only finish by advancing.** `toCommand(case)` and `toNode(case, board)` wrap the case in a `StateMachine` of one; jumping to a state that is not in that one-case machine throws.
- **Commands have no FAILURE.** A finished command-as-node reports `SUCCESS`, and a `FAILED` tree-as-command still counts as finished.

## Pitfalls

- **The wrapper becomes the routine's owner.** Remove the original manual update path: a machine wrapped as a command must not also be updated by the OpMode loop, and a tree wrapped as a case must not also be ticked by the manager.
- **A converted command loses requirement arbitration.** Inside a machine or a tree, nothing checks its tokens against other running commands. If two converted commands can both want the shooter, convert at a level where the scheduler still sees them — or schedule them instead of wrapping them.
- **A converted tree's `FAILURE` is invisible to the caller.** Both `TreeCommand` and `TreeCase` treat any terminal tick as "done". If the caller must distinguish success from failure, check the tree's status (or a blackboard value the tree sets) after the wrapper finishes.
