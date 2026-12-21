---
layout: page
library: behavior-architectures
topic: triggers
permalink: /docs/behavior-architectures/triggers/
title: Buttons and triggers
description: Run a command when a button is pressed, held, or released.
---

A trigger watches a condition, like a gamepad button, and runs a command when the condition changes. For example: press A to fire the shooter, hold B to run the intake.

The scheduler checks every trigger once per loop. That means the scheduler must be running — either you call `execute()` once per loop, or an `ArchitecturalOpMode` does it for you. A trigger with no scheduler running never fires, and nothing tells you why.

## Step 1: Make a trigger from a button

Add this where you set up your OpMode:

{% capture java_code %}
import com.rmsftc.cmd1.trigger.Trigger;

new Trigger(() -> gamepad1.a, scheduler())
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd1.trigger.Trigger

Trigger({ gamepad1.a }, scheduler())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The first part is the condition to watch. The second part is the scheduler that will run the command. If you use `ArchitecturalOpMode` from [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }}), pass `scheduler()` as shown — it returns the shared scheduler as the `Scheduler` interface (since `v1.3.1`; cast to `SchedulerImpl` for impl-only methods). If you run the scheduler yourself, pass that scheduler instead.

## Step 2: Say what happens

Add one of these to the end:

{% capture java_code %}
new Trigger(() -> gamepad1.a, scheduler())
        .onTrue(Commands.runOnce(() -> shooter.fire(), "shooter"));
{% endcapture %}
{% capture kotlin_code %}
Trigger({ gamepad1.a }, scheduler())
    .onTrue(Commands.runOnce({ shooter.fire() }, "shooter"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`onTrue` runs the command once, at the moment the button goes from not pressed to pressed. Holding the button down does not run it again.

The other choices:

- `onFalse(command)` — runs the command once when the button is released.
- `whileTrue(command)` — starts the command when the button is pressed, and stops it when the button is released. Use this for "hold to run the intake." If the command finishes by itself while you are still holding the button, it does **not** start again. You must release and press again.
- `whileTrueContinuous(command)` — like `whileTrue`, but if the command finishes while the button is still held, it starts again. Use this when the command is short and should repeat for as long as the button is held. Note: this one is not cancelled when you release the button, so the command must finish on its own.
- `toggleOnTrue(command)` — press once to start the command, press again to stop it.

## Watch two things at once

You can combine conditions. For example, only fire when A is pressed and the shooter is ready:

{% capture java_code %}
Trigger aButton = new Trigger(() -> gamepad1.a, scheduler());
Trigger ready = new Trigger(() -> shooter.atSpeed(), scheduler());

aButton.and(ready)
        .onTrue(Commands.runOnce(() -> shooter.fire(), "shooter"));
{% endcapture %}
{% capture kotlin_code %}
val aButton = Trigger({ gamepad1.a }, scheduler())
val ready = Trigger({ shooter.atSpeed() }, scheduler())

aButton.and(ready)
    .onTrue(Commands.runOnce({ shooter.fire() }, "shooter"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`and` means both must be true. There is also `or` (either one true) and `negate()` (the opposite).

## If a button press is missed or doubled

Real buttons can flicker for a few milliseconds when pressed. If one press sometimes counts twice, add a short wait for the button to settle:

{% capture java_code %}
new Trigger(() -> gamepad1.a, scheduler())
        .debounce(50, DebounceType.BOTH)
        .onTrue(Commands.runOnce(() -> shooter.fire(), "shooter"));
{% endcapture %}
{% capture kotlin_code %}
Trigger({ gamepad1.a }, scheduler())
    .debounce(50L, DebounceType.BOTH)
    .onTrue(Commands.runOnce({ shooter.fire() }, "shooter"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`50` is milliseconds. The button must stay pressed (or released) for that long before the trigger believes it. Most teams do not need this. Add it only if you see the problem.

## Common mistake

A trigger that never fires is almost always watching the wrong scheduler, or a scheduler nobody runs. If you use `ArchitecturalOpMode`, pass `scheduler()` when you make the trigger; the OpMode ticks it once per loop for you — do not also tick it yourself (a second tick throws).

## The short way: gamepad triggers

If your OpMode extends `ArchitecturalOpMode` (see [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }})), every button already has a trigger. You do not make `Trigger` objects yourself:

{% capture java_code %}
gamepad1Triggers().getA()
        .onTrue(Commands.runOnce(() -> intake.start(), "intake"));
gamepad1Triggers().leftTrigger(0.5)
        .whileTrue(Commands.run(() -> shooter.spin(), "shooter"));
{% endcapture %}
{% capture kotlin_code %}
gamepad1Triggers().a
    .onTrue(Commands.runOnce({ intake.start() }, "intake"))
gamepad1Triggers().leftTrigger(0.5)
    .whileTrue(Commands.run({ shooter.spin() }, "shooter"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`gamepad1Triggers()` is for the first gamepad, `gamepad2Triggers()` for the second. Buttons are `getA()` / `a`, `getB()` / `b`, the D-pad, bumpers, and so on. `leftTrigger(0.5)` and `rightTrigger(0.5)` watch the analog triggers: the condition is true while the trigger is pressed more than halfway (0.5). Pick your own number between 0 and 1.

There is a stream (cmd2) version too: `gamepad1StreamTriggers()` and `gamepad2StreamTriggers()`, which take stream actions instead of cmd1 commands.

Next, learn about streams, the cmd2 way to write actions: [Streams]({{ '/docs/behavior-architectures/streams/' | relative_url }}).
