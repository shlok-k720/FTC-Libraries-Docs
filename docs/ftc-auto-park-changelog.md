---
layout: page
library: ftc-auto-park
topic: changelog
permalink: /docs/ftc-auto-park/changelog/
title: Changelog
description: What changed in each version of FtcAutoPark.
---

This page lists what changed in each version. The full list is in the [project changelog](https://github.com/shlok-k720/FtcAutoPark/blob/main/CHANGELOG.md).

**Not released yet:** there is no `v0.1.0` release to download, so version `0.1.0` below does not work until it is published. See [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}).

## Not released yet (newest code)

These changes are in the newest code but not in any release. Some of them break older code:

- **Pedro places everywhere.** The parts that connect to Pedro Pathing now take and return Pedro poses. The older forms that used the library's own place type are gone, with no replacements kept. One exception: `FollowPedroPath.toPath(...)` still takes the route result directly, because smooth curves only exist in that form.
- **Parking in the loading zone.** New code works out a parking spot inside the red or blue loading zone. You say how far inside the zone the robot should end up; `3` inches is the starting value. If the robot is already in the zone, it throws an error instead of planning a route.
- **`AutoPark` uses Pedro places.** Every position you pass in or get back is now a Pedro pose. Some method names changed to match: for example, `parkWaypoints` is now `parkPoses`. New methods park in a loading zone: `parkTarget(...)` and `parkPathToZone(...)`.
- **New tests** for loading-zone parking and for `AutoPark`.

## 0.1.0 — 2026-12-05

The first version. Recorded in the changelog, but never published as a release.

- **Parking:** two planners. A* is the main one; Dijkstra is the older one it replaced. Both plan on the real 141.5-inch BIOBUZZ field.
- **Leaving:** finds the shortest move away from the starting wall.
- **Field setup:** the BIOBUZZ field with both hive bases, four flowers, and — in autonomous — the middle line.
- **Pedro Pathing connection:** turn a planned route into a Pedro path your Follower can drive. If there is no route, you get an error instead of a path.
- **Driving through targets:** visit a list of places in straight lines, or in one smooth curve.
- **Camera routes:** estimate where balls are from what a camera reports, then plan a route through them. The camera numbers must be measured on your robot before this works well.
- **Build setup:** the library can be published through JitPack, and both parts have automated tests.

Next, go back to [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) to check whether a release is out yet.
