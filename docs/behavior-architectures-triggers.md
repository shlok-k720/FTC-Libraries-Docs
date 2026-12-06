---
layout: page
library: behavior-architectures
topic: triggers
permalink: /docs/behavior-architectures/triggers/
title: Triggers and debounce
description: Choose edge or held behavior for a condition polled by the scheduler.
---

Use `onTrue` for a false-to-true transition, `onFalse` for release, and `whileTrue` when command lifetime should follow the condition. Conditions can be combined with `and`, `or`, and `negate`, or debounced with a duration in milliseconds.

Test four stages with a controllable boolean: initially false, pressed, held, and released. The scheduler must be running for a trigger to see those changes. Keep the condition itself cheap and free of side effects.

## What a `Trigger` is

A `Trigger` wraps a `BooleanSupplier` condition with edge-tracked bindings (WPILib v2's `Trigger`). The scheduler polls every registered trigger once per tick; a binding fires when its edge happens. Bindings are created per-OpMode and die with it — the OpMode's `stop()` cancels everything.

```kotlin
Trigger(BooleanSupplier { gamepad1.a }, scheduler)
    .onTrue(Commands.runOnce({ intake.toggle() }, "intake"))
```

The constructor is `Trigger(condition, scheduler = IScheduler.instance, clock = Clock.SYSTEM)`. The default scheduler is the global `IScheduler.instance`, so a trigger built without a scheduler schedules onto the default — which nothing ticks unless the OpMode calls `IScheduler.instance.execute()` itself. When you use `ArchitectureManager`, pass `manager.scheduler()` so the manager's tick drives the trigger. Gamepad bindings belong in the `ftc` module over FTC `Gamepad`; this core class only knows `BooleanSupplier`s.

## Bindings

Each binding method returns the trigger, so calls chain. Adding a binding registers the trigger with its scheduler (`addTrigger`), so it is polled every tick from then on.

| Binding | Fires when |
| --- | --- |
| `onTrue(command)` | The condition goes false → true. Schedules the command. |
| `onFalse(command)` | The condition goes true → false. Schedules the command. |
| `whileTrue(command)` | The condition goes false → true (schedules); goes true → false (cancels). If the command ends on its own while the condition is still true, it restarts — WPILib v2 semantics. |
| `whileFalse(command)` | The mirror of `whileTrue`: schedules while the condition is false, cancels when it goes true. |
| `toggleOnTrue(command)` | On a rising edge: schedules the command if it is stopped, cancels it if it is running. |
| `toggleOnFalse(command)` | Same, on a falling edge. |
| `onChange(command)` | On any edge, rising or falling. |
| `ifTrue(command)` | Same as `onTrue`. |

## Combining and debouncing

- `and(other)`, `or(other)`, `negate()` return a **new** `Trigger` whose condition is the combination. Bindings go on the combined trigger; the original triggers are unchanged.
- `debounce(millis, type)` returns a new trigger whose output only changes after the input has been stable for `millis` milliseconds. `DebounceType.RISING` only delays false → true, `FALLING` only delays true → false, `BOTH` delays both. Plain milliseconds, not `java.time.Duration`: `Duration` is API 26+ on Android and this library targets minSdk 24. The debounce clock is a nanosecond `Clock` (default `Clock.SYSTEM`), so tests can drive it with a fake clock.

```kotlin
val debounced = Trigger({ gamepad1.a }, manager.scheduler())
    .debounce(50, DebounceType.BOTH)
debounced.onTrue(Commands.runOnce({ shooter.fire() }, "shooter"))
```

## How polling works

The scheduler calls `poll()` once per tick. It reads the condition, compares it with the previous tick's value, and fires the rising bindings (false → true) or the falling bindings (true → false). A condition that flips twice between ticks is seen only in its final state — the trigger cannot fire on an edge it never observed. That is why the scheduler must be running for a trigger to see changes, and why the condition itself must be cheap and free of side effects: it runs once per tick, every tick, for as long as the trigger is registered.

## Pitfalls

- **A trigger on the default scheduler with no one ticking it never fires.** `Trigger(...)` with no scheduler argument binds to `IScheduler.instance`. If the OpMode never calls `IScheduler.instance.execute()`, the bindings sit idle. Pass the manager's scheduler, or tick the default scheduler yourself.
- **`whileTrue` restarts a command that ends early.** If the bound command finishes on its own while the condition is still true, the trigger schedules it again. If that is not what you want, use `onTrue` with a command that ends itself.
- **`resetAndInitialize()` drops triggers.** The manager rebuilds its scheduler, and triggers registered on the old one are gone — re-register them afterward. (`Scheduler.reset()` clears its triggers too.)
