---
layout: page
library: behavior-architectures
topic: shared-state
permalink: /docs/behavior-architectures/shared-state/
title: Shared state and telemetry
description: Pass information between routines without sharing control of a mechanism.
---

Managed commands, machines, and trees use a shared FTCUtils blackboard. Agree on key and value types, choose a writer for each key, and use typed reads with a known default for initialization.

Use manager telemetry to inspect lifecycle events. If callbacks stop after resetting a value, check whether the reset also removed the registrations. See [FTCUtils Blackboard]({{ '/docs/ftcutils/blackboard/' | relative_url }}) for the difference between clearing a value and removing a key's subscriptions.

## The shared `Blackboard`

All three models share one `Blackboard` (from FTCUtils, `com.rmsftc.utils.blackboard`). It is typed shared state with string or enum keys, plus change callbacks. The `ArchitectureManager` owns one board: trees and machines built through it use it, and commands scheduled through it get it attached by the scheduler. That is how a tree can set a value a case reads, and a command can react to it.

```kotlin
blackboard.set("target", "backdrop")
val target = blackboard.get("target", String::class.java)

blackboard.registerCallback("emergency_stop") { _, value ->
    if (value == true) drivetrain.stop()
}
```

## Reads, writes, and their side effects

Two behaviors catch people out (documented in the upstream `behaviorTrees` README):

- **`getOrDefault()` writes the default.** When the key is missing or holds a value of the wrong type, the default is stored into the board and its callbacks fire before it is returned. For a read with no side effects, use `getIfPresent(key, type)`, which returns `null` instead.
- **`remove()` / `clearAll()` also delete callbacks.** Use `removeValue(key)` to clear only the value (callbacks stay) or `removeCallbacks(key)` to drop only the callbacks (the value stays).

Other useful operations: `has(key)` tests for a key, and `putIfAbsent(key, value)` stores a value only when the key is missing. If callbacks stop after resetting a value, check whether the reset also removed the registrations — that is the usual cause.

## Who owns what

- **Agree on key and value types up front.** One value type per key; a key that sometimes holds a `String` and sometimes a `Double` will trip `getOrDefault()`'s wrong-type branch and overwrite the value.
- **Choose one writer for each key.** The board carries data, not ownership of hardware. Two routines writing the same key race each other; two routines driving the same mechanism fight each other — the board does not arbitrate that. Mechanism contention belongs to command requirements.
- **A converted routine keeps its own board.** A command-as-case or command-as-node is ticked inline by the machine or tree, not by a scheduler, so the scheduler never attaches the shared board to it. Only a command scheduled through a scheduler shares the manager's board. See [ArchitectureConverter]({{ '/docs/behavior-architectures/architecture-converter/' | relative_url }}).
- **After `resetAndInitialize()`, the board is new.** Routines built before the call still reference the old board; rebuild them rather than sharing state across unrelated runs.

## Telemetry: watching lifecycle events

`manager.telemetryLogger(telemetry)` attaches a `LogSystem` that writes every tree, machine, and command event to OpMode telemetry — node starts, ticks, and finishes; machine state entries and exits; command scheduling, finishing, and cancellation. Keep the returned instance and call `Logger.removeLogger(it)` to detach it; calling `telemetryLogger` twice attaches two loggers and doubles the output. In `ArchitecturalOpMode`, telemetry is updated automatically after each `onLoop()`.

For a live view of a single tree, `tree.toTreeString()` prints each node's name, type, and current status — handy for telemetry or logcat while debugging. For scheduler events without telemetry, register a `SchedulerEventListener` (`onScheduled`, `onFinished`, `onInterrupted`, `onCancelled`).
