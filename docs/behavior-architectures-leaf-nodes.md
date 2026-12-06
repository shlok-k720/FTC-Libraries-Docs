---
layout: page
library: behavior-architectures
topic: leaf-nodes
permalink: /docs/behavior-architectures/leaf-nodes/
title: Action and condition nodes
description: Separate decisions from work that spans multiple ticks.
---

Use a `ConditionNode` for a test such as whether a sample is present. Use an `ActionNode` for work that starts, advances, and might need cleanup. A condition should not move a mechanism or schedule another action as a side effect.

```kotlin
import com.rmsftc.bttree.NodeStatus
import com.rmsftc.bttree.nodes.ConditionNode
import com.rmsftc.utils.blackboard.Blackboard

val board = Blackboard()
val ready = ConditionNode("vision ready", board) { board.has("vision_result") }
check(ready.tick() == NodeStatus.FAILURE)
```

For a mechanism that takes time, start it once, return `RUNNING` until it reaches its goal, then return `SUCCESS`. Test that the end behavior runs if a parent switches away while the action is still running.

## `ConditionNode`

`ConditionNode(name, blackboard, check: BooleanSupplier)` evaluates a boolean predicate: `SUCCESS` if it holds, `FAILURE` if it does not. It never returns `RUNNING` and never moves a mechanism — it is a pure test. In the Kotlin DSL it is `condition("has target") { blackboard.has("target") }`; in the Java builder, `condition(name, check)`.

```kotlin
condition("shooter at speed") { shooter.atSpeed() }
```

A condition that reads the blackboard is the usual way a tree reacts to shared state: another routine writes `blackboard.set("target", ...)`, and the condition reads it on the next tick. Keep the predicate cheap and side-effect free — it runs on every tick while its branch is evaluated.

## `ActionNode`

`ActionNode(name, blackboard, start, tick, end)` adapts start / tick / end callbacks into a node:

- `start: (() -> Unit)?` — runs once, in `onStart()`. May be `null`.
- `tick: Supplier<NodeStatus>` — runs every tick, in `onTick()`; its result is the node's status. A Java supplier that returns `null` is treated as `FAILURE` rather than crashing.
- `end: (() -> Unit)?` — runs once, in `onEnd()`, when the node finishes or is invalidated. May be `null`.

In the Kotlin DSL it is `action(name, start = ..., tick = ..., end = ...)`; the Java builder has `action(name, start, tick, end)` and a tick-only overload `action(name, tick)`. `ActionNode` is open so converters can wrap other architectures as nodes (see `ArchitectureConverter`: `CommandNode` and `StateMachineNode` extend it).

The pattern for work that takes time:

```kotlin
action(
    name = "drive to target",
    start = { drivetrain.beginDrive() },
    tick = {
        if (drivetrain.atTarget()) NodeStatus.SUCCESS else NodeStatus.RUNNING
    },
    end = { drivetrain.stop() }
)
```

`start` runs exactly once per activation, `tick` runs every loop while active, and `end` runs when the action finishes *or* is invalidated — so `drivetrain.stop()` runs even if a higher-priority branch preempts this one mid-drive.

## Choosing between them

| | `ConditionNode` | `ActionNode` |
| --- | --- | --- |
| Returns | `SUCCESS` / `FAILURE` only | `RUNNING` / `SUCCESS` / `FAILURE` |
| Runs over multiple ticks | No — one evaluation per tick | Yes — `tick` runs until it reports terminal |
| Side effects | None; a pure test | Start work, advance it, clean it up |
| In the DSL | `condition(name) { ... }` | `action(name, start, tick, end)` |

## Pitfalls

- **A condition with a side effect is a bug waiting for a re-tick.** Reactive selectors re-evaluate children from the top on every tick, so a condition's predicate can run many times per loop. It must not move a mechanism or schedule another action.
- **A missing `end` callback strands hardware.** If the action starts a motor in `start` and only stops it on the `SUCCESS` path inside `tick`, a preemption leaves the motor running. Always stop it in `end`.
- **A `tick` that returns `SUCCESS` immediately is a one-shot action.** That is fine when the work really is instant, but for anything that takes time, return `RUNNING` until the goal is reached.
