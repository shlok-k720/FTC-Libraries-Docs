---
layout: page
library: ftcutils
topic: ballistics
permalink: /docs/ftcutils/ballistics/
title: Shooter ballistics
description: Solve the shot from physics — and shadow-test the solver before it ever drives.
---

Ballistics works out the shot for you: given where the robot is, where the goal is, and how the shooter is built, it solves the wheel speed (for a fixed-angle shooter) or the hood angle (for an adjustable one), including **lead** — aiming where the shot needs to go while the robot is moving, not where the goal is now.

Start in **shadow mode**. That is the whole point of this page's order: the solver watches your existing shot code, logs how much it agrees or disagrees, and drives nothing. Only after it matches your scoring shots in practice has it earned a try at driving.

## Words first

- **Shadow mode** means running the new thing alongside the old thing, comparing outputs, and letting only the old thing drive. `ShadowShooter` has no actuator type anywhere in its API — it *cannot* drive hardware, by construction, and `passThrough` returns your current command unchanged.
- **Lead** is aiming ahead to make up for motion during the ball's flight: the solver iterates on a virtual target using the time of flight, including the swing from the robot rotating.
- **Velocity scale** separates physics from your wheel: the solver computes the ball's exit speed; the scale converts that to the speed you command, absorbing slip and measurement error. You calibrate it from shadow logs.
- A shot can be **infeasible** — out of the mechanism's bounds or physically unreachable. The solver says so, with a typed reason, instead of returning a clamped bad number.

## Step 1: Describe your shooter

Measure these on your robot; the numbers below are placeholders. Heights are the ball's exit point and the goal center. The launch offset is where the ball leaves, relative to the robot center.

{% capture java_code %}
import com.rmsftc.utils.ballistics.ProjectileShooterSolver;
import com.rmsftc.utils.ballistics.ShadowShooter;
import com.rmsftc.utils.ballistics.ShooterConfig;

ShadowShooter shadow = ShadowShooter.builder(
        new ProjectileShooterSolver(ShooterConfig.builder()
                .heightsInches(12, 38)          // exit point, goal center
                .fixedLaunchAngleDegrees(64)    // measured ball angle
                .launchOffsetInches(6, 0)       // exit 6 in ahead of center
                .velocityScale(1.0)             // calibrate from shadow logs
                .commandedVelocityBoundsInchesPerSecond(0, 420)
                .build()))
        .velocityToleranceInchesPerSecond(5)
        .headingToleranceDegrees(1)
        .logIntervalMillis(250)
        .build();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ballistics.degrees
import com.rmsftc.utils.ballistics.feet
import com.rmsftc.utils.ballistics.inches
import com.rmsftc.utils.ballistics.shadowShooter

val shadow = shadowShooter {
    config {
        launchHeight(1.0.feet)
        targetHeight(38.0.inches)
        fixedLaunchAngle(64.0.degrees)
        launchOffsetInches(6.0, 0.0)
        velocityScale(1.0) // calibrate from shadow logs
        commandedVelocityBoundsInchesPerSecond(0.0, 420.0)
    }
    velocityToleranceInchesPerSecond(5.0)
    headingToleranceDegrees(1.0)
    logIntervalMillis(250)
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Observe every loop; your code keeps driving

Hand the shadow your current command — in the same inches-per-second the solver speaks, converted from flywheel ticks with your wheel circumference — and the robot's pose and velocity. Goal coordinates are field inches in the Pedro frame.

{% capture java_code %}
import com.rmsftc.utils.ballistics.CurrentShot;
import com.rmsftc.utils.ballistics.ShotComparison;

CurrentShot current = CurrentShot.velocityAndHeading(
        currentInchesPerSecond, robotPose.heading());
ShotComparison comparison = shadow.observe(
        robotPose, robotVelocity, GOAL_X, GOAL_Y, current);

// Your existing aim/spin code goes here, untouched.
// Shadow mode has driven nothing.
telemetry.addLine(comparison.summary());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ballistics.CurrentShot
import com.rmsftc.utils.ballistics.isMatch

val current = CurrentShot.velocityAndHeading(
    currentCommandedInchesPerSecond, robotPose.heading())
val comparison = shadow.observe(robotPose, robotVelocity, 132.0, 132.0, current)

// Your existing aim/spin code goes here, untouched.
// Shadow mode has driven nothing.
telemetry.addLine(
    if (comparison.isMatch) "shadow: solver agrees (${comparison.summary()})"
    else "shadow: solver differs (${comparison.summary()})")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Each loop it logs the delta (a throttled MATCH/DIFF line plus numeric series for graphing) and accumulates statistics. One trap: calibrate the velocity scale against the same ticks-to-inches conversion you feed in, or the delta measures your units, not the physics.

## Step 3: Read the evidence, then decide

After a practice session, `shadow.stats()` is the verdict. If the solver matches your scoring shots within tolerance, it has earned a try at driving — solve directly with `ProjectileShooterSolver`, which returns distance, velocity, angle, heading, time of flight, apex, entry angle, aim point, and lead offset, or an infeasible result with its reason. If the velocity delta is a consistent percentage, fold it into `velocityScale` and shadow again. If it disagrees in a way that grows with distance or speed, your measured heights, angle, or offset are probably off — re-measure before tuning anything else.

The solver models a vacuum projectile (no air drag); the velocity scale is where real-world losses get absorbed, which is exactly why the shadow step comes first.
