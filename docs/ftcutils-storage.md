---
layout: page
library: ftcutils
topic: storage
permalink: /docs/ftcutils/storage/
title: Saving settings
description: Save a setting so it is still there next run.
---

Storage saves values on the robot so they are still there next time. Turn the robot off and on again, and the saved value is still there.

Use it for settings, like whether you are in practice mode. Do not use it for match state that should start fresh every run — a saved value from the last match will still be there in the next one.

## Step 1: Make a storage

Put this where you set up your OpMode:

{% capture java_code %}
import com.rmsftc.utils.ftc.utils.Storage;

Storage storage = new Storage(hardwareMap);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.utils.Storage

val storage = Storage(hardwareMap)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Read a value

{% capture java_code %}
boolean practiceMode = storage.getBoolean("practice_mode", false);
{% endcapture %}
{% capture kotlin_code %}
val practiceMode = storage.getBoolean("practice_mode", false)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The first part is the name of the setting. The second part, `false`, is the default: what you get back if the setting has never been saved. Always give a default, so the first run works.

There are matching methods for other types: `getString`, `getInt`, `getLong`, `getDouble`, and `getFloat`. Each one takes a name and a default.

## Step 3: Save a value

{% capture java_code %}
import com.rmsftc.utils.ftc.utils.Value;

storage.set("practice_mode", Value.BOOLEAN, true);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.utils.Value

storage.set("practice_mode", Value.BOOLEAN, true)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The middle part says what type of value you are saving. Use `Value.BOOLEAN` for true/false, `Value.DOUBLE` for a decimal number, `Value.INT` for a whole number, and `Value.STRING` for text.

Next time the robot runs, `getBoolean("practice_mode", false)` gives back `true`.

## Check and remove

{% capture java_code %}
boolean exists = storage.has("practice_mode");
storage.remove("practice_mode");
{% endcapture %}
{% capture kotlin_code %}
val exists = storage.has("practice_mode")
storage.remove("practice_mode")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`has` tells you whether a setting has been saved. `remove` deletes it, so the next read gives you the default again.

## One warning

Saving happens in the background. If the app is killed right after you save, the value might not have landed yet. Save settings early, not at the last moment.

Next, learn how to [log messages]({{ '/docs/ftcutils/logging/' | relative_url }}) so you can see what the robot did.
