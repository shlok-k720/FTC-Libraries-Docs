---
layout: page
library: ftc-auto-park
topic: installation
permalink: /docs/ftc-auto-park/installation/
title: Installation
description: Check publication status and run the planner from source.
toc:
  - title: Run the source build
    anchor: run-the-source-build
  - title: Add a published artifact
    anchor: add-a-published-artifact
---

> **Publication status (verified 2026-12-06):** the project's changelog records `0.1.0` and `gradle.properties` sets `VERSION_NAME 0.1.0`, but the GitHub repository has **no tags and no releases** — the `v0.1.0` tag has not been pushed yet. The JitPack coordinates below do **not** resolve until it is. Do not paste a `0.1.0` coordinate into TeamCode assuming it will resolve. Check the upstream [tags](https://github.com/shlok-k720/FtcAutoPark/tags), [releases](https://github.com/shlok-k720/FtcAutoPark/releases), and [JitPack builds](https://jitpack.io/#shlok-k720/FtcAutoPark) first. The Mac Gradle build that would confirm the release is also still open.

## Run the source build

Until a tag exists, run the library from source. Clone the [FtcAutoPark repository](https://github.com/shlok-k720/FtcAutoPark) and open it in Android Studio with JDK 17 (AGP 8.7 requires it) and Android SDK 34 installed. From the library project root:

```sh
./gradlew :core:test :ftc:testDebugUnitTest
```

Use `:core:test` for the JVM planner tests; add `:ftc:testDebugUnitTest` when checking Pedro integration. You can also try the [quick-start example]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) in a test in the source project.

## Add a published artifact

Once a tag is pushed and JitPack has built it, add JitPack to your dependency repositories and use the group `com.github.shlok-k720.FtcAutoPark`:

```kotlin
dependencies {
    implementation("com.github.shlok-k720.FtcAutoPark:core:0.1.0")
    implementation("com.github.shlok-k720.FtcAutoPark:ftc:0.1.0")
}
```

Use `core` for JVM planning and `ftc` in TeamCode for Pedro paths. The `ftc` module's Pedro core dependency (`com.pedropathing:core:3.0.2`) resolves from **Maven Central** — do not add the dairy repository for it; that repository is for Sloth (via Pedro AutoTune / FTCUtils), which this library does not depend on. FTC SDK dependencies come from the consuming robot app: the `ftc` module compiles against FTC SDK 12.0.0 as `compileOnly`, so your robot project must already provide the SDK.

Compare the versions below with your robot project before depending on a release, and [install Pedro for your hardware](https://pedropathing.com/docs/pathing/installation) if it is not already configured.

| Component | Version |
| --- | --- |
| FtcAutoPark `VERSION_NAME` | `0.1.0` (group `com.github.shlok-k720.FtcAutoPark`) |
| Pedro Pathing core | 3.0.2 |
| FTC SDK | 12.0.0 (compileOnly) |
| JTS | 1.20.0 |
| Gradle / AGP / Kotlin / Java | 8.9 / 8.7.0 / 2.1.20 / 1.8 |
| Tests | JUnit 5.10.0 |
| Android | compileSdk 34, minSdk 24 |
