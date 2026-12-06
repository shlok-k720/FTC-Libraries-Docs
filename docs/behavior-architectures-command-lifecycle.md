---
layout: page
library: behavior-architectures
topic: command-lifecycle
permalink: /docs/behavior-architectures/command-lifecycle/
title: Command lifecycle
description: Separate one-time work, repeated work, status, and cleanup in cmdlib.
---

In `v0.2.4` `cmdlib`, `start()` runs on the first scheduled tick, `loop()` handles repeated work, and `status()` tells the scheduler whether the command is still running. `end(EndCondition)` receives a natural finish or interruption. A command cancelled before its first tick has not started, so its `end()` does not run.

Use the `Commands` factories for small actions and waits. For your own command, put work requiring cleanup in `start()` or `loop()`, not before scheduling it. Unit-test interruption as well as normal completion.

## The `Command` lifecycle

`Command` is the base class to subclass for a mechanism action. It has the same started-flag lifecycle as `BehaviorNode`:

- `start()` — runs once, on the first `execute()` tick.
- `loop()` — runs on every tick while the command is active.
- `status()` — reports whether the command is still running, as a `Status` (`Status.RUNNING`, `Status.FINISHED`, or `Status.of(running)`).
- `end(EndCondition)` — runs once when the command finishes (`NATURALLY`, its status reported not-running) or is aborted (`INTERRUPTED`: cancelled, lost a requirement conflict, or its parent group/command was interrupted).

One `execute()` call is one tick: the scheduler calls it once per loop, and it runs `start()` (first tick only), then `loop()`, then `status()` — and `end(NATURALLY)` if the status says finished. `invalidate()` aborts the command: it ends it with `INTERRUPTED` if it started, and does nothing if it never started. That is why a command cancelled before its first tick never runs `end()` — and why the scheduler dropping a merely queued command never calls `end()` either.

```kotlin
// Subclass Command. Requirements are untyped tokens (Ivy-style): any object,
// usually a string naming the mechanism, or the mechanism itself.
// No two running commands may hold the same token.
class DriveToTarget(private val drivetrain: Drivetrain) : Command() {
    init { addRequirements("drivetrain") }

    override fun start() { drivetrain.beginDrive() }
    override fun loop() { drivetrain.update() }
    override fun status() = Status.of(!drivetrain.atTarget())
    override fun end(condition: EndCondition) { drivetrain.stop() }
}
```

Declare requirements in the constructor with `addRequirements(vararg tokens)`. The scheduler attaches the shared blackboard when the command is scheduled (see `blackboard()`), so scheduled commands share data the way tree nodes do; unscheduled commands keep their own private board. Composites pass the board down to their children.

## The `ICommand` interface

`ICommand` is what the scheduler and groups drive: `execute(): Status`, `invalidate()`, and the properties `requirements`, `priority` (default 0), `interruptionBehavior` (default `CANCEL_SELF`), `blockedBehavior` (default `CANCEL`), `runsWhenDisabled` (default `false`), and `name` (default the class name). It also carries convenience methods that route to the default scheduler: `schedule()`, `cancel()`, and `isScheduled()`. Most commands extend `Command`; the interface exists so groups and the scheduler can also drive lightweight implementations directly.

## `Commands` factories

The usual way to make commands — subclass `Command` only when a factory cannot express what you need. Every factory that takes tokens declares them as the returned command's requirements, so the scheduler enforces them. (Package `com.rmsftc.cmdlib.cmd` in `v0.2.4`, `com.rmsftc.cmd1.cmd` on `main`.)

| Factory | What it builds |
| --- | --- |
| `none()` | Finishes immediately and does nothing. |
| `idle(vararg tokens)` | Does nothing and never finishes, holding the tokens. |
| `runOnce(action, vararg tokens)` | Runs the action once, then finishes (`InstantCommand`). |
| `run(action, vararg tokens)` | Runs the action on every tick, forever (`RunCommand`). |
| `startEnd(start, end, vararg tokens)` | Runs `start` once on start and `end` once on end, never finishing alone. |
| `runEnd(run, end, vararg tokens)` | Runs `run` on every tick and `end` once on end, never finishing alone. |
| `startRun(start, run, vararg tokens)` | Runs `start` once on start, then `run` on every tick, never finishing alone. |
| `print(message)` | Prints once, then finishes. |
| `waitMs(millis)` | Finishes after `millis` milliseconds. |
| `waitUntil(condition)` | Finishes as soon as the condition becomes true. |
| `either(onTrue, onFalse, selector)` | Runs one of two commands, chosen once at start. |
| `select(commands, selector)` | Runs the command mapped to the key the selector returns, chosen once at start. |
| `branch(branches)` | Runs the first branch whose condition is true, checked in map order once at start. |
| `match(commands, selector)` | Runs the command mapped to the enum value the selector returns, chosen once at start. |
| `defer(supplier, vararg tokens)` | Builds the command lazily at start time. Requirements must be declared up front; the built command is rejected if it needs more. |
| `deferredProxy(supplier, vararg tokens)` | Like `defer`, but the built command is scheduled through the scheduler. |
| `sequence(vararg commands)` | Runs the commands in order, one at a time. |
| `repeatingSequence(vararg commands)` | Runs the commands in order, then starts over, until interrupted. |
| `parallel(vararg commands)` | Runs the commands at the same time; finishes when all finish. |
| `race(vararg commands)` | Runs the commands at the same time; finishes when the first finishes. |
| `deadline(deadline, vararg others)` | Runs `deadline` alongside the others; finishes when `deadline` finishes. |

```kotlin
val score = Commands.sequence(
    Commands.runOnce({ intake.close() }, "intake"),
    Commands.waitUntil { shooter.atSpeed() },
    Commands.runOnce({ shooter.fire() }, "shooter")
)
IScheduler.instance.schedule(score)
```

## Decorators on `Command`

Each method returns a new command; the original is consumed. `andThen(...)` / `beforeStarting(...)` sequence, `alongWith(...)` / `raceWith(...)` / `deadlineWith(...)` / `withDeadline(...)` run in parallel, `withTimeout(millis)` and `until(condition)` cut a command short, `onlyWhile(condition)` runs it only while the condition holds, `onlyIf(condition)` / `unless(condition)` gate it at start, `repeatedly()` restarts it every time it finishes until interrupted, `asProxy()` schedules it through the scheduler instead of running it inline, `finallyDo(...)` / `handleInterrupt(...)` run a handler on end, `withInterruptBehavior(...)` overrides its interruption behavior, `ignoringDisable(...)` lets it run while the OpMode is inactive, and `withName(...)` renames it. See [Tree decorators]({{ '/docs/behavior-architectures/decorators/' | relative_url }}) for the decorator classes behind them.

## One command, one composition

A command instance can only belong to one composition (a group or a decorator). Groups mark their children composed when built, and scheduling a composed command directly throws `IllegalStateException` naming the site of the original composition — schedule the composition instead, and build a fresh command instance if you need the same work elsewhere. `ProxyCommand` / `ScheduleCommand` do not mark their inner command composed, because they schedule it directly.

## Pitfalls

- **Do not put work with cleanup in the constructor or before scheduling.** Only `start()` / `loop()` / `end()` are lifecycle-managed; work done before scheduling has no `end()` to clean it up.
- **A finished command is not automatically reusable.** `execute()` clears the started flag when the command finishes, so re-scheduling the same instance starts it fresh — but a command that was composed into a group cannot be scheduled on its own.
- **Test interruption, not just the happy path.** `end(INTERRUPTED)` is where motors get stopped; a command that only cleans up on a natural finish leaves hardware running when it loses a conflict.
