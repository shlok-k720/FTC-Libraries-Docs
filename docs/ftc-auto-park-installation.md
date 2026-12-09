---
layout: page
library: ftc-auto-park
topic: installation
permalink: /docs/ftc-auto-park/installation/
title: Installation
description: Add FtcAutoPark to your FTC project.
---

> **Not released yet.** There is no `v0.1.0` release to download, so the lines below will not work yet. They will work once the release is published. You can check the [tags](https://github.com/shlok-k720/FtcAutoPark/tags), [releases](https://github.com/shlok-k720/FtcAutoPark/releases), and [JitPack builds](https://jitpack.io/#shlok-k720/FtcAutoPark) to see if it is out. Until then, you can only run the library from its source code, explained at the end of this page.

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

Two things you do **not** need to add:

- Pedro Pathing comes with the library (version 3.0.2). Do not add the Dairy Foundation download location for it — that is for a different library.
- The FTC SDK is already in your robot project.

## Step 3: Sync

Click **Sync Now** in the blue banner at the top of Android Studio, or click the Gradle elephant icon in the top right corner. Wait for it to finish.

That's it. If the sync ends with no red errors, it worked. Next, [plan your first route]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}).

## Running it from source instead

Until the release is out, you can run the library's own tests from its source code:

1. Clone the [FtcAutoPark repository](https://github.com/shlok-k720/FtcAutoPark) and open it in Android Studio. You need JDK 17 and Android SDK 34 installed.
2. Run this command from the project folder:

```sh
./gradlew :core:test :ftc:testDebugUnitTest
```

If the tests pass, the library works on your computer.
