---
layout: page
library: ftc-auto-park
topic: installation
permalink: /docs/ftc-auto-park/installation/
title: Installation
description: Add FtcAutoPark to your FTC project.
---

> **Version `v0.3.2` was released on December 22, 2026,** and JitPack (the download service) builds and serves it.

## Step 1: Add the download location

Open `build.dependencies.gradle` and add this line inside the `repositories { }` block:

{% capture java_code %}
maven { url 'https://jitpack.io' }
{% endcapture %}
{% capture kotlin_code %}
maven { url = uri("https://jitpack.io") }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

## Step 2: Add the library

Open `TeamCode/build.gradle` and add this line inside the `dependencies { }` block:

{% capture java_code %}
implementation 'com.github.shlok-k720.FtcAutoPark:ftc:v0.3.2'
{% endcapture %}
{% capture kotlin_code %}
implementation("com.github.shlok-k720.FtcAutoPark:ftc:v0.3.2")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

This one line brings in everything, including the part that plans routes. It also brings in FTCUtils' `:logger` part (version `v0.4.0`) for logging, because the `:core` part exposes it in its public API (`api`) — you do not add it separately.

Note the version is written `v0.3.2`, with a `v` in front of it. (The first release, `0.1.0`, had no `v`.) Copy it exactly.

The library has two parts:

- **`:ftc`** — the Pedro Pathing connection (`AutoPark`, `BiobuzzPark`, the converters), plus everything in `:core`. This is the line above, and what most teams want.
- **`:core`** — only the route planning: parking, leaving, target, and ball planners, in waypoints, with no Pedro Pathing and no FTC SDK. Install it alone with `com.github.shlok-k720.FtcAutoPark:core:v0.3.2` if you do not use Pedro, or for tests and simulators that run on a computer.

Do not add both lines. `:ftc` already includes `:core`, and adding both can pull in two copies at different versions if you later change one and forget the other.

What comes with it, so you do not add these yourself:

- Pedro Pathing 3.0.2 (with `:ftc`).
- FTCUtils `:logger` `v0.4.0`, for logging. The `:core` part exposes it in its public API, so it arrives automatically with either line.
- JTS 1.20.0, the geometry library behind `Obstacle`. Its types appear in the public API, so it also arrives automatically.
- The Kotlin standard library, which the library's Kotlin parts need. Your FTC project already has it.

Two things you do **not** need to add:

- Pedro Pathing comes with the library (version 3.0.2). Do not add the Dairy Foundation download location for it — that is for a different library. Do not add `maven.pedropathing.com` either; that address no longer works. Pedro comes from Maven Central, which your project already has.
- The FTC SDK is already in your robot project. The library does not bundle it.

## Step 3: Sync

Click **Sync Now** in the blue banner at the top of Android Studio, or click the Gradle elephant icon in the top right corner. Wait for it to finish.

That's it. If the sync ends with no red errors, it worked.

## Running it from source instead

You can also run the library's own tests from its source code. Do this if the JitPack download in Step 3 fails, or if you want to read how the library works:

1. Clone the [FtcAutoPark repository](https://github.com/shlok-k720/FtcAutoPark) and open it in Android Studio. You need JDK 17 and Android SDK 34 installed.
2. Run this command from the project folder:

```sh
./gradlew :core:test :ftc:testDebugUnitTest
```

If the tests pass, the library works on your computer.

Next, [plan your first route]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}).
