---
layout: page
library: ftcutils
topic: installation
permalink: /docs/ftcutils/installation/
title: Installation
description: Add FTCUtils to TeamCode or a standalone JVM module.
toc:
  - title: Configure repositories
    anchor: configure-repositories
  - title: Select an artifact
    anchor: select-an-artifact
---

## Configure repositories

In the repository block your project uses to resolve dependencies, add JitPack. For the `ftc` artifact, also add the Dairy Foundation repository, which hosts its Sloth dependency. Keep your existing `google()` and `mavenCentral()` entries.

```groovy
maven { url 'https://jitpack.io' }
maven { url 'https://repo.dairy.foundation/releases' }
```

The Dairy repository is needed because the `ftc` artifact depends on frozenmilk Sloth 0.3.2, which is published on `repo.dairy.foundation`, not on Maven Central or JitPack. If you only use `core` or `telemetry`, the Dairy entry is unnecessary — neither of those modules depends on Sloth — but keeping it is harmless.

## Select an artifact

Pick **one** artifact based on the [module you need]({{ '/docs/ftcutils/modules/' | relative_url }}). This TeamCode example requests the `ftc` artifact at the `v0.1.3` source tag:

```groovy
dependencies {
    implementation 'com.github.shlok-k720.FTCUtils:ftc:v0.1.3'
}
```

For Kotlin Gradle, use `implementation("com.github.shlok-k720.FTCUtils:ftc:v0.1.3")` in `dependencies`. The corresponding standalone module names are `core` and `telemetry`. Check the [JitPack build](https://jitpack.io/#shlok-k720/FTCUtils) before relying on a tag; if the artifact is unavailable, build from the matching source rather than changing only the version string.

All three coordinates share the group `com.github.shlok-k720.FTCUtils` (from the repository's `gradle.properties`: `GROUP=com.github.shlok-k720.FTCUtils`, `VERSION_NAME=0.1.3`). The full coordinates at `v0.1.3` are:

```groovy
dependencies {
    // Robot code: ftc brings in core and telemetry.
    implementation 'com.github.shlok-k720.FTCUtils:ftc:v0.1.3'

    // Pure JVM instead: core alone, or core + telemetry for log sinks and menus.
    implementation 'com.github.shlok-k720.FTCUtils:core:v0.1.3'
    implementation 'com.github.shlok-k720.FTCUtils:telemetry:v0.1.3'
}
```

Pick one of those two blocks, not both — `ftc` already exposes `core` and `telemetry` as API dependencies. All four published tags (`v0.1.0`–`v0.1.3`) report `ok` on JitPack, and the `v0.1.3` artifacts were verified downloadable (the `ftc` AAR and the `core` JAR both return HTTP 200). JitPack also accepts the bare version `0.1.3` for these artifacts, but the `v`-prefixed tag is the form used in the upstream documentation.

The tagged FTC wrapper compiles against FTC SDK 12.0.0; the robot app supplies the SDK. If you use [Pedro-backed geometry]({{ '/docs/ftcutils/geometry/' | relative_url }}), supply compatible Pedro Pathing separately. Sync Gradle and build before trying the [quick start]({{ '/docs/ftcutils/quick-start/' | relative_url }}).

## What the build expects

- **Java 8.** All three modules target Java 8 (`sourceCompatibility` / `targetCompatibility` 1.8, Kotlin `jvmTarget` 1.8), so the artifacts work with the FTC SDK's Java 8 toolchain.
- **Kotlin 2.1.20.** The Kotlin standard library is an `api` dependency of every module, so it is visible to consumers automatically.
- **Pedro core 3.0.2 (`compileOnly`).** Only needed if you use the geometry types; declare it yourself, as your robot app already does.
- **FTC SDK 12.0.0 (`compileOnly`, `ftc` module only).** Supplied by the robot app at runtime.
