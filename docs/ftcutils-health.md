---
layout: page
library: ftcutils
topic: health
permalink: /docs/ftcutils/health/
title: Health checks
description: A pre-match checklist, a fault list, and monitors that watch the robot while it runs.
---

The `:health` module answers "is the robot OK?" in three ways. A **preflight** checklist runs before the match (battery charged? camera connected?). A **fault registry** is the list of things currently wrong, each with a severity. **Monitors** watch values every loop (loop time, a jammed shooter) and raise or clear faults as conditions come and go.

Health never touches hardware directly. You hand it **suppliers** — small functions that read a value, like `() -> batteryVolts` — so the same code works on the robot, in simulation, and in tests.

## Step 1: Wire it once

Use the shared system, so the [dashboard]({{ '/docs/ftcutils/dashboard/' | relative_url }}) health page shows the same thing. Wire it once per process: registering the same check or monitor name twice throws.

{% capture java_code %}
import com.rmsftc.utils.health.FaultSeverity;
import com.rmsftc.utils.health.HealthSystem;

HealthSystem health = HealthSystem.shared()
        .registerFault("shooter-jam", FaultSeverity.CRITICAL,
                "shooter", "Ball stuck at the ramp")
        .batteryCheck(() -> batteryVolts)
        .booleanCheck("camera", () -> cameraConnected, "not connected")
        .optionalBooleanCheck("leds", () -> ledsConnected, "not connected")
        .batteryMonitor(() -> batteryVolts)
        .loopMonitor()
        .stallMonitor("shooter-stall",
                () -> shooterPower, () -> shooterRpm, 200);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.health.FaultSeverity
import com.rmsftc.utils.health.sharedHealthSystem

val health = sharedHealthSystem {
    fault("shooter-jam", FaultSeverity.CRITICAL, "shooter", "Ball stuck at the ramp")
    preflight {
        batteryVoltage { batteryVolts }
        booleanCheck("camera", failMessage = "not connected") { cameraConnected }
        optionalBooleanCheck("leds", failMessage = "not connected") { ledsConnected }
    }
    monitors {
        batteryVoltage { batteryVolts }
        loopTime()
        stall("shooter-stall", minVelocity = 200.0,
            power = { shooterPower }, velocity = { shooterRpm })
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

An **optional** check warns instead of benching the robot — use it for things like LEDs that should not stop a match. There are also one-line checks for thresholds, ranges, and presence (`HealthChecks`). A check that throws, returns nothing, or reads `NaN` fails by name without hiding the rest of the list, and a disabled check is skipped.

## Step 2: Run preflight at init

{% capture java_code %}
import com.rmsftc.utils.health.PreflightReport;

PreflightReport report = health.runPreflight();
report.problemLines().forEach(line -> telemetry.addLine(line));
telemetry.addData("Ready", report.isReady());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.health.ready

val report = health.runPreflight()
report.problemLines().forEach { telemetry.addLine(it) }
telemetry.addData("Ready", report.isReady) // health.ready works too
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Show the problems to the drive team before the match starts. A failed check also raises a `preflight:<name>` fault, so it shows up in the fault list too.

## Step 3: Tick it every loop

{% capture java_code %}
// in your loop:
telemetry.addData("Health", health.tick());
health.lines().forEach(line -> telemetry.addLine(line));
{% endcapture %}
{% capture kotlin_code %}
// in your loop:
telemetry.addData("Health", health.tick())
health.lines().forEach { telemetry.addLine(it) }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Monitors raise a `monitor:<name>` fault when a condition starts and clear it when the condition ends — a stall monitor fires when power is applied but the mechanism barely moves, the loop monitor tracks average and worst loop time, and a stale-stream monitor catches a sensor that stopped updating. Faults also mirror into the logger's fault list, so existing fault telemetry keeps working.

## The dashboard page

Add `new HealthPage()` to the dashboard to see overall status, the last preflight report, active faults (with an acknowledge button), and live monitor readings, plus a Run-preflight button. There is no clear-faults button on purpose: a fault clears when its condition resolves, not when someone clicks it away.

Health only reports. Deciding what to do about a low battery or a jam — derating power, shedding loads — is the [power]({{ '/docs/ftcutils/power/' | relative_url }}) module's job.
