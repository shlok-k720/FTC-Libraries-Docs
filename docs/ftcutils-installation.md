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

## Select an artifact

Pick **one** artifact based on the [module you need]({{ '/docs/ftcutils/modules/' | relative_url }}). This TeamCode example requests the `ftc` artifact at the `v0.1.3` source tag:

```groovy
dependencies {
    implementation 'com.github.shlok-k720.FTCUtils:ftc:v0.1.3'
}
```

For Kotlin Gradle, use `implementation("com.github.shlok-k720.FTCUtils:ftc:v0.1.3")` in `dependencies`. The corresponding standalone module names are `core` and `telemetry`. Check the [JitPack build](https://jitpack.io/#shlok-k720/FTCUtils) before relying on a tag; if the artifact is unavailable, build from the matching source rather than changing only the version string.

The tagged FTC wrapper compiles against FTC SDK 12.0.0; the robot app supplies the SDK. If you use [Pedro-backed geometry]({{ '/docs/ftcutils/geometry/' | relative_url }}), supply compatible Pedro Pathing separately. Sync Gradle and build before trying the [quick start]({{ '/docs/ftcutils/quick-start/' | relative_url }}).
