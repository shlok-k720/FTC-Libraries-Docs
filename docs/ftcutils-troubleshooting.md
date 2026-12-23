---
layout: page
library: ftcutils
topic: troubleshooting
permalink: /docs/ftcutils/troubleshooting/
title: Troubleshooting
description: Common problems and how to fix them.
---

Find your problem below. Each one says what to check first.

## Android Studio cannot find FTCUtils

Check the two steps in [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}). The download locations go in `build.dependencies.gradle`, and the library line goes in `TeamCode/build.gradle`. Then sync again.

If the error mentions Sloth, the second download location is missing:

{% capture java_code %}
maven { url 'https://repo.dairy.foundation/releases' }
{% endcapture %}
{% capture kotlin_code %}
maven { url = uri("https://repo.dairy.foundation/releases") }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

## The motors do nothing

You probably forgot `update(dtSeconds)`. Setting power only remembers what you asked for. `update()` is what moves the motors, and it must be called once per loop. Also check that `dtSeconds` is in seconds, not milliseconds. See [Motors, servos, and drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }}).

## `VelocityConfig` or `setReversed` will not resolve

Those names are gone in `v0.3.0`. `VelocityConfig` split into
`MotorConfig` (motor facts: `ticksPerRev`, `maxVelocity`) plus
`VelocityController` (the speed loop); `setReversed(...)` became
`setDirection(Direction.REVERSE)`. The typed controllers also lost
their `f` term and `pidf()` — use `kS`, plus gravity `kG` on
`PositionController` only. See
[Motors, servos, and drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }})
and the [Changelog]({{ '/docs/ftcutils/changelog/' | relative_url }}).

## A servo throws when I set power or velocity

A standard servo has no power or velocity mode — `setPower(...)`
and `setVelocity(...)` on one throw on purpose. Use
`setPosition(...)` (fraction or degrees). A continuous servo needs
a position sensor (`setPositionSensor(...)`) before closed-loop
position or velocity in real units; without one it only accepts
power. Typed values also throw when the conversion does not make
sense, like RPM into a sensorless servo or degrees into a motor
with unknown `ticksPerRev` — set `ticksPerRev` in `MotorConfig`.

## Field-centric drive goes the wrong way

Check your heading. It must be in radians, 0 when the robot faces away from the driver, and growing as the robot turns counter-clockwise. Test plain `drive(...)` first, and only turn on field-centric once the wheels and motor directions are correct.

## The controller pushes the wrong way

Check the order of the numbers. In `evaluate(target, measurement)` the target comes first and the measurement second; do not pass a precomputed difference there. The one-number `evaluate(error)` is the form that takes a difference, and in `evaluateWithVelocity(target, error, velocity)` the second number is the error, not the measurement. See [Controllers and limiters]({{ '/docs/ftcutils/controllers/' | relative_url }}).

## Loop time is always 0

Your daemons are not running. Registering a daemon does not run it — call `Daemons.start()` once, and the daemons then run on their own background thread. (In `v0.1.4` and older you ran them yourself once per loop; `@FTCDaemon` scanning is gone in `v0.2.0`.) See [Daemons and timing]({{ '/docs/ftcutils/daemons/' | relative_url }}).

## A daemon runs twice per loop

The same class was registered twice, so its daemons were added twice. Make sure each daemon class is only registered once.

## The filter is slow to react, or starts with old data

If it reacts too slowly, average fewer readings, or use a bigger number in the low-pass filter. If it starts with old data, call `reset()` when a new run starts. Also make sure each sensor has its own filter. See [Filters]({{ '/docs/ftcutils/filters/' | relative_url }}).

## Reading a shared value throws an error

Each name on the blackboard must always hold the same type of value. If you saved a `Double` under `"speed"`, reading it as an `Integer` throws an error. See [Shared values]({{ '/docs/ftcutils/blackboard/' | relative_url }}).

## Changing a tunable value throws an error

Either the value was locked with `makeFinal()`, or a rule rejected the new number — for example, setting a value above 1 when its rule says it must stay between 0 and 1. See [Tunable values]({{ '/docs/ftcutils/configuration/' | relative_url }}).

## Averaging readings throws an error

Do not pass an empty list of readings. It throws an error. Also check your readings are real numbers — one bad reading can spoil the whole result. See [Math helpers]({{ '/docs/ftcutils/math/' | relative_url }}).

## Still stuck?

Check which version you installed. These pages describe `v0.4.0`. If you see `Clock.SYSTEM` in old code, it was removed in `v0.3.1` — read the shared clock with `Clock.instance` (Kotlin) / `Clock.getInstance()` (Java), and swap it with `Clock.setInstance(...)` (Java) / `Clock.instance = ...` (Kotlin). If you upgraded from an older version, read the [Changelog]({{ '/docs/ftcutils/changelog/' | relative_url }}) — field-centric driving and PID controllers both changed behavior in `v0.1.3`, and workarounds for the old behavior must come out.

Next, see what changed in each version in the [Changelog]({{ '/docs/ftcutils/changelog/' | relative_url }}).
