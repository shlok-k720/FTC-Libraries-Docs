---
layout: page
library: behavior-architectures
topic: streams
permalink: /docs/behavior-architectures/streams/
title: Streams
description: Values that update every loop, and actions built from them.
---

A stream is a value that updates every loop. For example, your shooter speed is a stream: this loop it is 2400, next loop 2700, then 2850. You can change a stream into another stream — "is the shooter at speed?" is a stream of true/false values made from the speed stream.

Streams are also how you write actions in the `cmd2` part of this library. A stream action runs on the scheduler like a command, and it can claim a part of the robot (a subsystem) so two actions do not fight over it.

## Step 1: Make a stream from a sensor

{% capture java_code %}
import com.rmsftc.cmd2.frp.Stream;
import com.rmsftc.cmd2.frp.Streams;

Stream<Double> speed = Streams.source(() -> shooter.getVelocity());
Stream<Boolean> atSpeed = speed.map(v -> v >= 2800);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.frp.Streams

val speed = Streams.source { shooter.velocity }
val atSpeed = speed.map { it >= 2800 }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`Streams.source` takes a piece of code that reads the current value. `map` changes each value into a new value. Nothing runs yet — a stream only computes when something reads it or when it is scheduled.

## Step 2: React when the value changes

{% capture java_code %}
atSpeed.subscribe(ready -> {
    if (ready) telemetry.addData("Shooter", "ready");
});
scheduleStream(atSpeed.requiring(shooterSubsystem));
{% endcapture %}
{% capture kotlin_code %}
atSpeed.subscribe { ready ->
    if (ready) telemetry.addData("Shooter", "ready")
}
scheduleStream(atSpeed.requiring(shooterSubsystem))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`scheduleStream(...)` here is the `ArchitecturalOpMode` delegate, called in `build()` (see [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }})). `requiring` says this stream owns the shooter while it runs. If another action needs the shooter, this one is stopped first.

## Step 3: Build actions from streams

The `Streams` class has ready-made actions. Each one returns a stream you can schedule:

- `Streams.runOnce(() -> intake.open())` — do something once, then finish.
- `Streams.run(() -> drive.arcade(gamepad1))` — do something every loop, forever.
- `Streams.waitMs(500)` — wait half a second.
- `Streams.waitUntil(() -> shooter.atSpeed())` — wait until a condition is true.
- `Streams.sequence(a, b, c)` — run actions one after another.
- `Streams.parallel(a, b)` — run actions at the same time.
- `Streams.race(a, b)` — run both, stop when the first one finishes.
- `Streams.retry(() -> collect(), () -> intake.hasBall(), 3)` — try again up to 3 times if it did not work.

Actions also combine with methods on the action itself:

{% capture java_code %}
Stream<Boolean> shootWhenReady = Streams
        .waitUntil(() -> shooter.atSpeed())
        .andThen(Streams.runOnce(() -> feeder.feed()))
        .withTimeout(3000);
{% endcapture %}
{% capture kotlin_code %}
val shootWhenReady = Streams
    .waitUntil { shooter.atSpeed() }
    .andThen(Streams.runOnce { feeder.feed() })
    .withTimeout(3000L)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This waits for the shooter, feeds one ball, and gives up after 3 seconds no matter what.

Like cmd2 commands, streams only move when something ticks them once per loop: an `ArchitecturalOpMode`'s loop (it calls `tickAll()` for you), or `Streams.tick()` if you run streams yourself. Reset between OpModes so state does not leak from one run into the next.

Next: [Making a command in cmd2]({{ '/docs/behavior-architectures/cmd2-commands/' | relative_url }}).
