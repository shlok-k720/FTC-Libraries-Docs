---
layout: page
title: Documentation home
description: Find the right FTC library, install it, and get from a dependency to working robot code.
eyebrow: Start here
permalink: /docs/getting-started/
toc:
  - title: Choose a library
    anchor: choose-a-library
  - title: Before you begin
    anchor: before-you-begin
  - title: Suggested path
    anchor: suggested-path
next:
  title: Install a library
  url: /docs/installation/
---

## Choose a library

| Library | Use it for | Start with |
| --- | --- | --- |
| [FTCUtils]({{ '/docs/ftcutils/' | relative_url }}) | Common utilities: math, filters, controllers, configuration, telemetry, and FTC helpers. | [Modules and features]({{ '/docs/ftcutils/#modules' | relative_url }}) |
| [BehaviorArchitectures]({{ '/docs/behavior-architectures/' | relative_url }}) | Organizing robot logic as state machines, commands, or behavior trees. | [Choosing an architecture]({{ '/docs/behavior-architectures/#choosing-an-architecture' | relative_url }}) |
| [FtcAutoPark]({{ '/docs/ftc-auto-park/' | relative_url }}) | BIOBUZZ-season leaving, parking, and target-following routes. | [Algorithms and planners]({{ '/docs/ftc-auto-park/#algorithms-and-planners' | relative_url }}) |

These pages are practical entry points, not substitutes for the source repositories. Confirm the library version, Quickstart compatibility, and required dependencies before adding a library to a robot project.

## Before you begin

You should have an FTC Android Studio project that builds successfully. These libraries are added as dependencies; they do not replace the FTC SDK or the robot app. Keep a working copy of the project and test changes in a safe environment before running code on a robot.

## Suggested path

1. [Install a library]({{ '/docs/installation/' | relative_url }}) in the TeamCode module.
2. Open that library's overview and follow its module-specific setup notes.
3. Use the upstream release notes and source links to confirm current APIs.
4. Build and test the robot project before trying it on the field.

Want to publish a library of your own? Start with [Create an FTC library]({{ '/docs/create-a-library/' | relative_url }}).
