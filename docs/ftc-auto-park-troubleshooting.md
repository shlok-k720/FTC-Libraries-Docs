---
layout: page
library: ftc-auto-park
topic: troubleshooting
permalink: /docs/ftc-auto-park/troubleshooting/
title: Troubleshooting
description: Diagnose publication failures, no-route results, and coordinate mismatches.
---

| Symptom | Check first |
| --- | --- |
| Gradle cannot resolve the artifact | Verify an actual tag and successful JitPack build; as of 2026-12-06 there is no `v0.1.0` tag, so no `0.1.0` coordinate resolves. See [installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}). |
| Gradle cannot resolve Pedro core | Pedro `com.pedropathing:core:3.0.2` is on Maven Central. Do not add the dairy repository for it, and do not re-add `maven.pedropathing.com` — that domain 302s to a 404. |
| A park path is empty | Inspect the exact endpoints, inflated obstacles, bounds, and coordinate frame. A start or goal inside the forbidden space (raw obstacles inflated by the half-diagonal + 1.0 in) returns an empty path. |
| A park path is empty only for Dijkstra | The visibility graph has only the start, the goal, and the 3×3 lattice — a corridor can exist without being represented. Compare with [A*]({{ '/docs/ftc-auto-park/a-star/' | relative_url }}). |
| A park path is empty only for A* | The endpoint may sit in a blocked grid cell: the planner falls back to the nearest reachable cell, but gives up when none is visible from the exact pose. Check the endpoint against the inflated obstacles. |
| `NoRouteException` from `parkPath` / `BiobuzzPark` | The planner returned fewer than 2 waypoints. Same checks as an empty path. |
| A leave request returns only the start | Check the footprint's distance from the wall with `distanceToNearestWall`; it may already be clear. The core returns a 1-point path; the `ftc` wrappers throw `NoRouteException` for it. |
| A leave request moves the wrong way | Leave planning takes a perimeter, not obstacles, and preserves heading. Verify the perimeter bounds and buffer, and check for obstacles near the starting wall yourself. |
| A follow route skips targets | Inspect `getUnvisitedTargets()` (or `AutoPark.getLastUnvisitedTargets()`) before passing the route to Pedro. A nonempty route does not imply all targets were reached. |
| `NoRouteException` from `routePath` / `FollowPedroPath.toPath` | The route is empty — no targets, or none reachable. Also thrown when the control points are not a cubic chain. |
| `IllegalArgumentException` from a Pedro converter | `ParkPaths` and `IntakeBallPedroPath` need at least 2 poses. Check the list size before converting. |
| A zone target throws | The robot already overlaps the zone (edge-touching counts). Core `parkTarget` throws `IllegalStateException`; the facade rethrows it as `NoRouteException`. Check with `zone.overlapsRobot(config, start)`. |
| A zone target lands on the wall | The target is wall-clamped to half a robot from the wall — for a 17 in robot in a 12 in wide zone, only ~70.6% of the body fits. That is the most that fits, not a bug. |
| Robot motion is inconsistent with a plotted route | Compare localizer axes, heading units (radians in, degrees only in `Waypoint.toString()`), and follower configuration against the planner inputs. Conversion does not fix a frame mismatch. |
| Balls are estimated in the wrong place | The camera mount and area scale are placeholders until calibrated. Measure the real mount and calibrate the area scale from measured (area, distance) pairs; see [camera detections]({{ '/docs/ftc-auto-park/camera-detections/' | relative_url }}). |
| A route crosses the midline in autonomous | `AutoPark.biobuzz` does not include the midline. Pass `BiobuzzField.allObstacles(true)` via the full constructor, or `allObstacles(true)` to the core planners directly. |
| `IllegalStateException: FinalVar can only be set once` | Each `RobotConfig` setter can be called only once per instance. Build a fresh `RobotConfig` when the dimensions change. |
| `AutoPark` / `ParkZone` symbols do not resolve | They are unreleased on `main` — no tagged release contains them. Build from source or wait for a tag. |
