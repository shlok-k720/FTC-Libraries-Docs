---
layout: page
title: FtcAutoPark
description: Plan BIOBUZZ-season leaving, parking, and target-following routes with a pure-JVM core and Pedro Pathing integration.
eyebrow: Library reference
permalink: /docs/ftc-auto-park/
repository: https://github.com/shlok-k720/FtcAutoPark
toc:
  - title: Overview
    anchor: overview
  - title: Modules
    anchor: modules
  - title: Installation
    anchor: installation
  - title: Quick start
    anchor: quick-start
  - title: Algorithms and planners
    anchor: algorithms-and-planners
  - title: Versions and changelog
    anchor: versions-and-changelog
previous:
  title: BehaviorArchitectures
  url: /docs/behavior-architectures/
---

## Overview

FtcAutoPark plans paths for leaving and parking in the BIOBUZZ field, with additional planners for following targets. Its `core` module contains pure JVM planning code; its `ftc` module converts results to Pedro Pathing types. The library does **not** create or configure your robot's Pedro `Follower`.

The field dimensions and presets are season-specific. Validate the geometry, coordinate system, and obstacle list for your robot before following any generated route.

## Modules

| Module | Purpose | Dependencies |
| --- | --- | --- |
| `core` | Java 8 pure-JVM field model, parking/leaving algorithms, and follow planners. | No Android or FTC SDK; includes JTS-based geometry. |
| `ftc` | Pose conversion, Pedro path builders, and wrappers for planners. | `core` and Pedro Pathing. |

## Installation

The project is configured for JitPack. Add JitPack to your dependency repositories using the [installation guide]({{ '/docs/installation/' | relative_url }}), then add the module(s) your code needs. Coordinates and versions are listed in the [upstream README](https://github.com/shlok-k720/FtcAutoPark#coordinates). Verify the tag and [JitPack build](https://jitpack.io/#shlok-k720/FtcAutoPark) before using it. The `ftc` module also requires a compatible Pedro Pathing release.

## Quick start

For pure-JVM planning, configure the robot dimensions, start and goal waypoints, and obstacles before asking an algorithm for a route:

```java
RobotConfig config = new RobotConfig();
config.setBotWidth(17.0);
config.setBotLength(17.0);

Waypoint start = new Waypoint(24.0, 72.0, 0.0);
Waypoint end = new Waypoint(120.0, 72.0, 0.0);
Obstacle[] obstacles = BiobuzzField.obstacles();

PathResult route =
        new AStarParkAlgorithm().calculatePathToPark(config, start, end, obstacles);
```

The dimensions and coordinates above are example values from the upstream README, not a recommended configuration for your robot. The library's park algorithms use a 141.5-by-141.5-inch BIOBUZZ field model; check the upstream [usage notes](https://github.com/shlok-k720/FtcAutoPark#usage--core) before relying on that preset.

For Pedro integration, the upstream README shows `BiobuzzPark.parkPath(...)` and `ParkPaths.toPedroPath(...)`. Pass the resulting path to a `Follower` configured for your robot; constructing that follower remains your responsibility.

## Algorithms and planners

### Park and leave

`AStarParkAlgorithm` plans over a grid; `DijkstraParkAlgorithm` plans over a visibility graph on a lattice. `LeaveZoneAlgorithm` calculates a route out of the starting zone. `BiobuzzField` provides the season's field obstacles and perimeter.

### Target following

`IntakeBallPath` creates routes from detected ball positions. `TargetRoutePlanner` sequences known targets using park legs, while `WeaverRoutePlanner` creates a smooth curve through targets. Their Pedro converters are in the `ftc` module. See the upstream follow [examples and constraints](https://github.com/shlok-k720/FtcAutoPark#usage--follow-target-following), especially the camera calibration and obstacle assumptions.

## Versions and changelog

Review the [changelog](https://github.com/shlok-k720/FtcAutoPark/blob/main/CHANGELOG.md), [releases](https://github.com/shlok-k720/FtcAutoPark/releases), and [tags](https://github.com/shlok-k720/FtcAutoPark/tags). Keep the selected artifact version, Pedro Pathing version, and upstream API examples in sync.
