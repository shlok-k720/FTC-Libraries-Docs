---
layout: page
library: behavior-architectures
topic: installation
permalink: /docs/behavior-architectures/installation/
title: Installation
description: Install one behavior model or the FTC integration for the v0.2.4 API.
---

Use the `ftc` artifact for `ArchitectureManager`, `ArchitecturalOpMode`, and the Java and Kotlin builders. It also exposes `fsm`, `cmdlib`, and `behaviorTrees`. For a standalone JVM test project that only needs one model, use its module artifact instead.

Add JitPack to your project's dependency repositories. The FTC integration pulls in FTCUtils `v0.1.2`, whose Sloth dependency resolves from Dairy Foundation; include both repositories for TeamCode. If you already declare FTCUtils separately, check Gradle's resolved version before debugging a behavior that changed between releases.

```groovy
maven { url 'https://jitpack.io' }
maven { url 'https://repo.dairy.foundation/releases' }
```

In `TeamCode/build.gradle`, use:

```groovy
dependencies {
    implementation 'com.github.shlok-k720.BehaviorArchitectures:ftc:v0.2.4'
}
```

In `build.gradle.kts`, the dependency line is `implementation("com.github.shlok-k720.BehaviorArchitectures:ftc:v0.2.4")`. The tagged Android module compiles against FTC SDK 12.0.0; the consuming robot project supplies the SDK. Sync and build, then try the [state-machine quick start]({{ '/docs/behavior-architectures/quick-start/' | relative_url }}). If you are using the default branch instead of the tag, read its command module source: the `cmdlib` pages here are release-specific.
