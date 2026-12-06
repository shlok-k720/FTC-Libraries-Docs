---
layout: page
library: ftc-auto-park
topic: modules
permalink: /docs/ftc-auto-park/modules/
title: Modules
description: Separate route planning from following a path on the robot.
---

The `core` artifact models the field and returns routes as waypoints. It is Java 8-compatible JVM code that uses JTS for obstacle geometry; it does not need Android, the FTC SDK, or Pedro to plan a route.

The `ftc` artifact exposes `core` and Pedro core. It converts poses and builds Pedro `Path` objects, but hands them back to your OpMode. It does not set up localization, configure drivetrain behavior, or own the follower loop.
