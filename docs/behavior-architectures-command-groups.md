---
layout: page
library: behavior-architectures
topic: command-groups
permalink: /docs/behavior-architectures/command-groups/
title: Command groups
description: Choose how work runs together and what ends the group.
---

| Group | When it ends |
| --- | --- |
| Sequential | The last child finishes, after each child runs in order. |
| Parallel | Every child finishes. |
| Parallel race | Any child finishes; the others are interrupted. |
| Parallel deadline | The chosen deadline child finishes; remaining children are interrupted. |

```kotlin
import com.rmsftc.cmdlib.cmd.Commands

val routine = Commands.sequence(
    Commands.print("Before delay"),
    Commands.waitMs(250),
    Commands.print("After delay")
)
```

Schedule `routine` and keep ticking the [scheduler]({{ '/docs/behavior-architectures/scheduling/' | relative_url }}) during the delay.

Before adding children that run concurrently, check their requirements. A deadline is useful when a background action should last only as long as the primary task. Test that interrupted children clean up even when they would normally run longer.

## The four groups

Build groups with the `Commands` factories (`sequence`, `parallel`, `race`, `deadline`), with the fluent methods on `Command` (`andThen`, `alongWith`, `raceWith`, `deadlineWith`, `withDeadline`), or as nested steps in `CommandsBuilder` (`sequence { }`, `parallel { }`, `race { }`, `deadline(cmd) { }`). (Package `com.rmsftc.cmdlib.cmd.groups` in `v0.2.4`, `com.rmsftc.cmd1.cmd.groups` on `main`.)

| Group | Class | Ends when |
| --- | --- | --- |
| Sequential | `SequentialCommandGroup` | The last child finishes, after each child runs in order. A child that never finishes stalls the rest of the group. Requires at least one child. |
| Parallel | `ParallelCommandGroup` | Every child finishes. |
| Parallel race | `ParallelRaceGroup` | Any child finishes; the others are interrupted (`end(INTERRUPTED)`). |
| Parallel deadline | `ParallelDeadlineGroup` | The chosen deadline child finishes; the remaining children are interrupted. |

The common patterns:

```kotlin
// Run in order, then start over until interrupted.
val patrol = Commands.repeatingSequence(driveOut, driveBack)

// Run a mechanism while a timer runs; whichever ends first ends the group.
val timed = Commands.race(Commands.run({ intake.run() }, "intake"), Commands.waitMs(2000))

// Keep the intake running only as long as the drive takes.
val drive = Commands.deadline(Commands.waitMs(1500), Commands.run({ intake.run() }, "intake"))
```

A race with a `waitMs` child is how `Command.withTimeout(millis)` is implemented (a race against a timer), and `until(condition)` is a race against `waitUntil(condition)`.

## What a group inherits from its children

A group's requirements are the union of its children's requirements, so a group conflicts with anything holding any child's token. Its priority is the maximum of its children's priorities, its `interruptionBehavior` is `CANCEL_SELF` if any child is `CANCEL_SELF` (otherwise `CANCEL_INCOMING`), and its `runsWhenDisabled` is `true` only if every child runs when disabled. The scheduler attaches the shared blackboard to the group, and the group passes it down to its children, so every child shares the manager's board.

When a group is interrupted, only its currently running child is invalidated (`SequentialCommandGroup` invalidates the child at the current index); a finished child is never re-ended. When a group finishes naturally, its children have already finished one by one.

## One command, one composition

Groups mark their children composed when built. A command instance can only belong to one composition, so scheduling a child directly after putting it in a group throws `IllegalStateException` naming the site of the original composition — schedule the group instead, and build a fresh command instance if you need the same work elsewhere.

## Pitfalls

- **A sequential group stalls on a child that never finishes.** `Commands.run(...)` never finishes on its own; a sequence containing one will never reach the next step. Use a race or deadline to bound it, or `until(...)` / `withTimeout(...)`.
- **The scheduler does not arbitrate between children of one group.** A group's requirements are the union of its children's, so the group as a whole conflicts with outside commands — but inside the group, children run directly, with no conflict check between them. Two parallel children holding the same token will both run at once. Check requirements before adding children that run concurrently.
- **Interrupted children must clean up.** A race or deadline interrupts the losers; their `end(INTERRUPTED)` is where motors get stopped. Test that interrupted children clean up even when they would normally run longer.
