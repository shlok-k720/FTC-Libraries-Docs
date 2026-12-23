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
implementation 'com.github.shlok-k720.BehaviorArchitectures:ftc:v1.4.1'
{% endcapture %}
{% capture kotlin_code %}
implementation("com.github.shlok-k720.BehaviorArchitectures:ftc:v1.4.1")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

This one line brings in everything: state machines, commands, streams, dataflow, actors, GOAP, and behavior trees. It also brings in all of FTCUtils (its `core`, `logger`, `telemetry`, `health`, `power`, and `ftc` parts), so even if your own code uses FTCUtils directly, you do not add a separate FTCUtils line. The one exception is FTCUtils `test-utils`, used only in tests: add that yourself as `testImplementation` if you want it.

If you only want one part, each part is also its own download. Replace `:ftc` with one of these names: `:cmd1` (commands), `:cmd2` (streams and auto scripts), `:fsm` (state machines), `:behaviorTrees`, `:dataflow`, `:actors`, or `:goap`. For example, `com.github.shlok-k720.BehaviorArchitectures:cmd2:v1.4.1`. Most teams should just use `:ftc`.

## Step 3: Sync

Click **Sync Now** in the blue banner at the top of Android Studio, or click the Gradle elephant icon in the top right corner. Wait for it to finish.

That's it. You have now installed BehaviorArchitectures. If the sync ends with no red errors, it worked.

## One thing to know

Use version `v1.4.1`, as shown above. In this version the command classes are in the package `com.rmsftc.cmd1`, the stream, dataflow, actor, and GOAP modules are included, and it brings in FTCUtils `v0.4.0` for you — you do not add FTCUtils separately for this library.

Next, [run your first state machine]({{ '/docs/behavior-architectures/quick-start/' | relative_url }}).
