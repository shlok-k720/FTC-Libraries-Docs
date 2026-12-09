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

```java
import com.rmsftc.utils.control.Controller;

Controller shooterPid = Controller.pid(0.1, 0.0, 0.01);
```

The three numbers are the PID gains. They control how strongly the controller reacts. You will need to tune them for your robot — start small.

## Step 2: Ask it for power

Once per loop, give it the target first and the measurement second:

```java
double power = shooterPid.evaluate(targetVelocity, measuredVelocity);
```

Then give `power` to your motor.

The order matters. Target first, measurement second. Do not work out the difference yourself and pass that in — the controller does the subtraction for you.

## Simpler controllers

PID is not always needed. If your motor just needs a gentle push toward the target, use a proportional controller. It multiplies the difference by one number:

```java
Controller controller = Controller.proportional(0.05);
double effort = controller.evaluate(20.0, 16.0); // 0.2
```

The target is 20, the measurement is 16, the difference is 4, and `0.05 * 4 = 0.2`.

Start simple. Only move to PID if the simple controller cannot do the job.

## Change the gains while running

If you want to change the gains without rebuilding the controller, use `PidConfig`:

```java
import com.rmsftc.utils.control.PidConfig;

PidConfig pid = new PidConfig(c -> {
    c.p.set(0.1);
    c.d.set(0.01);
});
Controller controller = pid.controller();
```

Now changing `pid.p`, `pid.i`, `pid.d`, or `pid.f` changes how the controller behaves right away. Gains you do not set start at 0.

## Keep the output in range

A limiter stops the output from changing too fast or going out of range. This is useful when a sudden jump in power would make the robot jerk or slip.

```java
import com.rmsftc.utils.control.Limiter;
import com.rmsftc.utils.control.LimiterConfig;

LimiterConfig config = new LimiterConfig(c -> c.maxRate.set(2.0));
Limiter limiter = config.limiter();

// once per loop:
double power = limiter.limit(targetPower, dtSeconds);
```

`maxRate` is the most the output can change in one second. `dtSeconds` is how long your loop took, in seconds. The output also stays between -1 and 1 unless you change `minOutput` and `maxOutput` in the config.

## Common mistake

When a new run starts, reset the controller:

```java
shooterPid.reset();
```

Otherwise it remembers the last run and the first output can jump.

Next, learn how to [store values you can tune]({{ '/docs/ftcutils/configuration/' | relative_url }}).
