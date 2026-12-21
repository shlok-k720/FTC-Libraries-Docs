---
layout: page
library: behavior-architectures
topic: command-groups
permalink: /docs/behavior-architectures/command-groups/
title: Combine commands
description: Run commands one after another, at the same time, or stop them together.
---

One command does one small action. Most robot routines need several actions. You combine commands into a group, and the group is itself a command, so you schedule it the same way.

This page assumes you can already make and run a command. If not, start with [Commands]({{ '/docs/behavior-architectures/command-lifecycle/' | relative_url }}).

## One after another

Use `sequence` when each action must finish before the next one starts:

{% capture java_code %}
import com.rmsftc.cmd1.cmd.Commands;

Commands.sequence(
        Commands.runOnce(() -> intake.close(), "intake"),
        Commands.waitUntil(() -> shooter.atSpeed()),
        Commands.runOnce(() -> shooter.fire(), "shooter"))
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd1.cmd.Commands

Commands.sequence(
    Commands.runOnce({ intake.close() }, "intake"),
    Commands.waitUntil { shooter.atSpeed() },
    Commands.runOnce({ shooter.fire() }, "shooter")
)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This closes the intake, waits until the shooter is up to speed, then fires.

Careful: if one command in a sequence never finishes, the rest never run. `Commands.run(...)` never finishes by itself, so do not put it in a sequence unless something stops it.

## At the same time

Use `parallel` when actions should run together. The group finishes when every command in it finishes:

{% capture java_code %}
Commands.parallel(
        Commands.runOnce(() -> arm.raise(), "arm"),
        Commands.waitMs(500))
{% endcapture %}
{% capture kotlin_code %}
Commands.parallel(
    Commands.runOnce({ arm.raise() }, "arm"),
    Commands.waitMs(500L)
)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Do not put two commands that use the same mechanism in one group. Inside a group, the scheduler does not check them against each other, so both would run at once and fight.

## Stop everything when the first one finishes

Use `race` when whichever command finishes first should stop the others:

{% capture java_code %}
Commands.race(
        Commands.run(() -> intake.run(), "intake"),
        Commands.waitMs(2000))
{% endcapture %}
{% capture kotlin_code %}
Commands.race(
    Commands.run({ intake.run() }, "intake"),
    Commands.waitMs(2000L)
)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This runs the intake for at most two seconds. When the wait finishes, the intake command is stopped. Its cleanup code runs, so make sure that code stops the motor.

A race against a wait is also how you give any command a time limit. The short way to write it:

{% capture java_code %}
command.withTimeout(2000)
{% endcapture %}
{% capture kotlin_code %}
command.withTimeout(2000L)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The same idea with a condition instead of a time:

{% capture java_code %}
command.until(() -> intake.hasBall())
{% endcapture %}
{% capture kotlin_code %}
command.until { intake.hasBall() }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This stops the command as soon as the condition becomes true.

## Keep a background action running only as long as the main one

Use `deadline` when one command is the main job and the others should stop when it finishes:

{% capture java_code %}
Commands.deadline(
        Commands.waitMs(1500),
        Commands.run(() -> intake.run(), "intake"))
{% endcapture %}
{% capture kotlin_code %}
Commands.deadline(
    Commands.waitMs(1500L),
    Commands.run({ intake.run() }, "intake")
)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The first command is the deadline. Here the intake runs for 1.5 seconds, then both stop. In a real routine, the deadline is usually the main action, like driving to a spot, and the others run alongside it.

## Run the group

Schedule the group like any other command, and keep calling `execute()` once per loop (or let `ArchitecturalOpMode` do it):

{% capture java_code %}
import com.rmsftc.cmd1.scheduler.Scheduler;

Scheduler.getInstance().schedule(routine);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd1.scheduler.Scheduler

Scheduler.instance.schedule(routine)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Build a fresh group each time you need it. Once a command is inside a group, you cannot also schedule that same command by itself — the library will throw an error. If you need the same action in two places, make it twice.

## Common mistake

A sequence that stops halfway is usually waiting on a command that never finishes: a `run(...)`, a `waitUntil(...)` whose condition never becomes true, or your own command whose `isRunning()` never returns `false` (that is how a cmd1 command says it is finished). Print a message before each step to find where it stops.

Next, run a command when a button is pressed: [Buttons and triggers]({{ '/docs/behavior-architectures/triggers/' | relative_url }}).
