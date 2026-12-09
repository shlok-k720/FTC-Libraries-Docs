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

Next, learn how to [share values between parts of your code]({{ '/docs/ftcutils/blackboard/' | relative_url }}).
