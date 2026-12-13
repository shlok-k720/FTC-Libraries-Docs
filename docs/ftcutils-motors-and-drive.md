---
layout: page
library: ftcutils
topic: motors-and-drive
permalink: /docs/ftcutils/motors-and-drive/
title: Motors and mecanum drive
description: Run a motor, or all four mecanum wheels.
---

These helpers run your motors with a limiter in between. A limiter stops the power from jumping suddenly, which keeps the robot from jerking or slipping.

There is one idea to learn first: setting the power and sending it to the motor are two separate steps. You set the power you want, then you call `update()` once per loop to actually send it. If you forget `update()`, the motor never moves.

## One motor

### Step 1: Wrap the motor

Put this where you set up your OpMode. `"shooter"` is the name from your robot configuration:

{% capture java_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.LimiterConfig;
import com.rmsftc.utils.ftc.hardware.SmartMotor;

SmartMotor motor = new SmartMotor(
        hardwareMap.get(DcMotorEx.class, "shooter"), new LimiterConfig());
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx
import com.rmsftc.utils.control.LimiterConfig
import com.rmsftc.utils.ftc.hardware.SmartMotor

val motor = SmartMotor(
        hardwareMap.get(DcMotorEx::class.java, "shooter"), LimiterConfig())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

With a plain `new LimiterConfig()`, the power can change as fast as you like, and it stays between -1 and 1. See [Controllers and limiters]({{ '/docs/ftcutils/controllers/' | relative_url }}) if you want to limit how fast it changes.

### Step 2: Set power and update, once per loop

{% capture java_code %}
motor.setPower(targetPower);
motor.update(dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
motor.setPower(targetPower)
motor.update(dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`dtSeconds` is how long your loop took, in seconds — not milliseconds. See [Daemons and timing]({{ '/docs/ftcutils/daemons/' | relative_url }}) for how to measure it.

## Mecanum drive

A mecanum drive has four wheels and can move forwards, sideways, and turn at the same time.

### Step 1: Wrap the four motors

Make a `SmartMotor` for each wheel, the same way as above, then put them together. The order is front-left, front-right, back-left, back-right:

{% capture java_code %}
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive;

MecanumDrive drive = new MecanumDrive(frontLeft, frontRight, backLeft, backRight);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive

val drive = MecanumDrive(frontLeft, frontRight, backLeft, backRight)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

### Step 2: Drive, once per loop

{% capture java_code %}
drive.drive(forward, strafe, rotate);
drive.update(dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
drive.drive(forward, strafe, rotate)
drive.update(dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

- `forward` — positive is forwards.
- `strafe` — positive is to the robot's right.
- `rotate` — positive is counter-clockwise, turning left.

If the numbers add up to more than full power on a wheel, all four wheels are scaled down together, so the robot still moves in the direction you asked for.

### Drive relative to the field

Field-centric driving means pushing the stick away from you always moves the robot away from you, no matter which way the robot is facing. For that, the drive needs to know which way the robot is facing:

{% capture java_code %}
drive.driveFieldCentric(forward, strafe, rotate, headingRadians);
drive.update(dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
drive.driveFieldCentric(forward, strafe, rotate, headingRadians)
drive.update(dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`headingRadians` is the robot's heading in radians. It is 0 when the robot faces away from the driver, and it grows as the robot turns counter-clockwise.

Check robot-centric driving first, with `drive(...)`. Only turn on field-centric once the wheels, motor directions, and heading are all correct. If field-centric sends the robot the wrong way, the heading sign or starting direction is usually wrong.

### Stop

{% capture java_code %}
drive.stop();
drive.update(dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
drive.stop()
drive.update(dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`stop()` sets every wheel's target to zero. The motors slow down through their limiters on the next `update()`, instead of cutting out instantly.

## Common mistake

The motors do nothing. Almost always, `update(dtSeconds)` is missing, or `dtSeconds` is in milliseconds instead of seconds. Both `setPower` and `drive` only remember what you asked for. `update()` is what moves the motors.

Next, learn about [daemons and timing]({{ '/docs/ftcutils/daemons/' | relative_url }}): code that runs every loop, and measuring how long your loop takes.
