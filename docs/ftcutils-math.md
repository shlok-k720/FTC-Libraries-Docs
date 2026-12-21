---
layout: page
library: ftcutils
topic: math
permalink: /docs/ftcutils/math/
title: Math helpers
description: Keep numbers in range, turn the short way, average readings, and convert units.
---

These helpers do small calculations that come up again and again in robot code. You call them, they give you a number back. Nothing to set up.

## Keep a number in a range

`clamp` stops a number from going too low or too high. For example, motor power must stay between -1 and 1:

{% capture java_code %}
import com.rmsftc.utils.math.MathUtils;

double power = MathUtils.clamp(power, -1.0, 1.0);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.MathUtils

val power = MathUtils.clamp(power, -1.0, 1.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

If `power` was 1.4, it becomes 1.0. If it was -2.0, it becomes -1.0. Anything in between stays the same.

Two more like this:

- `MathUtils.lerp(a, b, t)` — moves part of the way from `a` to `b`. At `t = 0` you get `a`, at `t = 1` you get `b`, at `t = 0.5` you get halfway.
- `MathUtils.mapRange(value, fromMin, fromMax, toMin, toMax)` — changes a number from one range to another. For example, turn a joystick value from -1 to 1 into a speed from -30 to 30.

## Turn the short way

Headings wrap around. Turning from 355 degrees to 5 degrees is a 10-degree turn, not a 350-degree turn. `angleErrorDegrees` works that out for you:

{% capture java_code %}
double error = MathUtils.angleErrorDegrees(targetHeading, currentHeading);
{% endcapture %}
{% capture kotlin_code %}
val error = MathUtils.angleErrorDegrees(targetHeading, currentHeading)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The target comes first, your current heading second. A positive answer means turn counter-clockwise. If you swap the two numbers, the sign flips, so keep the order.

The same helper exists in radians: `angleErrorRadians(target, current)`. Pick degrees or radians and use that one everywhere. `MathUtils.toRadians(degrees)` and `MathUtils.toDegrees(radians)` convert between them.

## Make a joystick feel better

Small joystick movements near the center are often just noise. `deadband` ignores them:

{% capture java_code %}
double forward = MathUtils.deadband(gamepad1.left_stick_y, 0.05);
{% endcapture %}
{% capture kotlin_code %}
val forward = MathUtils.deadband(gamepad1.left_stick_y.toDouble(), 0.05)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

If the stick value is smaller than 0.05, you get 0. Otherwise you get the value unchanged.

`MathUtils.signSquare(value)` makes small stick movements gentler while keeping full power at the edges. It keeps the sign, so pushing the stick backwards still goes backwards.

## Average a set of readings

`Statistics` summarizes a list of numbers, like a set of sensor readings:

{% capture java_code %}
import com.rmsftc.utils.math.Statistics;

double[] samples = new double[] {19.9, 20.1, 20.0};
double center = Statistics.median(samples);
double average = Statistics.mean(samples);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.Statistics

val samples = doubleArrayOf(19.9, 20.1, 20.0)
val center = Statistics.median(samples)
val average = Statistics.mean(samples)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use `median` (the middle value) if one wild reading should not throw off the result. Use `mean` (the average) when all the readings are trustworthy. `Statistics.min` and `Statistics.max` give you the smallest and largest values.

Do not pass an empty list. It throws an error.

## Convert units

If you keep mixing up inches and meters, store the unit with the number:

{% capture java_code %}
import com.rmsftc.utils.math.units.NumericalValue;
import com.rmsftc.utils.math.units.basic.DistanceUnit;

NumericalValue<DistanceUnit> distance = NumericalValue.of(1.5, DistanceUnit.METER);
double inInches = distance.convertTo(DistanceUnit.INCH).getValue(); // about 59.06
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.units.NumericalValue
import com.rmsftc.utils.math.units.basic.DistanceUnit

val distance: NumericalValue<DistanceUnit> = NumericalValue.of(1.5, DistanceUnit.METER)
val inInches = distance.convertTo(DistanceUnit.INCH).getValue() // about 59.06
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

There are also `AngleUnit` (degrees, radians, and — new in
`v0.3.0` — `REVOLUTION`, one full turn), `TimeUnit` (minutes,
seconds, milliseconds, and smaller), and the actuator units
`PositionUnit` / `VelocityUnit`. You cannot accidentally add a
distance to a time — Android Studio will refuse to build it.

Units can also be divided and multiplied to make compound units
(angle divided by time is a speed): `unit.divide(other)` /
`unit.multiply(other)` in Java, `/` and `*` in Kotlin, and
`value.dividedBy(other)` / `value.times(other)` for values. The
full story, with motor and servo examples, is on
[Motors, servos, and drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }}).

## Positions and directions

A pose is where the robot is and which way it faces: an x, a y, and a heading. FTCUtils has a `Pose` you can change after you make it:

{% capture java_code %}
import com.rmsftc.utils.math.Pose;

Pose start = new Pose(24.0, 72.0, 0.0);
start.setX(30.0);
double distance = start.distance(otherPose);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.Pose

val start = Pose(24.0, 72.0, 0.0)
start.setX(30.0)
val distance = start.distance(otherPose)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This `Pose` works with Pedro Pathing, so you can hand it to Pedro anywhere Pedro expects a pose. Your project needs Pedro added separately for this to work — FTCUtils does not include it.

`DriveVector` holds a drive command: how far forward, how far sideways, and how much to turn.

{% capture java_code %}
import com.rmsftc.utils.DriveVector;

DriveVector command = new DriveVector(forward, strafe, turn);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.DriveVector

val command = DriveVector(forward, strafe, turn)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Forward is positive forwards, strafe is positive to the robot's right, and turn is positive counter-clockwise. One warning: `DriveVector.ZERO` is shared by everyone. If you want to change it, copy it first with `DriveVector.ZERO.copy()`.

## Matrices

A matrix is a grid of numbers. You probably do not need one unless you are using the [Kalman filter]({{ '/docs/ftcutils/filters/' | relative_url }}), which uses matrices to describe how your robot moves. Making one looks like this:

{% capture java_code %}
import com.rmsftc.utils.math.Matrix;

Matrix diagonal = Matrix.diagonal(2.0, 3.0);
double[] scaled = diagonal.multiply(new double[] {4.0, 5.0});
// scaled is [8.0, 15.0]
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.Matrix

val diagonal = Matrix.diagonal(2.0, 3.0)
val scaled = diagonal.multiply(doubleArrayOf(4.0, 5.0))
// scaled is [8.0, 15.0]
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Next, learn how to [smooth a jumpy sensor reading]({{ '/docs/ftcutils/filters/' | relative_url }}).
