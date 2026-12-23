---
layout: page
library: ftcutils
topic: installation
permalink: /docs/ftcutils/installation/
title: Installation
description: Add FTCUtils to your FTC project.
---

There are two steps: tell Android Studio where to download the library from, then add the library to your project.

## Step 1: Add the download locations

Open `build.dependencies.gradle` and add these two lines inside the `repositories { }` block. Keep the lines that are already there.

{% capture java_code %}
maven { url 'https://jitpack.io' }
maven { url 'https://repo.dairy.foundation/releases' }
{% endcapture %}
{% capture kotlin_code %}
maven { url = uri("https://jitpack.io") }
maven { url = uri("https://repo.dairy.foundation/releases") }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

The second line is needed because one part of FTCUtils is downloaded from there. If you leave it out, the sync will fail.

## Step 2: Add the library

Open `TeamCode/build.gradle` (or `TeamCode/build.gradle.kts`) and add this line inside the `dependencies { }` block. Pick the tab that matches your file:

{% capture java_code %}
implementation 'com.github.shlok-k720.FTCUtils:ftc:v0.4.0'
{% endcapture %}
{% capture kotlin_code %}
implementation("com.github.shlok-k720.FTCUtils:ftc:v0.4.0")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

This one line brings in everything: the math and control helpers, the menus and logging, the motor helpers, and the `:health` and `:power` modules (health checks, brownout and current budgeting, hardware caching). You do not need to add anything else.


## Step 3: Sync

Click **Sync Now** in the blue banner at the top of Android Studio, or click the Gradle elephant icon in the top right corner. Wait for it to finish.

That's it. You have now installed FTCUtils. If the sync ends with no red errors, it worked.

Next, [run the quick start]({{ '/docs/ftcutils/quick-start/' | relative_url }}) to check the library works in your code.

## If you only want part of it

Most teams should use the line above. It is the simplest choice.

If you are writing code that runs without the robot, like a test on your computer, you can add only the math and control helpers instead:

{% capture java_code %}
implementation 'com.github.shlok-k720.FTCUtils:core:v0.4.0'
{% endcapture %}
{% capture kotlin_code %}
implementation("com.github.shlok-k720.FTCUtils:core:v0.4.0")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

Add this line as well if you also want the menus and logging helpers without the robot:

{% capture java_code %}
implementation 'com.github.shlok-k720.FTCUtils:telemetry:v0.4.0'
{% endcapture %}
{% capture kotlin_code %}
implementation("com.github.shlok-k720.FTCUtils:telemetry:v0.4.0")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

Do not add these lines on top of the first one. The first line already includes them.

If you only want health or power without the robot parts — for a test on your computer, say — each is also its own download: `com.github.shlok-k720.FTCUtils:health:v0.4.0` and `com.github.shlok-k720.FTCUtils:power:v0.4.0`. Do not add them on top of `:ftc`; it already includes them.
