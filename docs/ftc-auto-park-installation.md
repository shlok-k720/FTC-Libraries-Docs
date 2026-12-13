---
layout: page
library: ftc-auto-park
topic: installation
permalink: /docs/ftc-auto-park/installation/
title: Installation
description: Add FtcAutoPark to your FTC project.
---

> **Version `0.1.0` was released on December 11, 2026.** One warning: we have not yet confirmed that JitPack (the download service) can build and serve it, so the sync in Step 3 might fail to download the library. If it does, check the [JitPack builds](https://jitpack.io/#shlok-k720/FtcAutoPark) page, and use the source-code option at the end of this page until the download works.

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
implementation 'com.github.shlok-k720.FtcAutoPark:ftc:0.1.0'
{% endcapture %}
{% capture kotlin_code %}
implementation("com.github.shlok-k720.FtcAutoPark:ftc:0.1.0")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

This one line brings in everything, including the part that plans routes. You do not need to add anything else.

Note the version is written `0.1.0`, with no `v` in front of it. That is different from the other libraries on this site, so copy it exactly.

If you only want the route-planning part, without the Pedro Pathing connection, you can install just that part instead: `com.github.shlok-k720.FtcAutoPark:core:0.1.0`. Most teams want `:ftc` above, which includes `:core`.

Two things you do **not** need to add:

- Pedro Pathing comes with the library (version 3.0.2). Do not add the Dairy Foundation download location for it — that is for a different library.
- The FTC SDK is already in your robot project.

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
