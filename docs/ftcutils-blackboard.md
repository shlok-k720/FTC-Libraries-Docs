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

```java
import com.rmsftc.utils.blackboard.Blackboard;

Blackboard board = new Blackboard();
```

## Step 2: Write a value

```java
board.set("ready", true);
```

## Step 3: Read it back

```java
boolean ready = board.getOrDefault("ready", Boolean.class, false);
```

The last number, `false`, is what you get back if nobody has written `"ready"` yet. Always give a default like this, so your code works before the first write.

One thing to know: `getOrDefault` also saves that default into the board. If you only want to look, without saving anything, use `getIfPresent` instead. It gives you back `null` if the value is not there.

## Use one type per name

Each name should always hold the same type of value. If you write a `Double` under `"speed"`, do not later read it as an `Integer`. That throws an error.

You can check whether a value exists yet:

```java
if (board.has("ready")) {
    // someone has written it
}
```

## Run code when a value changes

You can ask to be told when a value changes:

```java
board.registerCallback("ready", (key, value) -> telemetry.addData("Ready", value));
```

Now every time someone writes `"ready"`, that line runs with the new value.

## Clear values between runs

```java
board.clearAll();
```

This removes every value. Call it when a new run starts, so old values from the last run do not leak into this one.

Next, learn how to [run motors and a mecanum drive]({{ '/docs/ftcutils/motors-and-drive/' | relative_url }}).
