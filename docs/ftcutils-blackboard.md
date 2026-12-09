---
layout: page
library: ftcutils
topic: blackboard
permalink: /docs/ftcutils/blackboard/
title: Shared values
description: Store a value in one place so other code can read it.
---

A blackboard is a shared place to store values. One part of your code writes a value under a name. Another part reads it back using the same name. Neither part needs to know about the other.

For example, your intake code can write `"ready"` when it has a ball, and your shooter code can read `"ready"` to decide whether to fire.

## Step 1: Make a blackboard

Make one, and give the same one to every part of your code that needs to share values:

{% capture java_code %}
import com.rmsftc.utils.blackboard.Blackboard;

Blackboard board = new Blackboard();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.blackboard.Blackboard

val board = Blackboard()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Write a value

{% capture java_code %}
board.set("ready", true);
{% endcapture %}
{% capture kotlin_code %}
board.set("ready", true)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 3: Read it back

{% capture java_code %}
boolean ready = board.getOrDefault("ready", Boolean.class, false);
{% endcapture %}
{% capture kotlin_code %}
val ready = board.getOrDefault("ready", Boolean::class.java, false)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The last number, `false`, is what you get back if nobody has written `"ready"` yet. Always give a default like this, so your code works before the first write.

One thing to know: `getOrDefault` also saves that default into the board. If you only want to look, without saving anything, use `getIfPresent` instead. It gives you back `null` if the value is not there.

## Use one type per name

Each name should always hold the same type of value. If you write a `Double` under `"speed"`, do not later read it as an `Integer`. That throws an error.

You can check whether a value exists yet:

{% capture java_code %}
if (board.has("ready")) {
    // someone has written it
}
{% endcapture %}
{% capture kotlin_code %}
if (board.has("ready")) {
    // someone has written it
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Run code when a value changes

You can ask to be told when a value changes:

{% capture java_code %}
board.registerCallback("ready", (key, value) -> telemetry.addData("Ready", value));
{% endcapture %}
{% capture kotlin_code %}
board.registerCallback("ready") { key, value -> telemetry.addData("Ready", value) }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Now every time someone writes `"ready"`, that line runs with the new value.

## Clear values between runs

{% capture java_code %}
board.clearAll();
{% endcapture %}
{% capture kotlin_code %}
board.clearAll()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This removes every value. Call it when a new run starts, so old values from the last run do not leak into this one.

Next, learn how to [run motors and a mecanum drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }}).
