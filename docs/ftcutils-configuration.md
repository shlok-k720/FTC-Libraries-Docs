---
layout: page
library: ftcutils
topic: configuration
permalink: /docs/ftcutils/configuration/
title: Tunable values
description: Numbers you can change while the code is running.
---

Some numbers need tuning: a PID gain, a maximum speed, a wait time. A `Var` holds a number like that so you can change it while the code runs, instead of editing the code and rebuilding every time.

## Make a tunable value

{% capture java_code %}
import com.rmsftc.utils.config.vars.Var;

Var<Double> kP = new Var<>(0.1);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.config.vars.Var

val kP = Var<Double>(0.1)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Read it with `get()` and change it with `set()`:

{% capture java_code %}
kP.set(0.15);
double gain = kP.get();
{% endcapture %}
{% capture kotlin_code %}
kP.set(0.15)
val gain = kP.get()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Reject bad values

You can give a value rules. This one must stay between 0 and 1:

{% capture java_code %}
import com.rmsftc.utils.config.vars.Validator;

Var<Double> maxSpeed = new Var<>("Max speed", 0.8, Validator.inRange(0.0, 1.0));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.config.vars.Validator

val maxSpeed = Var<Double>("Max speed", 0.8, Validator.inRange(0.0, 1.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

If code later tries to set it to 2.0, it throws an error instead of quietly accepting a bad number. The starting value is not checked — only later changes are.

Other rules include `Validator.positive()` (must be above 0) and `Validator.nonnegative()` (must be 0 or above).

## Lock a value

If a value must not change during a run, lock it:

{% capture java_code %}
maxSpeed.makeFinal();
{% endcapture %}
{% capture kotlin_code %}
maxSpeed.makeFinal()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Now `set()` throws an error until you unlock it with `makeMutable()`.

## Change a value for a while, then put it back

Sometimes you want a temporary change, like slowing down for one part of autonomous:

{% capture java_code %}
Modifier<Double> slow = maxSpeed.at(0.4);
slow.apply();   // maxSpeed is now 0.4
slow.revert();  // back to what it was before
{% endcapture %}
{% capture kotlin_code %}
val slow: Modifier<Double> = maxSpeed.at(0.4)
slow.apply()   // maxSpeed is now 0.4
slow.revert()  // back to what it was before
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Settings with defaults

`PidConfig` and `LimiterConfig` are ready-made groups of settings with sensible defaults. You only change the ones you care about:

{% capture java_code %}
import com.rmsftc.utils.control.LimiterConfig;

LimiterConfig config = new LimiterConfig(c -> {
    c.maxRate.set(2.0);
    c.maxOutput.set(0.8);
});
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.control.LimiterConfig

val config = LimiterConfig { c ->
    c.maxRate.set(2.0)
    c.maxOutput.set(0.8)
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

See [Controllers and limiters]({{ '/docs/ftcutils/controllers/' | relative_url }}) for how to use these two.

One warning: these values do not appear on FTC Dashboard by themselves. Giving a `Var` a name does not put it on the dashboard. If you want that, your own code has to send it there.

## Save values so they survive a restart (persistence)

**Persistence** means a tuned value is still there after the robot restarts. Named `Var`s can save through a `VarStorage` — the thing that actually stores them. On the robot that is a file; in simulation or tests it is memory. Swapping between them is one line, and everything else stays the same.

{% capture java_code %}
import com.rmsftc.utils.config.vars.InMemoryVarStorage;
import com.rmsftc.utils.config.vars.VarStorage;
import com.rmsftc.utils.config.vars.VarStorages;
import com.rmsftc.utils.config.vars.Variables;

// once at init, before anything reads the vars:
VarStorage storage;
if (sim) {
    InMemoryVarStorage memory = VarStorages.inMemory();
    memory.seed("Max speed", 0.6, "ftcsim"); // starting values for sim
    storage = memory;
} else {
    storage = VarStorages.file("/sdcard/FIRST/variables.txt");
}
Variables.setStorage(storage);   // <-- the one-line swap
Variables.setAutoSave(true);     // save after every change
Variables.load("boot");          // stored values + history, if any
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.config.vars.Variables
import com.rmsftc.utils.config.vars.kt.fileVarStorage
import com.rmsftc.utils.config.vars.kt.inMemoryVarStorage

// once at init, before anything reads the vars:
val storage = if (sim) {
    inMemoryVarStorage().apply { seed("Max speed", 0.6, "ftcsim") }
} else {
    fileVarStorage("/sdcard/FIRST/variables.txt")
}
Variables.setStorage(storage)    // <-- the one-line swap
Variables.setAutoSave(true)      // save after every change
Variables.load("boot")           // stored values + history, if any
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Only named vars persist, by name. Loading is all-or-nothing: everything is decoded and checked before any var is touched, so a corrupt file cannot half-apply. Unknown or locked names are skipped and reported in the `VarLoadResult`. Numbers, booleans, strings, and enums work out of the box; custom types register a `VarValueCodec`. The file is human-readable and saved atomically (write a temp file, then rename), so a power cut mid-save does not corrupt it. Without auto-save, call `Variables.save()` yourself when you want to keep changes.

## Who changed this? (provenance)

**Provenance** is the history of a value: who changed it, when, from what to what, and where the change came from. Every change is recorded (the last 100 by default). Attribute a set when you make it:

{% capture java_code %}
import com.rmsftc.utils.config.vars.VarChange;
import com.rmsftc.utils.config.vars.VarChangeSource;

maxSpeed.set(0.7, "shlok", VarChangeSource.DASHBOARD);

VarChange<Double> change = maxSpeed.getLastChange();
if (change != null) {
    telemetry.addData("Last change", change.getActor() + " via "
            + change.getSource() + ": " + change.getOldValue()
            + " -> " + change.getNewValue());
}
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.config.vars.kt.lastChange
import com.rmsftc.utils.config.vars.kt.setFromDashboard

maxSpeed.setFromDashboard(0.7, actor = "shlok")

val change = maxSpeed.lastChange
if (change != null) {
    telemetry.addData("Last change",
        "${change.actor} via ${change.source}: ${change.oldValue} -> ${change.newValue}")
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A plain `set()` is recorded as `unknown` / `CODE`. Modifier apply/revert, persistence loads, and provider delegation attribute themselves automatically, and `Variables.runWithProvenance` (Kotlin `withProvenance`) attributes a whole block at once. Setting the same value, or a set that validation rejects, records nothing. The full list is `maxSpeed.getHistory()` (Kotlin `changeHistory`).

## Freeze tuning during a match (match lock)

The **match lock** blocks every `Var.set` — named or unnamed, direct or through a modifier — until it is released, so tuning cannot change under a running match. Reads are fine. Saving stays allowed; loading is blocked.

{% capture java_code %}
import com.rmsftc.utils.config.vars.MatchLockScope;

try (MatchLockScope lock = Variables.acquireMatchLock("opmode", "match")) {
    double speed = maxSpeed.get(); // reads are fine
    // maxSpeed.set(0.5) here would throw MatchLockException.
}
// unlocked again: dashboard tuning works
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.config.vars.kt.withMatchLock

withMatchLock(actor = "opmode", reason = "match") {
    val speed = maxSpeed.get() // reads are fine
    // maxSpeed.set(0.5) here would throw MatchLockException.
}
// unlocked again: dashboard tuning works
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`Variables.lockForMatch(actor, reason)` and `unlockAfterMatch()` are the manual pair if a scope does not fit your OpMode's shape.

Next, learn how to [share values between parts of your code]({{ '/docs/ftcutils/blackboard/' | relative_url }}).
