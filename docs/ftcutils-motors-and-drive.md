---
layout: page
library: ftcutils
topic: motors-and-drive
permalink: /docs/ftcutils/motors-and-drive/
title: Motors and mecanum drive
description: Run a motor, or all four mecanum wheels, without writing to the hardware more than you need to.
---

`MotorEx` wraps one motor. It does two jobs:

- A **limiter** stops the power changing too fast, so the robot does
  not jerk.
- A **power cache** remembers the last power it actually sent, and
  only writes to the motor again when the power really changes.
  Writing to hardware every loop costs time; skipping writes that
  change nothing makes your loop faster.

The smallest example:

{% capture java_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.LimiterConfig;
import com.rmsftc.utils.ftc.hardware.MotorEx;

MotorEx shooter = new MotorEx(
        hardwareMap.get(DcMotorEx.class, "shooter"),
        new LimiterConfig(c -> c.maxRate.set(3.0)));

// Every loop:
shooter.setPower(0.8);
shooter.update(dtSeconds); // writes only when the power changed
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx
import com.rmsftc.utils.control.LimiterConfig
import com.rmsftc.utils.ftc.hardware.toMotorEx

val shooter = hardwareMap.get(DcMotorEx::class.java, "shooter")
    .toMotorEx(LimiterConfig { it.maxRate.set(3.0) })

// Every loop:
shooter.setPower(0.8)
shooter.update(dtSeconds) // writes only when the power changed
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`setPower` only remembers the target. Nothing reaches the motor
until `update(dtSeconds)` runs, so call `update` once per loop.
`dtSeconds` is how long the last loop took, in seconds. `update`
returns whether it actually wrote to the motor.

## Target power vs applied power

Because of the limiter and the cache, two different numbers matter:

- `getPower()` — the target you asked for.
- `getAppliedPower()` — the last power actually written to the motor.

If they differ, the limiter is still ramping, or the change was too
small to bother writing.

## How the cache decides

- A change smaller than the epsilon (default `0.001`) is not written.
- Exactly zero always writes. Stopping is never skipped.
- A non-finite power (NaN or infinity — usually a bug in your math)
  never writes.

`flush()` forces a write of the current target right now, cache or
not. `reset()` forgets the cached state.

## Stopping

{% capture java_code %}
shooter.stop();    // ramp down through the limiter
shooter.stopNow(); // write zero immediately
{% endcapture %}
{% capture kotlin_code %}
shooter.stop()    // ramp down through the limiter
shooter.stopNow() // write zero immediately
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use `stop()` for a gentle stop and `stopNow()` when the motor must
stop this instant — for example when the OpMode ends.

## Mecanum drive

`MecanumDrive` runs all four wheels together. Give it the four
motors in order: front-left, front-right, back-left, back-right.
You can pass raw motors plus one shared config — each wheel still
gets its own limiter and cache:

{% capture java_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.LimiterConfig;
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive;

MecanumDrive drive = new MecanumDrive(
        hardwareMap.get(DcMotorEx.class, "frontLeft"),
        hardwareMap.get(DcMotorEx.class, "frontRight"),
        hardwareMap.get(DcMotorEx.class, "backLeft"),
        hardwareMap.get(DcMotorEx.class, "backRight"),
        new LimiterConfig(c -> c.maxRate.set(4.0)));

// Every loop: forward, strafe, turn.
drive.drive(0.5, 0.0, 0.0);
drive.update(dtSeconds);

// When the OpMode ends:
drive.stopNow();
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx
import com.rmsftc.utils.control.LimiterConfig
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive

val drive = MecanumDrive(
    hardwareMap.get(DcMotorEx::class.java, "frontLeft"),
    hardwareMap.get(DcMotorEx::class.java, "frontRight"),
    hardwareMap.get(DcMotorEx::class.java, "backLeft"),
    hardwareMap.get(DcMotorEx::class.java, "backRight"),
    LimiterConfig { it.maxRate.set(4.0) })

// Every loop: forward, strafe, turn.
drive.drive(0.5, 0.0, 0.0)
drive.update(dtSeconds)

// When the OpMode ends:
drive.stopNow()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

One rule to remember: **one limiter and cache per motor**. Sharing a
`LimiterConfig` (the settings) is fine. Sharing one `MotorEx`
between two physical motors is not — each motor needs its own.

## Coming from SmartMotor

`MotorEx` is `SmartMotor` renamed and rebuilt. For most code the
migration is just the name: `SmartMotor` still exists as a deprecated
(old, will be removed) subclass for one release, so old code keeps
compiling while you rename. The new parts are the power cache,
`getAppliedPower()`, `flush()`, and `stopNow()`.

## If the motors do nothing

Almost always, `update(dtSeconds)` is missing, or `dtSeconds` is in
milliseconds instead of seconds. Both `setPower` and `drive` only
remember the target — `update` is what sends it.

Next, learn about [daemons and timing]({{ '/docs/ftcutils/daemons/' | relative_url }}): small pieces of code that run in the background, and measuring time.
