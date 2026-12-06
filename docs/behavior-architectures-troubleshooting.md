---
layout: page
library: behavior-architectures
topic: troubleshooting
permalink: /docs/behavior-architectures/troubleshooting/
title: Troubleshooting
description: Diagnose a command that never starts, a stalled machine, or a stuck tree.
---

| Symptom | What to inspect |
| --- | --- |
| Command never starts | Is `execute()` or `tickAll()` being called? Did the scheduling request report a conflict? |
| Machine stays in one case | Was it started? Does the transition condition ever become true? |
| Tree never finishes | Log each leaf's `NodeStatus` and check which child keeps returning `RUNNING`. |
| An action runs twice each loop | Pick one update owner: the base OpMode, the manager, or your manual loop. |
| `cmd1` and `cmdlib` imports disagree | Compare source and dependency versions. These guides describe `cmdlib` in `v0.2.4`. |

## Commands

- **Command never starts.** First check that something ticks the scheduler: `IScheduler.instance` is never ticked by the library, so a command scheduled on it (via `Trigger`, `ProxyCommand`, `ScheduleCommand`, or `ICommand.schedule()`) never executes unless the OpMode calls `IScheduler.instance.execute()` once per loop. If you use `ArchitectureManager`, schedule through `manager.schedule(...)` instead. Then check the `ScheduleResult`: `BLOCKED_BY_HIGHER_PRIORITY` and `REJECTED_BY_RUNNING_COMMAND` mean a requirement conflict — find the holder with `scheduler.requiring(token)` — and `REJECTED_WHILE_DISABLED` means the OpMode was inactive when it was scheduled.
- **Command scheduled but `start()` never ran.** It may be parked in the queue (`ScheduleResult.QUEUED` with `BlockedBehavior.QUEUE`). Queued commands are retried every tick, but if the holder never finishes, the queued command never runs.
- **`IllegalStateException: cannot be scheduled directly: it was already composed at ...`** A command instance can only belong to one composition. The command is already inside a group or decorator — schedule the composition instead, and build a fresh command instance if you need the same work elsewhere.
- **A command's `end()` never runs.** If the command was cancelled before its first tick — or dropped while queued — it never started, and `end()` is not called. That is by design; do not count on `end()` for work that must happen regardless.
- **A motor keeps running after the command ends.** `end(INTERRUPTED)` is where cleanup belongs. A command that only cleans up on a natural finish leaves hardware running when it loses a requirement conflict.

## State machines

- **Machine stays in one case.** Was it started? `start()` (or `manager.startAll()`) must run once — a never-started machine reports `isFinished() == true` and `update()` does nothing. Then check the transition: does the condition ever become true? `RunCase` and `StartEndCase` never advance on their own, and a `CaseBuilder` with no transition logic runs forever.
- **Machine "finishes immediately".** Same cause: it was never started. `isFinished()` is `true` for a machine that ran out of cases *and* for one that was never started.
- **Transition throws `IllegalArgumentException: no case with state`.** The target state has no case in this machine. Remember that `State.of("INTAKE")` and `State.of(IntakeStates.INTAKE)` are the same state — and that a single case converted through `ArchitectureConverter` lives in a one-case machine, so jumping anywhere else throws.
- **Transition throws `IllegalStateException: machine is not running`.** The transition was requested on a stopped or finished machine, or on a case that is not part of a machine yet.

## Behavior trees

- **Tree never finishes.** Log each leaf's `NodeStatus` (`tree.toTreeString()` prints name, type, and status for the whole tree) and check which child keeps returning `RUNNING`. Under every parallel policy, one running child holds the whole node at `RUNNING`.
- **A branch that should preempt does not.** Only a *reactive* selector re-evaluates from the first child every tick. A `FallbackNode` has memory — once a child is `RUNNING`, later ticks resume from it, so a higher-priority branch never preempts it.
- **A parallel node reports `SUCCESS` when children failed.** `JOIN` succeeds regardless of child results, and `FAILURE` succeeds on mixed results. Use `SUCCESS` if a failure must fail the node, `ANY_SUCCESS` if any single success is enough.
- **An action runs twice each loop.** Pick one update owner: the base OpMode, the manager, or your manual loop. A tree ticked both by `tickAll()` and by the OpMode advances twice per loop; a converted tree ticked both through its wrapper and through a manager does the same.
- **Callbacks fire twice (or keep firing after a rebuild).** `onCallbackTriggered` registers its callback for the lifetime of the blackboard. Rebuilding a tree on the same board without `clearAll()` / `deregisterCallback()` accumulates callbacks. `telemetryLogger` called twice has the same shape: two attached loggers double the output.

## Shared state

- **Callbacks stop after resetting a value.** `remove()` / `clearAll()` also delete callbacks. Use `removeValue(key)` to clear only the value (callbacks stay) or `removeCallbacks(key)` to drop only the callbacks.
- **A read returns a default you never set.** `getOrDefault()` writes the default into the board (and fires its callbacks) when the key is missing or holds a value of the wrong type. For a read with no side effects, use `getIfPresent(key, type)`.
- **Two routines disagree about a value.** Check that they share the same `Blackboard` instance. After `manager.resetAndInitialize()`, the board is new — routines built before the call still reference the old one. A command-as-case or command-as-node also keeps its own board, because the scheduler never attaches the shared one to it.

## Versions and imports

- **`cmd1` and `cmdlib` imports disagree.** Compare source and dependency versions. These guides describe `cmdlib` in `v0.2.4`; `main` renamed the module to `cmd1` (`com.rmsftc.cmd1`). A `v0.2.4` dependency cannot resolve `com.rmsftc.cmd1.*` imports, and vice versa. There is no released `cmd1` artifact yet — no tag after `v0.2.4`.
- **A `util` import does not resolve.** The `util` module was removed in v0.2.1. `Blackboard` and `Logger` / `LogSystem` live in FTCUtils (`com.rmsftc.utils.*`). Some module READMEs still say `util`; the code and `build.gradle.kts` files are the authority.
- **Triggers stop firing after a reset.** `resetAndInitialize()` drops the triggers registered on the old scheduler — re-register them afterward.
