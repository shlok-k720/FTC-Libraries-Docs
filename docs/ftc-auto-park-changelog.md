---
layout: page
library: ftc-auto-park
topic: changelog
permalink: /docs/ftc-auto-park/changelog/
title: Changelog
description: What changed in each version of FtcAutoPark.
---

This page lists what changed in each version. The full list is in the [project changelog](https://github.com/shlok-k720/FtcAutoPark/blob/main/CHANGELOG.md).

The latest release is **v0.3.2**, from December 22, 2026. That is the version these pages describe. Note the `v` in front of the version number — the first release, `0.1.0`, had none. See [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}).

## v0.3.2 — December 22, 2026

- **Dependency only:** the FTCUtils `:logger` pin moves from
  `v0.3.1` to `v0.4.0`. No API changes — code written against
  `v0.3.1` works unchanged; just install `v0.3.2`.

## v0.3.1 — December 21, 2026

- **Dependency only:** the FTCUtils `:logger` pin moves from
  `v0.3.0` to `v0.3.1`. No API changes — code written against
  `v0.3.0` works unchanged; just install `v0.3.1`.

## v0.3.0 — December 21, 2026

- **Breaking — logging goes through FTCUtils' `Logger` directly.**
  The old `com.rmsftc.autopark.logging.Log` wrapper is deleted,
  along with `Log.setSink(...)` / `wireLogging` / `setMinLevel` /
  `clearSink`. Planners now log under the typed label
  `AutoParkLogType.AUTOPARK` (`com.rmsftc.autopark.logging`), the
  same way BehaviorArchitectures modules log. Warnings and errors
  show with zero setup; debug plan summaries stay quiet until you
  call `Logger.enableType(AutoParkLogType.AUTOPARK)`. See
  [Logging]({{ '/docs/ftc-auto-park/logging/' | relative_url }}).
  Same events, levels, captions, and messages as `v0.2.0`.
- **Dependency:** the `:core` part now depends on FTCUtils'
  `:logger` module (`v0.3.0`) as `api`, because `AutoParkLogType`
  implements FTCUtils' `LogType` in core's public API — so you get
  it automatically and do not add it yourself. The `:ftc` part
  declares it implementation-only, since it already arrives
  through `:core`.

## v0.2.0 — December 18, 2026

- **Logging:** the library can now tell you why a route came back
  empty. `Log.setSink(...)` wires planner warnings (no route,
  skipped targets, with reasons) into your logger — one line, no
  new dependency. Nothing is logged until you set a sink.

## 0.1.0 — December 11, 2026

The first release.

- **Pedro places everywhere.** The parts that connect to Pedro Pathing take and return Pedro poses. (A pose is a place on the field plus which way the robot faces.) One exception: `FollowPedroPath.toPath(...)` takes the route result directly, because smooth curves only exist in that form.
- **Parking in the loading zone.** Works out a parking spot inside the red or blue loading zone. You say how far inside the zone the robot should end up; `3` inches is the starting value. If the robot is already in the zone, it throws an error instead of planning a route.
- **`AutoPark` uses Pedro places.** Every position you pass in or get back is a Pedro pose. For example, the method that returns parking places is `parkPoses`. Methods that park in a loading zone: `parkTarget(...)` and `parkPathToZone(...)`.

- **Parking:** two planners. A* is the main one; Dijkstra is the older one it replaced. Both plan on the real 141.5-inch BIOBUZZ field.
- **Leaving:** finds the shortest move away from the starting wall.
- **Field setup:** the BIOBUZZ field with both hive bases, four flowers, and — in autonomous — the middle line.
- **Pedro Pathing connection:** turn a planned route into a Pedro path your Follower can drive. If there is no route, you get an error instead of a path.
- **Driving through targets:** visit a list of places in straight lines, or in one smooth curve.
- **Camera routes:** estimate where balls are from what a camera reports, then plan a route through them. The camera numbers must be measured on your robot before this works well.
- **Build setup:** the library can be published through JitPack, and both parts have automated tests.

Every type and method in the current version is listed in the [API reference]({{ '/docs/ftc-auto-park/api-reference/' | relative_url }}).

Next, go back to [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) to add version `v0.3.2` to your project.
