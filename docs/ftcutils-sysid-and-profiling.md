---
layout: page
library: ftcutils
topic: sysid-and-profiling
permalink: /docs/ftcutils/sysid-and-profiling/
title: SysId and motion profiling
description: Measure a mechanism's feedforward gains instead of guessing, then move it smoothly.
---

Two helpers that go together. **SysId** (short for system identification) measures your mechanism so you stop guessing its numbers. **Motion profiling** plans a smooth move — speed up gently, cruise, slow down gently — instead of slamming to full power.

## Words first

- A **feedforward gain** is a number that predicts how much power a mechanism needs. `kS` is the power to just start moving, `kV` is the extra power per unit of speed, and `kA` is the extra power per unit of acceleration. `kG` is an optional extra for fighting gravity, like on a lift or arm.
- **Characterization** means running tests on the real mechanism and fitting those numbers to what it actually did.
- A **profile** is the planned speed at every moment of a move. A trapezoid profile speeds up at a steady rate, cruises, then slows down. An S-curve profile also limits **jerk** — how fast the acceleration itself changes — so the start and stop feel softer.

## Step 1: Make a runner, with safety limits

SysId drives your mechanism by itself, so the limits are not optional decoration. Give it the position bounds it must stay inside (in encoder ticks here) and a power cap. Bounds are required unless you explicitly waive them for a free-spinning mechanism like a flywheel. Every loop tick it also enforces timeouts, a velocity cap, stall detection, and a loop watchdog, and cuts power at once if anything is violated.

{% capture java_code %}
import com.rmsftc.utils.control.sysid.SysIdConfig;
import com.rmsftc.utils.control.sysid.SysIdRunner;
import com.rmsftc.utils.ftc.sysid.ActuatorSysIdMechanism;

// liftMotor is a MotorEx (any Actuator works).
SysIdRunner runner = ActuatorSysIdMechanism.runner(liftMotor,
        SysIdConfig.builder().positionBounds(0, 3000).maxPower(0.6).build());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.control.sysid.sysIdConfig
import com.rmsftc.utils.ftc.sysid.sysIdRunner

// liftMotor is a MotorEx (any Actuator works).
val runner = liftMotor.sysIdRunner(sysIdConfig {
    positionBounds(0.0, 3000.0)
    maxPower(0.6)
})
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Run the tests

There are two test kinds, each run in both directions. A **quasistatic** test ramps power up slowly. A **dynamic** test steps straight to a power. Start them, then tick the runner every loop with your loop time in seconds — nothing moves until you tick it.

{% capture java_code %}
runner.startAll();              // both kinds, both directions
// in your loop:
runner.update(dtSeconds);
if (!runner.isRunning()) {
    // tests are done; runner.getState() says how they ended
}
{% endcapture %}
{% capture kotlin_code %}
runner.startAll()               // both kinds, both directions
// in your loop:
runner.update(dtSeconds)
if (!runner.isRunning()) {
    // tests are done; runner.getState() says how they ended
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Call `runner.abort()` any time to cut power and stop. You can also run the tests from the browser instead: add `new SysIdPage(runner)` to the [dashboard]({{ '/docs/ftcutils/dashboard/' | relative_url }}) and start, abort, fit, and copy constants from the page. Your loop must still tick `runner.update(dt)` — the page warns you when no loop is ticking. Anyone who can reach the page can drive the mechanism within your safety limits, so keep it to the pit, like the rest of the dashboard.

## Step 3: Fit the gains and use them

`analyze()` fits `power = kS·sign(speed) + kV·speed + kA·acceleration` (plus `kG` if you ask for a gravity term) to the logged samples.

{% capture java_code %}
import com.rmsftc.utils.control.sysid.SysIdResult;

SysIdResult result = runner.analyze();
telemetry.addData("kS", result.getKS());
telemetry.addData("kV", result.getKV());
telemetry.addData("fit R2", result.getRSquared()); // 1.0 is perfect
result.applyTo(velocityController); // or a position/profiled controller
{% endcapture %}
{% capture kotlin_code %}
val result = runner.analyze()
telemetry.addData("kS", result.getKS())
telemetry.addData("kV", result.getKV())
telemetry.addData("fit R2", result.getRSquared()) // 1.0 is perfect
result.applyTo(velocityController) // or a position/profiled controller
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Read the warnings on the result (`result.getWarnings()`) before trusting the numbers — they flag things like too few samples or a poor fit. The gains are in **power units** (the same -1 to 1 your controllers output), which is what the controllers want. If you need volts instead, `kSVolts()` / `kVVolts()` / `kAVolts()` convert at the nominal voltage. The dashboard page also gives you paste-ready Java and Kotlin constants, so you can hard-code the measured numbers and delete the test code.

## Step 4: Move smoothly with a profile

A profiled controller follows a profile to a goal position, using the `kS`/`kV`/`kA` you just measured as feedforward. The constraints say how fast it may go: max velocity, max acceleration, and (for S-curve) max jerk, in your position unit per second.

{% capture java_code %}
import com.rmsftc.utils.control.profile.ProfileConstraints;
import com.rmsftc.utils.control.profile.ProfileType;
import com.rmsftc.utils.ftc.hardware.ProfiledActuatorController;

// 2000 ticks/sec, 8000 ticks/sec^2, 60000 ticks/sec^3
ProfiledActuatorController lift = new ProfiledActuatorController(
        liftMotor, ProfileConstraints.of(2000, 8000, 60000),
        ProfileType.S_CURVE);
result.applyTo(lift.getController()); // measured kS/kV/kA

lift.setGoal(3000);                   // ticks; clamped to motor limits
// in your loop:
lift.update(dtSeconds);
if (lift.atGoal(20)) { /* within 20 ticks */ }
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.control.profile.ProfileConstraints
import com.rmsftc.utils.control.profile.ProfileType
import com.rmsftc.utils.ftc.sysid.profiledController

// 2000 ticks/sec, 8000 ticks/sec^2, 60000 ticks/sec^3
val lift = liftMotor.profiledController(
    ProfileConstraints.of(2000.0, 8000.0, 60000.0), ProfileType.S_CURVE) {
    it.kS.set(0.05)          // measured kS/kV/kA go here
    it.kV.set(1.0 / 2800)
}

lift.setGoal(3000.0)         // ticks; clamped to motor limits
// in your loop:
lift.update(dtSeconds)
if (lift.atGoal(20.0)) { /* within 20 ticks */ }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use `ProfileType.TRAPEZOID` if you do not want the jerk limit. Moving starts are handled for you: starting toward the goal, away from it, or too fast to stop (it overshoots, stops, and comes back) all plan correctly. You can also use a profile on its own — `TrapezoidProfile` / `SCurveProfile` give you the planned position and speed at any time — and constraints can be unit-typed (`AccelerationUnit`, `JerkUnit`) if you would rather write RPM per second than ticks.

Want to practice without hardware? `SimulatedMotor` is a fake mechanism with known gains, so you can check that SysId finds the numbers you put in.
