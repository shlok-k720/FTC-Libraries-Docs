---
layout: page
library: behavior-architectures
topic: architecture-manager
permalink: /docs/behavior-architectures/architecture-manager/
title: ArchitectureManager
description: Give one manager ownership of trees, machines, and the scheduler.
---

`ArchitectureManager` supplies a shared blackboard and a scheduler. Build routines once, call `startAll()` at the start of the run, and call `tickAll()` in the loop. State machines need to be started; managed trees begin on their first tick.

Do not separately update a tree or scheduler that the manager already ticks. On reset, rebuild code that still holds references to the old blackboard rather than sharing state across unrelated runs.

## The intended entry point

One manager, one shared blackboard, one scheduler, one loop call:

```kotlin
val manager = ArchitectureManager()

val tree = manager.tree {
    action("score", tick = { NodeStatus.SUCCESS })
}

val machine = manager.stateMachine {
    case("intake") {
        onExecute { if (full) transitionTo("shoot") }
    }
}

manager.schedule(Commands.runOnce({ shooter.fire() }, "shooter"))

// in start(): manager.startAll()
// in the loop: manager.tickAll()
```

The constructor is `ArchitectureManager(clock = Clock.SYSTEM, isOpModeActive = { true })`. The clock drives scheduler timing and the trees' timeouts; `isOpModeActive` gates scheduling — a command scheduled while it reports `false` is rejected (`REJECTED_WHILE_DISABLED`) unless it runs when disabled.

## Building on the manager

| Method | What it does |
| --- | --- |
| `tree(...)` | Builds a tree from the Java builder, the Kotlin builder (Java-facing overload), or the Kotlin DSL, and manages it. The root is a `ReactiveSelectorNode` named `"Root"`. |
| `stateMachine(...)` | Builds a state machine from the Java builder, the Kotlin builder, or the Kotlin DSL, and manages it. The machine uses this manager's shared blackboard, even if the block sets its own — the manager's board is applied after the block runs. |
| `schedule(command): ScheduleResult` | Schedules a command on this manager's scheduler; it gets the shared board attached. |
| `commands { ... }` / `commands(block)` | Builds a command with `CommandsBuilder` (Kotlin DSL or Java-facing overload) and schedules it in one step; returns the built command. Scheduling happens immediately — if the manager was constructed with a custom `isOpModeActive` that is currently `false`, the scheduler rejects the command while disabled, so check `scheduler().isScheduled(cmd)` in that case, or build with `CommandsBuilder` directly and `schedule` it later. |
| `cancel(command)` / `cancelAllCommands()` | Cancels one / every command scheduled through this manager. |
| `blackboard()` / `scheduler()` | The shared blackboard; the scheduler this manager runs commands on. |
| `trees()` / `machines()` | The managed trees and machines, in creation order. |

`CommandsBuilder` step methods take the same arguments as the `Commands` factories of the same name (`runOnce`, `run`, `startEnd`, `runEnd`, `startRun`, `print`, `waitMs`, `waitUntil`, `command`), plus nested groups (`sequence`, `parallel`, `race`, `deadline`) whose blocks build their steps with another `CommandsBuilder`, and `priority(...)` / `interruptBehavior(...)` applied by `build()`. With no steps `build()` returns `Commands.none()`; one step is returned as-is if it is already a `Command`, otherwise wrapped in a one-command `SequentialCommandGroup`; several steps become a `SequentialCommandGroup`.

```kotlin
val auto = manager.commands {
    runOnce({ intake.start() }, "intake")
    waitMs(500)
    runOnce({ shooter.fire() }, "shooter")
}
```

## The loop: `startAll()` and `tickAll()`

- `startAll()` — call once, in the OpMode's `start()`. State machines do not start themselves; trees start on their first tick. Calling `startAll()` again restarts every machine from its first case, including finished ones.
- `tickAll()` — call once per loop. It ticks every tree, updates every machine, then executes the scheduler, in that order.
- `tickTrees()`, `updateMachines()`, `executeScheduler()` — the three halves separately, if you need to interleave something between them.

## Resetting

| Method | What it does |
| --- | --- |
| `invalidateAll()` | Aborts every managed tree and machine and cancels every scheduled command. |
| `resetAll()` | Returns every managed tree and machine to its never-started state, and cancels every command (`scheduler.reset()`, which also clears the scheduler's triggers). |
| `resetAndInitialize()` | Aborts everything managed here, clears the trees and machines, and starts fresh with a new blackboard and scheduler. Trees, machines, and commands created before this call reference the previous blackboard and should not be ticked afterward. |

`resetAndInitialize()` drops triggers and scheduler event listeners registered on the old scheduler — re-register them afterward. On reset, rebuild code that still holds references to the old blackboard rather than sharing state across unrelated runs.

## Telemetry logging

`manager.telemetryLogger(telemetry)` attaches a `LogSystem` that writes every tree, machine, and command event to OpMode telemetry. Keep the returned instance and call `Logger.removeLogger(it)` to detach it — calling `telemetryLogger` twice attaches two loggers and doubles the output.

## `ArchitectureDaemon`: daemon-driven ticking

By default nothing changes: OpModes tick their manager themselves (`manager.tickAll()` in the loop, or via `ArchitecturalOpMode`). If you instead drive FTCUtils daemons each loop — executing every daemon registered with `DaemonManager`, alongside e.g. `ClockManager` — register your manager once and the daemon ticks it for you:

```java
ArchitectureDaemon.register(manager);
// each loop, with the other daemons:
DaemonManager.unmodifiable().forEach(d -> d.daemon.execute());
```

Registering a second manager replaces the first. `unregister()` stops the daemon from ticking anything (it becomes a no-op). The daemon method is named `"architecture-tick"`; `manager` is `volatile` because registration may run on the OpMode thread while the daemon reads it on the daemon loop. Unregistered, the daemon is a no-op and OpModes keep ticking manually as before.

## Pitfalls

- **Do not separately update a tree or scheduler that the manager already ticks.** A tree ticked both by `tickAll()` and by the OpMode advances twice per loop; a scheduler executed twice runs every command twice.
- **State machines need `startAll()`.** A machine that was never started reports `isFinished() == true` and `update()` does nothing — the symptom is a machine that "finishes immediately".
- **Do not reuse routines across a `resetAndInitialize()`.** The old blackboard is gone; trees, machines, and commands built before the call still reference it.
