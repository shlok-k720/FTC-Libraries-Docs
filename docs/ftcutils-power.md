---
layout: page
library: ftcutils
topic: power
permalink: /docs/ftcutils/power/
title: Power and loop budget
description: Brownout protection, a current budget shared by priority, and loop timing.
---

The `:power` module watches the battery and the loop clock, and helps you spend both wisely. It never touches hardware directly — you hand it suppliers and small functions, like the [health]({{ '/docs/ftcutils/health/' | relative_url }}) module.

## Words first

- A **brownout** is the battery voltage sagging so low under load that hubs or the phone reset. The detector reports NORMAL, WARNING, or CRITICAL, and each state has a **derate factor** — a multiplier that scales power down before the sag becomes a reset.
- The **current budget** is a fixed number of amps shared between mechanisms. Each consumer has a **priority**: CRITICAL is fed first, SHEDDABLE is cut first. When the total request is too big, low-priority mechanisms get scaled down instead of everything browning out together.
- The **loop profiler** times named sections of your loop and the whole loop period, so "the loop feels slow" becomes a number.
- The **hardware scheduler** spreads reads and writes across loops — encoders every loop, IMU every 2, color sensor every 5 — with caps so one loop never does everything at once. Extra work is deferred to a later loop, not dropped.

> **Tune the defaults on your robot.** The starting values — warn at **11.5 V**, critical at **10.5 V**, an **18 A** budget — are starting points, not recommendations. Your battery, wiring, and motors decide the right numbers; measure voltage sag under real load before trusting them in a match.

## Step 1: Wire it once

{% capture java_code %}
import com.rmsftc.utils.power.CurrentPriority;
import com.rmsftc.utils.power.PowerSystem;

PowerSystem power = PowerSystem.builder()
        .voltageSupplier(() -> batteryVolts)
        .brownout(11.5, 10.5)              // warn / critical volts: tune these
        .reserveAmps(1.0)
        .consumer("drive", CurrentPriority.CRITICAL, 12.0)
        .consumerWithFloor("shooter", CurrentPriority.HIGH, 1.5)
        .consumer("intake", CurrentPriority.NORMAL)
        .consumer("leds", CurrentPriority.SHEDDABLE)
        .read("encoders", () -> encoderTicks++)
        .read("imu", 2, () -> { /* imu.update() */ })
        .read("color", 5, () -> { /* color.update() */ })
        .maxTasksPerLoop(4)
        .loopBudgetMillis(20)
        .onBrownout(event -> telemetry.addLine(event.line()))
        .build();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.power.powerSystem

val power = powerSystem {
    voltage { batteryVolts }
    brownout(11.5, 10.5)                   // warn / critical volts: tune these
    reserveAmps = 1.0
    loopBudgetMillis = 20.0
    maxTasksPerLoop = 4
    critical("drive", maxAmps = 12.0)
    high("shooter", minAmps = 1.5)
    consumer("intake")
    sheddable("leds")
    read("encoders") { encoderTicks++ }
    read("imu", every = 2) { /* imu.update() */ }
    read("color", every = 5) { /* color.update() */ }
    onBrownout { telemetry.addLine(it.line()) }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A consumer with a **floor** (`consumerWithFloor`, Kotlin `minAmps`) is guaranteed that many amps before the rest is shared out; a cap (`12.0` above, Kotlin `maxAmps`) is the most it may take. The reserve is amps kept back from the budget entirely.

## Step 2: Run each loop inside `runLoop`

`runLoop` takes the battery sample, derates the budget if voltage is sagging, runs the hardware tasks that are due, times the loop, runs your code, and flushes queued hardware writes (see [hardware caching]({{ '/docs/ftcutils/hardware-caching/' | relative_url }})).

{% capture java_code %}
power.runLoop(() -> {
    power.measure("drive-math", () -> {
        // ... follower / PID math ...
    });
    // Ask for amps: name, wanted power, amps at full power.
    power.requestPower("drive", wantDrive, 9.6)
            .requestPower("shooter", wantShooter, 6.0)
            .requestPower("intake", wantIntake, 4.0)
            .request("leds", 0.5)
            .allocate();
    shooterPower = power.applyToPower("shooter", wantShooter);
    intakePower = power.applyToPower("intake", wantIntake);
});
telemetry.addLine(power.summary());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.power.measured

power.runLoop {
    power.measured("drive-math") {
        // ... follower / PID math ...
    }
    // Ask for amps: name, wanted power, amps at full power.
    power.requestPower("drive", wantDrive, 9.6)
        .requestPower("shooter", wantShooter, 6.0)
        .requestPower("intake", wantIntake, 4.0)
        .request("leds", 0.5)
        .allocate()
    shooterPower = power.applyToPower("shooter", wantShooter)
    intakePower = power.applyToPower("intake", wantIntake)
}
telemetry.addLine(power.summary())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`applyToPower` returns the wanted power scaled by whatever the budget granted — full power when there is room, less when the battery or budget says no. The amps-at-full-power numbers are estimates you supply per mechanism; measure them if you can.

## The dashboard pages

Add `new PowerPage()` and `new LoopSchedulerPage()` to the [dashboard]({{ '/docs/ftcutils/dashboard/' | relative_url }}) to see brownout state and history, the current allocation, profiler sections, loop timing, and per-task schedule stats (with enable/disable for pit diagnosis). The pages display your thresholds and reset statistics only — changing thresholds stays a robot-code decision.

Next: [hardware caching]({{ '/docs/ftcutils/hardware-caching/' | relative_url }}) — queue motor and servo writes so unchanged values never reach the bus.
