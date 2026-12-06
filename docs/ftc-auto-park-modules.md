---
layout: page
library: ftc-auto-park
topic: modules
permalink: /docs/ftc-auto-park/modules/
title: Modules
description: Separate route planning from following a path on the robot.
---

| Module | Artifact | Purpose | Dependencies |
| --- | --- | --- | --- |
| `core` | `com.github.shlok-k720.FtcAutoPark:core` | Field model, parking/leaving algorithms, and follow planners. Pure JVM, Java 8. | JTS 1.20.0 (`api` — `Obstacle` wraps a JTS `Geometry`), Kotlin stdlib. No Android, no FTC SDK, no Pedro. |
| `ftc` | `com.github.shlok-k720.FtcAutoPark:ftc` | Pose conversion, Pedro path builders, `BiobuzzPark` helpers, and the `AutoPark` facade. | `core` (`api`), Pedro Pathing `core` 3.0.2 (`api`), FTC SDK 12.0.0 (`compileOnly` — provided by the host robot app at runtime). |

Both modules publish with sources jars and run JUnit 5 tests (`./gradlew :core:test :ftc:testDebugUnitTest`). The build is Gradle 8.9, AGP 8.7.0, Kotlin 2.1.20, Java 8.

## `core`: planning only

Everything in `core` works in the core's own `Waypoint` type (field inches, heading in radians) and returns `PathResult`s. It never imports a Pedro or Android type, so it runs in plain JUnit tests with no robot and no SDK.

| Package | Contents |
| --- | --- |
| `com.rmsftc.autopark.algorithms` | `ParkAlgorithm`, `AStarParkAlgorithm`, `DijkstraParkAlgorithm`, shared inflation/line-of-sight support. |
| `com.rmsftc.autopark.leave` | `FieldPerimeter`; `leave.algorithms.LeaveAlgorithm` and `LeaveZoneAlgorithm`. |
| `com.rmsftc.autopark.sample` | `BiobuzzField` — the season preset. |
| `com.rmsftc.autopark.util` | `Waypoint`, `PathResult`, `RobotConfig`, `Obstacle`, `ParkZone`. |
| `com.rmsftc.autopark.follow` | `FollowAlgorithm`, `FollowResult`, `IntakeBallPath`, `TargetRoutePlanner`, `WeaverRoutePlanner`, `BallDetection`. |

The `follow` folder holds the target-following planners; see the upstream `core/.../follow/README.md` for the planner comparison and the calibration TODOs.

## `ftc`: Pedro at the boundary

The `ftc` module converts at the boundary and nothing else. It does not set up localization, configure drivetrain behavior, or own the follower loop — it hands `Path`s back to your OpMode.

| Class | Role |
| --- | --- |
| `PoseConversions` | `Waypoint` ↔ Pedro `Pose`, single values and lists. Headings are radians on both sides, so it is a straight copy. |
| `ParkPaths` | Pose list → one Pedro `Path` over a `CompoundCurve` of straight legs. |
| `FollowPedroPath` | `FollowResult` → Pedro `Path` (Bézier chain or line legs). The one core-typed entry point, by design. |
| `IntakeBallPedroPath` | Pose list → one smooth Pedro `Path` for intake routes (through/adaptive Bézier). |
| `BiobuzzPark` | Static park/leave helpers on the BIOBUZZ field. |
| `AutoPark` | Path-only facade over the planners, built from a pose supplier. Unreleased on `main`. |
| `NoRouteException` | Thrown when a route cannot be built. Extends `IllegalStateException`. |

The `ftc` module's public API exposes Pedro types (`Pose`, `Path`), so Pedro core is an `api` dependency — consumers see it. The FTC SDK is `compileOnly`: the module's own code does not reference FTC SDK types; the dependency exists so consumers compiling against the published artifact resolve the types Pedro's hardware classes reference.

## Choosing between them

- Use `core` alone when you want to inspect, test, or plot routes off-robot — in a unit test, a sim, or a tool. A* and Dijkstra both run on the JVM.
- Add `ftc` when the route has to become a Pedro `Path` your `Follower` can drive. Start with the static helpers in `BiobuzzPark`, or the `AutoPark` facade if you want one object holding the config, algorithms, obstacles, and pose supplier.
