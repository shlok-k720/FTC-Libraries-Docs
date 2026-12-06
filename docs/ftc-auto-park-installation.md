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

The project's changelog records `0.1.0`, but the GitHub repository does not currently list a release tag. Do not paste a `0.1.0` coordinate into TeamCode assuming it will resolve. Check the upstream [tags](https://github.com/shlok-k720/FtcAutoPark/tags) and [JitPack builds](https://jitpack.io/#shlok-k720/FtcAutoPark) first.

## Run the source build

Open the [FtcAutoPark repository](https://github.com/shlok-k720/FtcAutoPark) in Android Studio with JDK 17 and Android SDK 34 installed. From the library project root:

```sh
./gradlew :core:test :ftc:testDebugUnitTest
```

Use `:core:test` for the JVM planner tests; add `:ftc:testDebugUnitTest` when checking Pedro integration. You can also try the [quick-start example]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) in a test in the source project.

## Add a published artifact

Once a build is available, use the verified version in `com.github.shlok-k720.FtcAutoPark:core:<version>` for JVM planning or `com.github.shlok-k720.FtcAutoPark:ftc:<version>` in TeamCode for Pedro paths. Add `https://jitpack.io` to dependency repositories. For `ftc`, also add `https://repo.dairy.foundation/releases` to resolve Pedro core.

The current FTC wrapper exposes Pedro core `3.0.2` and compiles against FTC SDK `12.0.0`. Compare those versions with your robot project and [install Pedro for your hardware](https://pedropathing.com/docs/pathing/installation) if it is not already configured. FTC SDK dependencies come from the consuming robot app.
