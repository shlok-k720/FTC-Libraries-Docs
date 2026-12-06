---
layout: page
library: behavior-architectures
topic: requirements
permalink: /docs/behavior-architectures/requirements/
title: Requirements and conflicts
description: Make competing commands agree on which mechanism they own.
---

In `cmdlib`, a requirement is a token: often the mechanism object or a shared key. Reuse the exact token across every command that needs the mechanism. Reserving two different tokens for the same mechanism allows both commands to run.

The scheduler compares priority first. Higher priority can interrupt lower priority; equal priority uses the running command's interruption policy. A command configured to queue when blocked can be retried. Test which action wins and what the losing action does on interruption.

## Tokens

Requirements are untyped Ivy-style tokens: any object, usually a string naming the mechanism, or the mechanism itself. No two running commands may hold the same token. Declare them in the constructor with `addRequirements(...)`, or pass them to a `Commands` factory, which declares them as the returned command's requirements:

```kotlin
class DriveToTarget(private val drivetrain: Drivetrain) : Command() {
    init { addRequirements("drivetrain") }
    // ...
}

// Or from a factory:
val spinUp = Commands.run({ shooter.spin() }, "shooter")
```

The token is compared by equality, so the *exact* token must be reused across every command that needs the mechanism. Two different tokens for the same mechanism — `"shooter"` in one command and the shooter object in another — do not conflict, and both commands will run at once. Pick one token per mechanism and use it everywhere. `scheduler.requiring(token)` returns the running command that currently holds a token, or `null`.

## Priority first, then interruption behavior

When a command is scheduled and a running command holds one of its tokens, the scheduler decides in this order:

1. **Priority.** Every holder with a higher `priority` than the newcomer blocks it (`BLOCKED_BY_HIGHER_PRIORITY` — parked or rejected, see below).
2. **Interruption behavior.** At equal priority, the *running* command's `InterruptionBehavior` decides — this is a property of the victim, following WPILib v2. `CANCEL_SELF` (the default) ends the running command and schedules the newcomer; `CANCEL_INCOMING` rejects the newcomer and the running command keeps going (`REJECTED_BY_RUNNING_COMMAND`).
3. **Otherwise the newcomer wins.** Every holder is lower priority, or equal priority and willing to be interrupted, so they are all ended (`end(INTERRUPTED)`) and the newcomer is scheduled.

Priority defaults to 0. Set it on a `Command` (`command.priority = ...`), on a `CommandsBuilder` (`.priority(...)`, applied by `build()`), or let a group take the maximum priority of its children. A group's `interruptionBehavior` is `CANCEL_SELF` if any child is `CANCEL_SELF`, otherwise `CANCEL_INCOMING`.

## `BlockedBehavior`: what happens to the loser

`BlockedBehavior` is a property of the *incoming* command — what happens to it when it cannot be scheduled right now:

| Value | Behavior |
| --- | --- |
| `CANCEL` (default) | The incoming command is dropped. |
| `QUEUE` | The incoming command is parked in the scheduler's queue (`ScheduleResult.QUEUED`) and retried every tick until its requirements are free. Priority is re-checked on every retry. |

Set it on a `Command` (`command.blockedBehavior = BlockedBehavior.QUEUE`). A queued command that is cancelled is dropped without `end()` ever running, because it never started.

## `runsWhenDisabled`

A command's `runsWhenDisabled` (default `false`) says whether it may run while the OpMode is inactive. A command scheduled while the OpMode is inactive and not marked to run when disabled is rejected (`REJECTED_WHILE_DISABLED`); on a later `execute()` tick with the OpMode inactive, running commands that may not run while disabled are cancelled. Override it with `Command.ignoringDisable(true)`.

## Groups aggregate requirements

A group's requirements are the union of its children's requirements, so a group conflicts with anything holding any child's token. Its priority is the maximum of its children's, and its `runsWhenDisabled` is `true` only if every child runs when disabled. Build groups with the `Commands` factories or `CommandsBuilder`, and remember the one-command-one-composition rule: a command already inside a group cannot be scheduled on its own.

## Pitfalls

- **Two tokens for one mechanism is a silent bug.** The scheduler cannot know `"shooter"` and the shooter object are the same hardware. Use one token per mechanism, everywhere.
- **Interruption behavior belongs to the victim, not the challenger.** Setting `CANCEL_INCOMING` on the incoming command does nothing; it is the running command's setting that decides an equal-priority conflict.
- **A queued command can wait forever.** `QUEUE` retries each tick, but if the holder never finishes, the queued command never runs. Test what happens when the blocking command is long-lived.
