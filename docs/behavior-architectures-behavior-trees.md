---
layout: page
library: behavior-architectures
topic: behavior-trees
permalink: /docs/behavior-architectures/behavior-trees/
title: Behavior-tree lifecycle
description: Tick the root and distinguish running, success, and failure.
---

Use `BehaviorNode` to model work that can run over multiple loops. `RUNNING` asks the parent to tick again, `SUCCESS` reports that the goal was met, and `FAILURE` lets the parent choose an alternative or report failure. Do not return success merely because work started.

Call `tick()` on the root once per loop unless `ArchitectureManager` owns it. Nodes can be invalidated before they finish. Include cleanup in the node's end behavior so a branch that loses priority stops the work it began.

## `NodeStatus`

Every node ticks to a `NodeStatus`:

| Status | Meaning |
| --- | --- |
| `RUNNING` | Still in progress; tick me again next loop. |
| `SUCCESS` | The goal was met. |
| `FAILURE` | The goal was not met; the parent should try something else or report failure. |

`isTerminal()` is `true` for `SUCCESS` or `FAILURE`; `isRunning()` is `true` only for `RUNNING`.

## The `BehaviorNode` lifecycle

`BehaviorNode` (`com.rmsftc.bttree`) is the base type; every node takes a `name` and a `Blackboard`. Its lifecycle is `onStart()` → `onTick()` → `onEnd()`:

- `onStart()` runs once per activation, the first time the node is ticked.
- `onTick()` runs every loop while the node is active and returns the `NodeStatus`.
- `onEnd()` runs once when the node finishes (`SUCCESS` or `FAILURE`) or is invalidated.

`tick()` drives that cycle: on the first tick of an activation it calls `onStart()`, then `onTick()`; when `onTick()` returns anything but `RUNNING`, it calls `onEnd()` and the node is finished. A finished node starts fresh when ticked again — composites that reset state in `onStart()` (sequence, timeout, reactive selector) actually reset on reuse — so `reset()` is optional between runs. `reset()` returns a node to its never-ticked state (aborting it first if it is running); composites override it to reset their children as well.

`invalidate()` aborts a running node: it sets the status to `FAILURE`, calls `onEnd()`, and marks the node not-started. It is a no-op on a node that is not started, so aborting an already-finished child does not call `onEnd()` a second time or flip its finished result to `FAILURE`. That guard is what makes parent cleanup safe: a parent can invalidate a child without knowing whether the child already finished.

## Building trees

Trees are built with the builders in `com.rmsftc.ftc.Trees` (Kotlin DSL or Java builder), or through `ArchitectureManager.tree { }`, which registers the tree to be ticked by `tickAll()`. The root is always a `ReactiveSelectorNode` named `"Root"`. The DSL offers `sequence`, `selector` (a reactive selector — `reactiveSelector` is the same node under its explicit name), `fallback`, `condition`, `action`, `parallel`, `inverter`, `succeeder`, `retry`, `repeat`, `waitMs`, and `onCallbackTriggered`. Decorators wrap exactly one child — the block form requires the block to build a single node, so wrap several nodes in `sequence()` first.

```kotlin
import com.rmsftc.bttree.NodeStatus
import com.rmsftc.utils.blackboard.Blackboard
import com.rmsftc.ftc.Trees

val blackboard = Blackboard()

val tree = Trees.KotlinBuilder.rootTree(blackboard) {
    sequence("score preload") {
        condition("has target") { blackboard.has("target") }
        action(
            name = "drive to target",
            start = { drivetrain.beginDrive() },
            tick = {
                if (drivetrain.atTarget()) NodeStatus.SUCCESS else NodeStatus.RUNNING
            },
            end = { drivetrain.stop() }
        )
    }
}

// In the OpMode loop:
tree.tick()
```

A node's `onStart()` runs once per activation, `onTick()` every loop while active, and `onEnd()` when it finishes or is invalidated.

## Debugging a tree

- `tree.toTreeString()` prints the tree with each node's name, type, and current status — one indented line per node — for telemetry or logcat while debugging.
- `children()` returns a node's direct children (empty for leaves); `forEachNode(action)` walks the node and then, depth-first, every descendant.
- `node.status` is the last tick's result, or `null` if the node was never ticked (shown as `NONE` in the tree string).

## `onCallbackTriggered`: the interceptor

`onCallbackTriggered(name, key, callback) { ... }` registers a blackboard callback at build time and adds the block's sequence as a child. The callback fires on `Blackboard.set()` even while an earlier branch is `RUNNING` and this branch is not being ticked — for example, `drive.stop()` when `target_stolen` is set mid-drive. It stays registered for the lifetime of the blackboard, so build a tree once per blackboard, or call `Blackboard.clearAll()` / `deregisterCallback()` before rebuilding on the same blackboard, or callbacks will accumulate on rebuilds.

## Pitfalls

- **Do not return `SUCCESS` merely because work started.** A node that starts a mechanism and returns `SUCCESS` in the same tick tells its parent the goal is met. Return `RUNNING` until the goal is actually reached.
- **Put cleanup in `onEnd`, not after the success path.** A branch that loses priority is invalidated, and invalidation calls `onEnd()` — that is the only cleanup guaranteed to run. A node whose `end` callback stops a motor is safe; a node that stops the motor only when it returns `SUCCESS` is not.
- **Do not tick a tree in two places.** If the manager owns it, `tickAll()` ticks it; ticking it again in the OpMode loop advances it twice per loop.
