---
layout: page
library: ftcutils
topic: hardware-caching
permalink: /docs/ftcutils/hardware-caching/
title: Hardware caching
description: Queue motor and servo writes, skip unchanged values, and read sensors in one bulk packet.
---

Every `setPower` and sensor read is a trip over the hub bus, and bus trips are loop time. This page covers the Photon-style caching in the `:power` module — ideas researched against PhotonCore (the SolversLib `photon` library) — in two halves: **write coalescing** for outputs and **bulk-read caching** for inputs.

## Words first

- **Coalescing** means collecting writes during the loop and sending each one once, at the end. If your code sets the same motor three times in one loop, only the last value is sent — the first two never reach the bus.
- The **cache tolerance** is how much a value must change before it is worth sending. A servo asked for 0.500 then 0.501 does not need a bus trip for that.
- A **bulk read** is one packet from a hub containing many sensor values at once, instead of asking for each one separately.

## Step 1: Register writes, queue instead of writing

Register each motor and servo once, with the hub it is on. Then queue values during the loop; `runLoop` flushes them once at the end (or call `power.flushWrites()` yourself).

{% capture java_code %}
// in the PowerSystem builder:
.motor("drive", "control", v -> drivePower = v)   // real code: flMotor::setPower
.servo("claw", "expansion", 0.002, 50, v -> servoPosition = v)
.parallelize(true, false) // motors yes, servos no — see the warning below

// in your loop, instead of writing directly:
power.queueScaled("drive", wantDrive).queue("claw", 0.5);
{% endcapture %}
{% capture kotlin_code %}
// in the powerSystem { } block:
motor("drive", hub = "control") { drivePower = it } // real code: flMotor::setPower
servo("claw", hub = "expansion", tolerance = 0.002,
    maxRefreshHz = 50.0) { servoPosition = it }
parallelize(servos = false) // see the warning below

// in your loop, instead of writing directly:
power.queueScaled("drive", wantDrive).queue("claw", 0.5)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The servo line above sets a tolerance of 0.002 and a **refresh cap** of 50 sends per second; a write held back by the cap is deferred to a later flush, never dropped. Two safety rules are built in: an exact zero always writes for motors and continuous servos (stopping is never skipped as "close enough"), and a non-finite value (`NaN`, infinity) never writes. `queueScaled` applies the [current budget]({{ '/docs/ftcutils/power/' | relative_url }}) scaling for you. Flush stats count the suppressed writes and estimate the bus time saved, so you can see whether it is helping.

> **Warning — parallel servos:** flushing different hubs at the same time is what `parallelize` turns on (Photon calls the servo switch `PARALLELIZE_SERVOS`). **Turn servo parallelizing off if you use a REV Servo Hub or Servo Power Module** — that is why both examples above pass `false` for servos. Writes within one hub always stay in order either way.

> **What was deliberately not borrowed:** PhotonCore also skips waiting for Lynx write acknowledgements. FTCUtils does **not** do that. It needs SDK internals (reflection into code that can change under you) and USB hub-to-hub cabling instead of RS485. The savings on this page use only public APIs.

## Step 2: Read sensors from one bulk packet

Register the reads you want, install the hub wiring once, then refresh at the top of the loop. After that, each registered read is served from the snapshot — free.

{% capture java_code %}
import com.rmsftc.utils.ftc.hardware.LynxBulkCache;

// once, at init: hubs go to manual bulk caching
LynxBulkCache bulk = LynxBulkCache.install(hardwareMap, power);
BulkReadCache.CachedValue<Integer> fl =
        power.bulkReads().register("fl", flMotor::getCurrentPosition);

// top of every loop:
power.bulkReads().refresh(); // one bulk packet per hub
int ticks = fl.get();        // free: served from the snapshot

// at stop, if you want the SDK default back:
bulk.restoreAuto();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.hardware.LynxBulkCache

// once, at init: hubs go to manual bulk caching
val bulk = LynxBulkCache.install(hardwareMap, power)
val fl = power.bulkReads().register("fl") { flMotor.currentPosition }

// top of every loop:
power.bulkReads().refresh() // one bulk packet per hub
val ticks = fl.get()        // free: served from the snapshot

// at stop, if you want the SDK default back:
bulk.restoreAuto()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Manual refresh is the default, so you always know how old a reading is; an auto-when-stale mode exists if you would rather it refresh itself. Note the trade: after `install`, hub reads return the last snapshot until the next `refresh()` — if some other code reads a sensor directly and expects it live, refresh first or read it through the cache.

The write side on its own is `WriteCoalescer` (package `com.rmsftc.utils.power.caching`) and the read side is `BulkReadCache`, if you want them without the rest of [power]({{ '/docs/ftcutils/power/' | relative_url }}): `power.writes()` and `power.bulkReads()` hand you the ones already wired in.
