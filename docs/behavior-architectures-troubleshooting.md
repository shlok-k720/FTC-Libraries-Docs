---
layout: page
library: behavior-architectures
topic: troubleshooting
permalink: /docs/behavior-architectures/troubleshooting/
title: Troubleshooting
description: Fix a command that never starts, a stuck state machine, or a tree that never finishes.
---

Find your problem below. Each one lists the most likely cause first.

## My command never runs

Nothing runs commands for you. Check these, in order:

1. Is something calling the scheduler once per loop? Either the scheduler's `execute()` in your loop (`Scheduler.getInstance().execute()` in Java, `Scheduler.instance.execute()` in Kotlin), or an `ArchitecturalOpMode`, which ticks for you. Scheduling a command is not enough by itself.
2. Did you schedule it on the same scheduler that is running? If you use `ArchitecturalOpMode`, schedule with its `schedule(...)` delegate in `build()`. That is the same shared scheduler as `Scheduler.getInstance()` (Java) / `Scheduler.instance` (Kotlin), so either spelling schedules on the running scheduler — what matters is that only the OpMode ticks it.
3. Is another command already using the same mechanism name? Two commands with the same name, like `"shooter"`, cannot run at the same time. The new one stops the old one, or is refused. Use one name per mechanism, spelled the same way everywhere.

## My motor keeps running after the command ends

Cleanup belongs in `end(...)`, or in the second part of `Commands.startEnd(...)`. That code runs when the command finishes and when it is stopped early. If you only stop the motor on the success path, the motor keeps running when another command takes over.

Also check where you started the motor. If you started it before scheduling the command, and the command was stopped before it began, `end()` never runs and nothing stops the motor. Start work in `start()` instead.

## I get an error about a command already being composed

The full error says the command "cannot be scheduled directly: it was already composed." It means this exact command is already inside a group. A command can only be in one group, and once it is in a group you schedule the group, not the command by itself.

If you need the same action in two places, make the command twice. Do not reuse one command object in two groups.

## My state machine does nothing, or finishes right away

You probably forgot to start it. Call `machine.start()` once when your OpMode starts, or use `ArchitecturalOpMode`, which starts them for you. A machine that was never started reports that it is finished, which makes it look like it ran and completed instantly.

Then check that you call `machine.update()` once per loop — or, with `ArchitecturalOpMode`, that you are not also updating it yourself.

## My state machine is stuck on one step

The current step cannot finish. The usual causes:

- A `RunCase` or `StartEndCase` step. These never move on by themselves.
- A step you wrote with `CaseBuilder` that never calls `transitionToNext()`.
- A `WaitUntilCase` whose condition never becomes true. Print the condition while you test to see what it actually returns.

Print `machine.getCurrentState()` to see which step it is stuck on.

## I get an error when jumping to a step

If the error says there is no case with that state, the name you jumped to does not match any step in the machine. Check the spelling. `"INTAKE"` and an enum value named `INTAKE` count as the same name, so do not use both for two different steps.

If the error says the machine is not running, you asked for a jump before `start()`, or after the machine finished or was stopped.

## My behavior tree never finishes

Print the tree and look for the node that keeps answering `RUNNING`:

{% capture java_code %}
tree.toTreeString();
{% endcapture %}
{% capture kotlin_code %}
tree.toTreeString()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

That node is waiting for something that never happens. Check its condition. If the goal might not be reachable, give it a time limit or a way to fail.

If a more important branch should take over but does not, check which node you used. A `selector` re-checks from the top every loop, so an important branch can take over. A `fallback` does not: once a branch is running, it keeps running.

## Something runs twice every loop

It is being run in two places. Common pairs:

- Your own `tickAll()`, `machine.update()`, `tree.tick()`, or scheduler `execute()` call on top of `ArchitecturalOpMode`, which already ticks everything once per loop. A second tick of the shared runtimes now throws `IllegalStateException` — that error means exactly this double-tick; remove your call.

Pick one place and remove the other.

## My button trigger never fires

The trigger must watch the scheduler that is actually running. If you use `ArchitecturalOpMode`, pass `scheduler()` when you make the trigger; the OpMode ticks it for you. See [Buttons and triggers]({{ '/docs/behavior-architectures/triggers/' | relative_url }}).

## An import is red and will not resolve

Check which version you installed. These pages describe version `v1.3.0`. See [Installation]({{ '/docs/behavior-architectures/installation/' | relative_url }}).

If an import mentions `util`, that part of the library was removed in v0.2.1. Shared values and logging now live in FTCUtils, under `com.rmsftc.utils`. Some older README files still say `util`; they are out of date.

If an import starts with `I` — `ICommand`, `IScheduler`, `IActorSystem`, `IMailbox`, `IDataflowRuntime`, `IGoapAgent`, `IPlanner` — those names are gone in `v1.3.0`. Drop the `I` for the interface (`Command`, `Scheduler`, ...); the class you construct or extend gained a suffix (`SchedulerImpl`, `CommandBase`, `GoapAgentImpl`, ...). The full table is in the [Changelog]({{ '/docs/behavior-architectures/changelog/' | relative_url }}). `ArchitectureManager` is deprecated: call the delegate methods on `ArchitecturalOpMode` instead (see [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }})).

## My blackboard value is gone in the next OpMode

That is on purpose in `v1.3.0`: the blackboard is cleared on every reset (`invalidateAll()` / `resetAll()` / `resetAndInitialize()`), and `ArchitecturalOpMode` resets before `onInit()` on every run. Copy anything you need later out to your own field or storage before the OpMode stops.

Next, see what changed in each version: [Changelog]({{ '/docs/behavior-architectures/changelog/' | relative_url }}).
