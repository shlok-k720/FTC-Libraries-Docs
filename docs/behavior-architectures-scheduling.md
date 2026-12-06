---
layout: page
library: behavior-architectures
topic: scheduling
permalink: /docs/behavior-architectures/scheduling/
title: Scheduling and cancellation
description: Drive the scheduler explicitly and inspect the result of a scheduling request.
---

Scheduling a command is not the same as executing it. If you own the standalone `cmdlib` loop, call `execute()` once per loop and `cancelAll()` when shutting it down. Nothing ticks `IScheduler.instance` automatically.

If you use `ArchitectureManager`, let it run its own scheduler instead of also ticking it yourself. Record `ScheduleResult` when an action fails to start; a competing requirement may reject it or leave it queued.

## `IScheduler`

`IScheduler` is the interface OpMode code drives. (Package `com.rmsftc.cmdlib.scheduler` in `v0.2.4`, `com.rmsftc.cmd1.scheduler` on `main`.)

| Method | What it does |
| --- | --- |
| `schedule(command): ScheduleResult` | Schedules the command, resolving requirement conflicts. Never silent: the result says what happened. |
| `execute()` | Runs one tick: trigger polling, scheduled commands, queue promotion. |
| `cancel(command)` | Cancels the command if it is running (its `end(INTERRUPTED)` runs). A merely queued command is dropped without `end()` ever running. |
| `cancelAll()` | Cancels every running command and drops the queue. |
| `isScheduled(command)` | Whether the command is currently running or queued. |
| `requiring(token)` | The running command that currently holds the token, or `null`. |
| `addTrigger(trigger)` | Registers a trigger for polling on every tick. |
| `addEventListener(listener)` | Registers a lifecycle-event listener. |
| `reset()` | Cancels everything (same as `cancelAll()`; `Scheduler` also clears its triggers). |

`IScheduler.instance` is the global default scheduler, shared by OpMode code. **Nothing in this library ticks it.** `Trigger`, `ProxyCommand`, `ScheduleCommand`, and `ICommand.schedule()` / `cancel()` / `isScheduled()` all route to `instance`, so a command scheduled that way never executes unless the OpMode itself calls `IScheduler.instance.execute()` once per loop. Prefer an `ArchitectureManager`'s scheduler (ticked by `tickAll()`) or an explicit `Scheduler` you execute yourself. For tests, create a `new Scheduler()` so they do not share state with the OpMode.

## What `execute()` does, in order

1. If the OpMode is not active, cancels every running command that may not run while disabled (`runsWhenDisabled == false`); the rest keep running below.
2. Polls every registered trigger once (`Trigger.poll()`), so edge bindings fire.
3. Runs a snapshot of the running commands — one `execute()` tick each — and finishes any that report not-running. A snapshot, because commands may schedule or cancel others mid-tick.
4. Promotes queued commands: retries each parked command against the now-free requirements (priority is re-checked on every retry).

## `ScheduleResult`: the typed outcome

Scheduling returns a result instead of failing silently:

| Result | Meaning |
| --- | --- |
| `SCHEDULED` | The command was accepted and is now running (or will run next tick). |
| `ALREADY_RUNNING` | The same command instance is already scheduled or queued. |
| `BLOCKED_BY_HIGHER_PRIORITY` | A higher-priority command holds a token this command needs. |
| `REJECTED_BY_RUNNING_COMMAND` | A running command at the same priority refused to be interrupted (`InterruptionBehavior.CANCEL_INCOMING`). |
| `REJECTED_WHILE_DISABLED` | The OpMode is not active and the command does not run when disabled. |
| `QUEUED` | The command was parked in the scheduler's queue (its `BlockedBehavior` is `QUEUE`) and will be retried. |

How a conflict is decided: if no running command holds a needed token, the newcomer starts. If any holder has higher priority, the newcomer is parked or rejected (see `BlockedBehavior`). If any holder at the same priority refuses interruption (`CANCEL_INCOMING`), same. Otherwise every holder is lower priority, or equal priority and willing to be interrupted — they are all ended and the newcomer is scheduled. See [Requirements and conflicts]({{ '/docs/behavior-architectures/requirements/' | relative_url }}).

## `Scheduler` vs `QueueScheduler`

- **`Scheduler`** is the full scheduler: requirement conflicts, priorities, interruption behavior, the queue for blocked commands, triggers, and event listeners. `ArchitectureManager` owns one. Its constructor takes a nanosecond `Clock` (default `Clock.SYSTEM`), an `isOpModeActive` supplier (default always `true`), and a `Blackboard` (default a fresh one) — the board is attached to every command it runs.
- **`QueueScheduler`** is the simplest scheduler: a FIFO queue that runs one command at a time, in order, until it finishes. No requirement conflicts are possible (only the head command runs) and there are no default commands or triggers. Its `schedule()` always returns `QUEUED`. Useful for strictly sequential autonomous routines; use `Scheduler` for parallel work.

## Lifecycle events

Register a `SchedulerEventListener` with `addEventListener` to observe the scheduler: `onScheduled(command)` when a command is accepted and started, `onFinished(command)` when it finishes on its own, `onInterrupted(command)` when it is ended because another command took its requirements, and `onCancelled(command)` when it is explicitly cancelled through `Scheduler.cancel`. All methods are no-ops by default. Note that `ArchitectureManager.resetAndInitialize()` drops the scheduler — and its event listeners — along with it; re-register them afterward.

## Pitfalls

- **Scheduling through `IScheduler.instance` without ticking it is the most common silent failure.** The command is accepted (`SCHEDULED`) and then never runs. If you use `ArchitectureManager`, schedule through `manager.schedule(...)` instead.
- **Do not tick two schedulers over the same commands.** If the manager owns the scheduler, let `tickAll()` drive it; calling `execute()` yourself as well runs every command twice per loop.
- **A queued command that is cancelled never runs `end()`.** It never started, so there is nothing to clean up — but do not count on its `start()` having run either.
