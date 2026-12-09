---
layout: page
library: behavior-architectures
topic: installation
permalink: /docs/behavior-architectures/installation/
title: Installation
description: Add BehaviorArchitectures to your FTC project.
---

There are two steps: tell Android Studio where to download the library from, then add the library to your project.

## Step 1: Add the download locations

Open `build.dependencies.gradle` and add these two lines inside the `repositories { }` block:

{% capture java_code %}
maven { url 'https://jitpack.io' }
maven { url 'https://repo.dairy.foundation/releases' }
{% endcapture %}
{% capture kotlin_code %}
maven { url = uri("https://jitpack.io") }
maven { url = uri("https://repo.dairy.foundation/releases") }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

## Step 2: Add the library

Open `TeamCode/build.gradle` and add this line inside the `dependencies { }` block:

{% capture java_code %}
implementation 'com.github.shlok-k720.BehaviorArchitectures:ftc:v0.2.4'
{% endcapture %}
{% capture kotlin_code %}
implementation("com.github.shlok-k720.BehaviorArchitectures:ftc:v0.2.4")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

This one line brings in everything: state machines, commands, and behavior trees. You do not need to add anything else.

## Step 3: Sync

Click **Sync Now** in the blue banner at the top of Android Studio, or click the Gradle elephant icon in the top right corner. Wait for it to finish.

That's it. You have now installed BehaviorArchitectures. If the sync ends with no red errors, it worked.

Next, [run your first state machine]({{ '/docs/behavior-architectures/quick-start/' | relative_url }}).

## One thing to know

Use version `v0.2.4`, as shown above. In this version, the command classes are in the package `com.rmsftc.cmdlib`. If you see example code online that imports `com.rmsftc.cmd1`, that code is for a newer version that has not been released yet, and it will not work with `v0.2.4`.
