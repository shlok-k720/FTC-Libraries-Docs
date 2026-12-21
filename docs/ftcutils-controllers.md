---
layout: page
library: ftcutils
topic: controllers
permalink: /docs/ftcutils/controllers/
title: Controllers and limiters
description: Work out motor power from a target, and keep the output in range.
---

A controller works out how much power to give a motor. You tell it the target (where you want to be) and the measurement (where you are now). It gives you back a power.

For example, a shooter wheel should spin at a target speed. Each loop, the controller compares the target speed with the measured speed and adjusts the power.

## Step 1: Make a controller

Put this where you set up your OpMode:

{% capture java_code %}
import com.rmsftc.utils.control.Controller;

Controller shooterPid = Controller.pid(0.1, 0.0, 0.01);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.control.Controller

val shooterPid = Controller.pid(0.1, 0.0, 0.01)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The three numbers are the PID gains. They control how strongly the controller reacts. You will need to tune them for your robot — start small.

## Step 2: Ask it for power

Once per loop, give it the target first and the measurement second:

{% capture java_code %}
double power = shooterPid.evaluate(targetVelocity, measuredVelocity);
{% endcapture %}
{% capture kotlin_code %}
val power = shooterPid.evaluate(targetVelocity, measuredVelocity)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Then give `power` to your motor.

The order matters. Target first, measurement second. Do not work out the difference yourself and pass that in — the controller does the subtraction for you.


## Pedro Pathing style: error, and error with velocity

If you are copying controller code from Pedro Pathing, `Controller`
also speaks Pedro's way of asking. There are three forms; the
argument order is the whole point, so read it carefully:

- `evaluate(target, measurement)` — the normal form above. The
  controller works out the error (`target - measurement`) itself.
- `evaluate(error)` — one number: you already worked out the error.
  Feedforward can only add `kS * sign(error)` here, because there is
  no target for a `kV` term to scale.
- `evaluateWithVelocity(target, error, velocity)` — Pedro's order.
  The second number is the **error**, not the measurement, and the
  third is the measured velocity. The derivative term uses
  `-kD * velocity`. It has its own name because the three-number
  `evaluate(target, measurement, dtSeconds)` already means
  something else here.

{% capture java_code %}
// target 1400, error 100, measured velocity 0:
double power = controller.evaluateWithVelocity(1400.0, 100.0, 0.0);
// Error only (no target, so no kV term):
double power2 = controller.evaluate(100.0);
{% endcapture %}
{% capture kotlin_code %}
// target 1400, error 100, measured velocity 0:
val power = controller.evaluateWithVelocity(1400.0, 100.0, 0.0)
// Error only (no target, so no kV term):
val power2 = controller.evaluate(100.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

For a shooter-style speed loop, `Controller.pvs(kP, kV, kS)` builds
the Pedro combination directly and returns a `VelocityController`
(the same kind a `MotorEx` uses — see
[Motors, servos, and drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }})):
output is `kP * error + kV * target + kS * sign(target)`.

{% capture java_code %}
import com.rmsftc.utils.control.Controller;
import com.rmsftc.utils.control.VelocityController;

VelocityController shooter = Controller.pvs(0.001, 1.0 / 2800.0, 0.05);
double power = shooter.evaluateWithVelocity(1400.0, 100.0, 0.0); // 0.65
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.control.Controller

val shooter = Controller.pvs(0.001, 1.0 / 2800.0, 0.05)
val power = shooter.evaluateWithVelocity(1400.0, 100.0, 0.0) // 0.65
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Composed controllers (added, multiplied, piecewise) forward all
three forms to their parts, so mixing forms does not lose terms.

## Simpler controllers

PID is not always needed. If your motor just needs a gentle push toward the target, use a proportional controller. It multiplies the difference by one number:

{% capture java_code %}
Controller controller = Controller.proportional(0.05);
double effort = controller.evaluate(20.0, 16.0); // 0.2
{% endcapture %}
{% capture kotlin_code %}
val controller = Controller.proportional(0.05)
val effort = controller.evaluate(20.0, 16.0) // 0.2
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The target is 20, the measurement is 16, the difference is 4, and `0.05 * 4 = 0.2`.

Start simple. Only move to PID if the simple controller cannot do the job.

## Change the gains while running

If you want to change the gains without rebuilding the controller, use `PidConfig`:

{% capture java_code %}
import com.rmsftc.utils.control.PidConfig;

PidConfig pid = new PidConfig(c -> {
    c.p.set(0.1);
    c.d.set(0.01);
});
Controller controller = pid.controller();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.control.PidConfig

val pid = PidConfig { c ->
    c.p.set(0.1)
    c.d.set(0.01)
}
val controller = pid.controller()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Now changing `pid.p`, `pid.i`, `pid.d`, or `pid.f` changes how the controller behaves right away. Gains you do not set start at 0. (This plain `PidConfig`/`Controller.pidf(...)` still has an `f` term. The typed `VelocityController` and `PositionController` used by motors and servos do not — there, constant power is `kS`, plus gravity `kG` on the position controller only.)

## Keep the output in range

A limiter stops the output from changing too fast or going out of range. This is useful when a sudden jump in power would make the robot jerk or slip.

{% capture java_code %}
import com.rmsftc.utils.control.Limiter;
import com.rmsftc.utils.control.LimiterConfig;

LimiterConfig config = new LimiterConfig(c -> c.maxRate.set(2.0));
Limiter limiter = config.limiter();

// once per loop:
double power = limiter.limit(targetPower, dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.control.Limiter
import com.rmsftc.utils.control.LimiterConfig

val config = LimiterConfig { c -> c.maxRate.set(2.0) }
val limiter = config.limiter()

// once per loop:
val power = limiter.limit(targetPower, dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`maxRate` is the most the output can change in one second. `dtSeconds` is how long your loop took, in seconds. The output also stays between -1 and 1 unless you change `minOutput` and `maxOutput` in the config.

## Common mistake

When a new run starts, reset the controller:

{% capture java_code %}
shooterPid.reset();
{% endcapture %}
{% capture kotlin_code %}
shooterPid.reset()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Otherwise it remembers the last run and the first output can jump.

One warning: on a plain controller made with `Controller.pid(...)`, `reset()` currently does nothing — it is a no-op (a method that exists but has no effect). Calling it is harmless, but it does not clear the controller's memory. If the first output of a new run jumps, make a fresh controller at the start of the run instead of reusing the old one.

Next, learn how to [store values you can tune]({{ '/docs/ftcutils/configuration/' | relative_url }}).
