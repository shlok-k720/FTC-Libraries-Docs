---
layout: page
title: Installing libraries
description: Add JitPack and a library dependency to an FTC Gradle project.
eyebrow: Guide
permalink: /docs/installation/
toc:
  - title: Add JitPack
    anchor: add-jitpack
  - title: Add a dependency
    anchor: add-a-dependency
  - title: Sync and verify
    anchor: sync-and-verify
next:
  title: Create an FTC library
  url: /docs/create-a-library/
---

## Add JitPack

Open your FTC project in Android Studio. Add JitPack to the repository list used for **dependencies**, alongside your existing repositories. The right file depends on the project: it may be a root Gradle file or `dependencyResolutionManagement.repositories` in `settings.gradle` / `settings.gradle.kts`. Don't put it only in `pluginManagement.repositories`.

Inside that repositories block, use the syntax appropriate to the file:

```groovy
// Groovy Gradle
maven { url 'https://jitpack.io' }
```

```kotlin
// Kotlin Gradle
maven { url = uri("https://jitpack.io") }
```

## Add a dependency

In the TeamCode module's `dependencies` block, add the coordinate from the library's installation section. Groovy uses `implementation 'group:artifact:version'`; Kotlin uses `implementation("group:artifact:version")`. Use an existing tag with a successful JitPack build, then sync Gradle in Android Studio and build your project.

```groovy
// Groovy Gradle: TeamCode/build.gradle
dependencies {
    implementation 'com.github.owner.Repository:module:version'
}
```

```kotlin
// Kotlin Gradle: TeamCode/build.gradle.kts
dependencies {
    implementation("com.github.owner.Repository:module:version")
}
```

Replace every placeholder with the exact coordinate published by the library. Some projects publish multiple modules; include the module your code actually uses. Avoid copying versions from an unrelated example.

## Sync and verify

After adding the repository and dependency, sync Gradle in Android Studio and build the project. If resolution fails, check that the repository is in the dependency repositories block, that the tag exists, that the module artifact is published, and that JitPack completed its build. A GitHub release or tag does not by itself guarantee that the dependency can be resolved.

Check each library's compatibility and required dependencies against your Quickstart. For more on repository configuration and troubleshooting, see the [JitPack documentation](https://docs.jitpack.io/).
