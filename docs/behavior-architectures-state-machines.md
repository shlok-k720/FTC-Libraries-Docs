---
layout: page
library: behavior-architectures
topic: state-machines
permalink: /docs/behavior-architectures/state-machines/
title: State machines
description: Make steps that wait, repeat, or jump to a step you choose.
---

A state machine is a list of steps. Your robot does one step at a time. When a step finishes, it moves to the next step. For example: intake a ball, then wait until the shooter is ready, then shoot, then park.

You already made a two-step machine in the [quick start]({{ '/docs/behavior-architectures/quick-start/' | relative_url }}). This page shows the other kinds of steps.

## The kinds of steps

Each step is called a case. It has a name, like `"INTAKE"`, and a job to do. Use a different name for every step in one machine — two steps with the same name will cause an error.

- **Do something once, then move on** — `InstantCase`. You used this in the quick start.
- **Wait for a set time** — `WaitCase`. It waits the number of milliseconds you give it, then moves on. Your OpMode keeps running while it waits.
- **Wait until something is true** — `WaitUntilCase`. It moves on as soon as your condition is true. For example, wait until a sensor sees a ball.
- **Do something every loop** — `RunCase`. It runs your code once per loop, forever. It never moves on by itself, so something else must move the machine to another step.
- **Start something, and stop it when you leave** — `StartEndCase`. It runs one piece of code when the step starts, and another when the step ends for any reason. Use it when a motor must stop even if the machine jumps to a different step.
- **Print a message, then move on** — `PrintCase`. Good for checking which step your robot reached.

Here is a machine that intakes, waits half a second, then shoots:

{% capture java_code %}
import com.rmsftc.fsm.State;
import com.rmsftc.fsm.StateMachine;
import com.rmsftc.fsm.cases.InstantCase;

StateMachine machine = new StateMachine(
        new InstantCase(State.of("INTAKE"), () -> intake.start()),
        new WaitCase(State.of("WAIT"), 500),
        new InstantCase(State.of("SHOOT"), () -> shooter.fire()));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.fsm.State
import com.rmsftc.fsm.StateMachine
import com.rmsftc.fsm.cases.InstantCase

val machine = StateMachine(
    InstantCase(State.of("INTAKE")) { intake.start() },
    WaitCase(State.of("WAIT"), 500L),
    InstantCase(State.of("SHOOT")) { shooter.fire() }
)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Start it once when your OpMode starts, and update it once per loop:

{% capture java_code %}
machine.start();   // once, at the start
machine.update();  // once per loop
{% endcapture %}
{% capture kotlin_code %}
machine.start()   // once, at the start
machine.update()  // once per loop
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Wait until something is true

Use `WaitUntilCase` when you do not know how long something will take:

{% capture java_code %}
new WaitUntilCase(State.of("WAIT_FOR_BALL"), () -> intake.hasBall())
{% endcapture %}
{% capture kotlin_code %}
WaitUntilCase(State.of("WAIT_FOR_BALL")) { intake.hasBall() }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The machine stays on this step until `intake.hasBall()` returns `true`. If it never becomes true, the machine waits forever — check that your condition can actually happen.

## Jump to a step you choose

Normally the machine moves to the next step in the list. You can also tell it to jump to a named step:

{% capture java_code %}
machine.transitionTo(State.of("SHOOT"));
{% endcapture %}
{% capture kotlin_code %}
machine.transitionTo(State.of("SHOOT"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The jump happens on the next `update()` call. The name must match a step in the machine, or you will get an error.

You can also start the machine at a step other than the first one:

{% capture java_code %}
machine.start(State.of("SHOOT"));
{% endcapture %}
{% capture kotlin_code %}
machine.start(State.of("SHOOT"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Write your own step

If none of the ready-made steps fit, write your own with `CaseBuilder`. This step checks every loop and moves on when the intake is full:

{% capture java_code %}
CaseBuilder wait = new CaseBuilder(State.of("WAIT"));
wait.setOnExecute(() -> {
    if (intake.isFull()) wait.transitionToNext();
});
{% endcapture %}
{% capture kotlin_code %}
val wait = CaseBuilder(State.of("WAIT"))
wait.setOnExecute {
    if (intake.isFull()) wait.transitionToNext()
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`setOnExecute` is the code that runs once per loop while this step is active. `transitionToNext()` moves to the next step. If your code never calls it, the machine stays on this step forever.

You can also run code when a step starts and when it ends:

- `setOnStart(...)` runs once when the step becomes active.
- `setOnTransition(...)` runs once when the machine leaves the step, for any reason. Put cleanup here, like stopping a motor, so it runs even if the machine jumps somewhere unexpected.

## Check where the machine is

- `machine.getCurrentState()` tells you the name of the current step. Print it while you test.
- `machine.isFinished()` returns `true` after the last step. It also returns `true` before you ever call `start()`, so if your machine looks finished right away, you probably forgot to start it.
- `machine.stop()` stops the machine. Call `machine.start()` again to run it from the first step.

## Common mistake

A machine that never leaves a step usually has a step that cannot finish: a `RunCase`, a `StartEndCase`, or your own step with no `transitionToNext()` call. Those steps run forever until something moves the machine on.

Next, learn about commands, which let two actions run at the same time: [Commands]({{ '/docs/behavior-architectures/command-lifecycle/' | relative_url }}).
