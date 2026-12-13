---
layout: page
library: behavior-architectures
topic: subsystems
permalink: /docs/behavior-architectures/subsystems/
title: Subsystems
description: One class per mechanism, with a default action.
---

A subsystem is one mechanism on your robot: the drive, the intake, the shooter. Making it a subsystem does two things:

1. Actions can **claim** it, so two actions never fight over the same mechanism. If a new action needs the intake, the old one is stopped first.
2. It can have a **default action** that runs whenever nothing else is using it — like driving from the sticks.

## Step 1: Make a subsystem

{% capture java_code %}
import com.qualcomm.robotcore.hardware.DcMotor;
import com.qualcomm.robotcore.hardware.HardwareMap;
import com.rmsftc.cmd2.requirements.Subsystem;

public class Intake extends Subsystem {
    private final DcMotor motor;

    public Intake(HardwareMap hardwareMap) {
        super("intake");
        motor = hardwareMap.get(DcMotor.class, "intake");
    }

    public void setPower(double power) {
        motor.setPower(power);
    }
}
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.DcMotor
import com.qualcomm.robotcore.hardware.HardwareMap
import com.rmsftc.cmd2.requirements.Subsystem

class Intake(hardwareMap: HardwareMap) : Subsystem("intake") {
    private val motor = hardwareMap.get(DcMotor::class.java, "intake")

    fun setPower(power: Double) {
        motor.power = power
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Give it actions

Actions that use the intake claim it with `requiring`:

{% capture java_code %}
Stream<Boolean> runIntake = Streams.startEnd(
        () -> intake.setPower(1.0),
        () -> intake.setPower(0)).requiring(intake);
{% endcapture %}
{% capture kotlin_code %}
val runIntake = Streams.startEnd(
    { intake.setPower(1.0) },
    { intake.setPower(0.0) }).requiring(intake)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 3: Set a default action

The default runs whenever nothing else claims the subsystem. It starts on its own — you do not schedule it:

{% capture java_code %}
drive.setDefaultStream(Streams.run(() -> robot.drive(
        -gamepad1.left_stick_y, gamepad1.left_stick_x, gamepad1.right_stick_x)));
{% endcapture %}
{% capture kotlin_code %}
drive.setDefaultStream(Streams.run({
    robot.drive(-gamepad1.left_stick_y.toDouble(),
        gamepad1.left_stick_x.toDouble(), gamepad1.right_stick_x.toDouble())
}))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

If another action claims the drive, the default stops. When that action finishes, the default starts again by itself.

You can also override `periodic()` in your subsystem for code that must run every loop, like updating a sensor cache. The scheduler calls it once per loop.

Next: [Auto scripts (DSL)]({{ '/docs/behavior-architectures/dsl/' | relative_url }}), for writing an autonomous routine as a readable list of steps.
