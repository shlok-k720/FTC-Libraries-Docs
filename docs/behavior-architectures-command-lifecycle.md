---
layout: page
library: behavior-architectures
topic: command-lifecycle
permalink: /docs/behavior-architectures/command-lifecycle/
title: Commands
description: Make a small action, run it, and stop two actions from fighting over one mechanism.
---

A command is one small action, like "close the intake," "spin the shooter," or "wait half a second." You make commands, then you run them. The part of the library that runs commands is called the scheduler. It runs every command you give it, once per loop, until each command finishes.

Commands are useful when actions overlap. For example, drive forward while the intake runs, and stop both when a ball is detected.

## Step 1: Make a command

The easiest way is with the ready-made commands in `Commands`:

{% capture java_code %}
import com.rmsftc.cmd1.cmd.Commands;

Commands.runOnce(() -> intake.close(), "intake")
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd1.cmd.Commands

Commands.runOnce({ intake.close() }, "intake")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`runOnce` runs your code once, then finishes. The word `"intake"` names the mechanism this command uses. It matters in Step 3.

Other ready-made commands you will use often:

- `Commands.run(() -> intake.run(), "intake")` — runs your code once per loop, forever, until something stops it.
- `Commands.waitMs(500)` — waits 500 milliseconds, then finishes.
- `Commands.waitUntil(() -> shooter.atSpeed())` — waits until your condition is true, then finishes.
- `Commands.print("done")` — prints a message once, then finishes.
- `Commands.startEnd(() -> intake.start(), () -> intake.stop(), "intake")` — runs the first piece of code when the command starts, and the second when it ends for any reason. It never finishes by itself.

## Step 2: Run it

Give the command to the scheduler:

{% capture java_code %}
import com.rmsftc.cmd1.scheduler.Scheduler;

Scheduler.getInstance().schedule(
        Commands.runOnce(() -> intake.close(), "intake"));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd1.scheduler.Scheduler

Scheduler.instance.schedule(
    Commands.runOnce({ intake.close() }, "intake")
)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Then call this once per loop, for as long as your OpMode runs:

{% capture java_code %}
Scheduler.getInstance().execute();
{% endcapture %}
{% capture kotlin_code %}
Scheduler.instance.execute()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This is the step people forget. Nothing runs your commands for you. If you schedule a command but never call `execute()`, the command never runs and nothing tells you why.

If you use `ArchitecturalOpMode` from [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}), schedule with its `schedule(...)` delegate instead; it ticks the scheduler for you. Do not do both — a second tick now throws `IllegalStateException` instead of running everything twice.

`Command` is the interface (the type commands are declared as); `CommandBase` is the class you extend to write your own, as below. The shared scheduler is `Scheduler.getInstance()` in Java and `Scheduler.instance` in Kotlin. To replace it — for example with a `QueueScheduler`, or a `SchedulerImpl` with your own clock — install yours before building or scheduling anything with `Scheduler.setInstance(...)` in Java (`Scheduler.instance = ...` in Kotlin); `ArchitecturalOpMode` always ticks the shared instance (the old `usesSharedScheduler` opt-out was deleted in `v1.3.1`). Construct a `SchedulerImpl` directly only for isolation, like tests.

## Step 3: Name the mechanism each command uses

Two commands must not use the same mechanism at the same time. If one command is spinning the shooter and another command also tries to spin it, they fight.

That is what the name is for. Every command that uses the shooter should say `"shooter"`:

{% capture java_code %}
Commands.run(() -> shooter.spin(), "shooter")
Commands.runOnce(() -> shooter.fire(), "shooter")
{% endcapture %}
{% capture kotlin_code %}
Commands.run({ shooter.spin() }, "shooter")
Commands.runOnce({ shooter.fire() }, "shooter")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

When you schedule the second command, the scheduler stops the first one, then runs the second. Use the exact same name everywhere for the same mechanism. If one command says `"shooter"` and another says `"Shooter"`, the scheduler thinks they are different mechanisms, and both will run at once.

## Write your own command

When the ready-made commands are not enough, write your own. A command has four parts:

- `start()` runs once, when the command begins.
- `loop()` runs once per loop while the command is active.
- `isRunning()` says whether the command is still running: `true` means keep going, `false` means done.
- `end(...)` runs once when the command finishes or is stopped. Put cleanup here, like stopping a motor, so it runs either way.

{% capture java_code %}
class DriveToTarget extends CommandBase {
    DriveToTarget() {
        addRequirements("drivetrain");
    }

    @Override public void start() { drivetrain.beginDrive(); }
    @Override public void loop() { drivetrain.update(); }
    @Override public boolean isRunning() {
        return !drivetrain.atTarget();
    }
    @Override public void end(EndCondition condition) {
        drivetrain.stop();
    }
}
{% endcapture %}
{% capture kotlin_code %}
class DriveToTarget : CommandBase() {
    init {
        addRequirements("drivetrain")
    }

    override fun start() { drivetrain.beginDrive() }
    override fun loop() { drivetrain.update() }
    override fun isRunning(): Boolean {
        return !drivetrain.atTarget()
    }
    override fun end(condition: EndCondition) {
        drivetrain.stop()
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`addRequirements("drivetrain")` names the mechanism, the same way the ready-made commands do.

Do not start a motor before you schedule the command, for example in the constructor. If the command is stopped before it begins, `end()` never runs, and nothing stops the motor. Start work in `start()` instead.

## Stop a command

{% capture java_code %}
Scheduler.getInstance().cancel(command);
{% endcapture %}
{% capture kotlin_code %}
Scheduler.instance.cancel(command)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The command's `end(...)` runs, so its cleanup happens. To stop everything at once, call `cancelAll()` on the scheduler (`Scheduler.getInstance().cancelAll()` in Java, `Scheduler.instance.cancelAll()` in Kotlin).

## Common mistake

A command that never starts is almost always one of two things: nobody is calling `execute()` once per loop, or another command is already using the same mechanism name. Check the loop call first.

Next, combine commands so they run one after another or at the same time: [Combine commands]({{ '/docs/behavior-architectures/command-groups/' | relative_url }}).
