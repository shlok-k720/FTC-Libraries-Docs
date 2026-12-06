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

## One module instead of the whole integration

Depend on a single module when you want one model without the FTC integration — for example, `behaviorTrees` alone in a JVM test harness, or `fsm` in a desktop simulation. These coordinates are for the `v0.2.4` release:

```kotlin
// build.gradle.kts
dependencies {
    implementation("com.github.shlok-k720.BehaviorArchitectures:behaviorTrees:v0.2.4")
    // implementation("com.github.shlok-k720.BehaviorArchitectures:fsm:v0.2.4")
    // implementation("com.github.shlok-k720.BehaviorArchitectures:cmdlib:v0.2.4")
}
```

The JitPack group is `com.github.shlok-k720.BehaviorArchitectures`. Check the [release](https://github.com/shlok-k720/BehaviorArchitectures/releases/tag/v0.2.4) and [JitPack status](https://jitpack.io/#shlok-k720/BehaviorArchitectures) before installing — the JitPack build for `v0.2.4` is green, with modules `behaviorTrees`, `cmdlib`, `fsm`, and `ftc`.

## Two things to watch

- **Version and module names must match.** The upstream default branch uses `cmd1` where `v0.2.4` uses `cmdlib`. If you copy an import from `main` (`com.rmsftc.cmd1.*`) into a project depending on `v0.2.4`, it will not resolve — and vice versa.
- **`cmd1` has no release yet.** Until a tag after `v0.2.4` is published, there is no released `cmd1` artifact to depend on. Whether JitPack will build a usable `main-SNAPSHOT` of the renamed module has not been checked — verify on [JitPack](https://jitpack.io/#shlok-k720/BehaviorArchitectures) before depending on `cmd1`.

## What the `ftc` artifact brings in

`ftc` declares `behaviorTrees`, `cmdlib` (`cmd1` on `main`), and `fsm` as `api` dependencies, so they are visible to your code too, plus FTCUtils `ftc` (`v0.1.2`), which brings its `core` and `telemetry` modules transitively. The FTC SDK 12.0.0 is `compileOnly` in the library — your robot project (the FTC Quickstart) provides it at runtime — as is Pedro Pathing 3.0.2, which the library compiles against but does not yet expose any integration for (see below).

## Stale README warning

Some module READMEs in the repo are stale: the `ftc` README still says the module "depends on `behaviorTrees`, `cmd1`, `fsm`, and `util`", and the `cmdlib`/`cmd1` and `fsm` READMEs still describe `Blackboard` and `Logger` as coming "from `util`". The `util` module was removed in v0.2.1 — shared state and logging live in FTCUtils (`com.rmsftc.utils.*`). The code and `build.gradle.kts` files are the authority where the READMEs disagree.

## Pedro Pathing: not exposed yet

`ftc/src/main/java/com/rmsftc/ftc/pedro/Pedro.java` is an empty placeholder class. It is not documented anywhere in the repo, and no Pedro Pathing integration is exposed through it as of `main`. The `ftc` module does declare Pedro Pathing 3.0.2 as a `compileOnly` dependency, but what the integration will be is unverified — do not plan robot code around it.
