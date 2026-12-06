---
layout: page
title: Create an FTC library
description: Turn reusable robot code into a library other teams can install.
eyebrow: Guide
permalink: /docs/create-a-library/
toc:
  - title: Start with the guide
    anchor: start-with-the-guide
  - title: The basic shape
    anchor: the-basic-shape
  - title: Before publishing
    anchor: before-publishing
next:
  title: Writing documentation
  url: /docs/authoring/
---

## Start with the guide

The [Creating and Publishing FTC Libraries guide](https://shlok-k720.github.io/documentation-guides/guides/ftc_library_publishing_guide.html) walks through an Android Studio project, Java and Kotlin modules, testing, and publishing with JitPack. Follow it for the complete, current steps and build files.

## The basic shape

1. Put pure logic in a JVM `core` module and FTC/Android integration in an `ftc` Android library module.
2. Compile the FTC-facing module against the SDK version used by the consuming Quickstart; do not bundle a second copy of the SDK.
3. Test the modules locally, publish locally, and try the artifacts in a clean FTC project.
4. Tag and publish the library, then verify the published dependency in a clean consumer project.

The guide explains module dependencies, Java 8 bytecode, Android compatibility, Gradle publishing, and troubleshooting in detail. Check its version assumptions against your own Quickstart.

## Before publishing

- Keep pure logic independent from Android and FTC SDK types where practical.
- Compile FTC-facing code against the SDK version used by the consuming Quickstart; do not bundle the SDK into your library.
- Test from a clean consumer project before tagging a release.
- Document supported versions, dependency coordinates, setup requirements, and known limitations.

Use the [documentation authoring guide]({{ '/docs/authoring/' | relative_url }}) to add a library to this site.
