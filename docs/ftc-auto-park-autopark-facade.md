---
layout: page
library: ftc-auto-park
topic: autopark-facade
permalink: /docs/ftc-auto-park/autopark-facade/
title: AutoPark facade
description: Request paths from a pose supplier without giving the planner control of the follower.
---

The `AutoPark` facade (`com.rmsftc.autopark.ftc.AutoPark`) on `main` is **unreleased** — it exists in the source and in the changelog's Unreleased section, but no tagged release contains it. It holds the config, algorithms, obstacles, perimeter, and a pose supplier, and builds Pedro `Path`s from the current pose. It is path-only — it never drives.

`AutoPark.biobuzz` uses a Pedro `Pose` supplier and a `RobotConfig`; the supplied pose is the origin when using a method without an explicit start. It can produce park, leave, or known-target paths. Use inspection methods such as `parkPoses` and `routeResult` when diagnosing a route. Handle an unavailable path before commanding movement. The facade returns paths; the OpMode still starts, updates, and stops the follower.

```java
public AutoPark(Supplier<Pose> localizer, ParkAlgorithm parkAlgorithm,
                LeaveAlgorithm leaveAlgorithm, FollowAlgorithm followAlgorithm,
                FieldPerimeter fieldPerimeter, Obstacle[] obstacles, RobotConfig robotConfig)

public static AutoPark biobuzz(Supplier<Pose> localizer, RobotConfig robotConfig)
```

`biobuzz` is the BIOBUZZ preset: A* park, LeaveZone leave, `TargetRoutePlanner` follow, on the 141.5×141.5 field with its 3 in perimeter and hive/flower obstacles. The follow route does **not** include the alliance midline — pass `BiobuzzField.allObstacles(true)` via the full constructor if the route must stay on one side in autonomous. Every constructor argument is null-checked (`NullPointerException` on a null localizer, algorithm, perimeter, or config); a null obstacles array becomes an empty one. The fields are public and mutable, so the OpMode can swap the algorithms, obstacles, or config after construction.

## Methods

| Method | Returns | Notes |
| --- | --- | --- |
| `parkPath(Pose end)` / `(Pose end, ParkAlgorithm)` / `(Pose start, Pose end)` / `(Pose start, Pose end, ParkAlgorithm)` | `Path` | A* by default. Throws `NoRouteException` when the planner returns fewer than 2 waypoints. |
| `parkPoses(Pose end)` / `(Pose start, Pose end, ParkAlgorithm)` | `List<Pose>` | The park poses for inspection before conversion. Same failure rule. |
| `leavePath()` / `leavePath(Pose start)` | `Path` | Throws `NoRouteException` when the robot is already clear and there is nothing to leave. |
| `leavePoses()` / `leavePoses(Pose start)` | `List<Pose>` | Same failure rule. |
| `routePath(List<Pose> targets)` / `(Pose start, List<Pose> targets)` | `Path` | Throws `NoRouteException` when the route is empty (no targets, or none reachable). |
| `routeResult(List<Pose> targets)` / `(Pose start, List<Pose> targets)` | `FollowResult` | The core route result behind `routePath`; records it for the `getLast*` accessors even when the route is empty. |
| `getLastVisitedTargets()` / `getLastUnvisitedTargets()` | `List<Pose>` | The last route's targets, re-exposed as Poses. Empty before any route call. Unvisited targets are never silently dropped. |
| `getLastRoute()` | `FollowResult` | The last route result, or null before any route call. |
| `intakePath(List<Pose> waypoints)` / `(List<Pose>, IntakeBallPath.Tunables)` | `Path` | Converts a pose list to a smooth Pedro path with default tunables (or the given ones). Ball estimation stays in `IntakeBallPath` — there is no detections-based overload here. Throws `NoRouteException` when the list has fewer than 2 poses. |
| `parkTarget(ParkZone zone, double innerVal)` / `(Pose start, ParkZone zone, double innerVal)` | `Pose` | The park target in `zone` (heading 0). Throws `NoRouteException` when the robot already overlaps the zone. |
| `parkPathToZone(ParkZone zone, double innerVal)` / `(ParkZone, double, ParkAlgorithm)` | `Path` | Target from `parkTarget`, then `parkPath` to it. Throws `NoRouteException` when the robot already overlaps the zone, or the planner finds no route to the target. |

## What it does not do

`AutoPark` has no `follow()`, `update()`, `isFinished()`, or `stop()`, and no `Follower` import: the library cannot build your Follower (it needs your localizer, drivetrain, and algorithm), and the earlier `ParkFollower` wrapper was deleted on purpose. Follow a returned path with your own Follower and use `atParametricEnd()` as the completion check.

```java
AutoPark park = AutoPark.biobuzz(() -> currentPose, config); // A* + LeaveZone + TargetRoutePlanner
Path toPark = park.parkPath(new Pose(120.0, 72.0, 0.0));
Path leave = park.leavePath();
Path route = park.routePath(targets); // unreachable targets are reported, not dropped
follower.follow(toPark);
```

## Renamed and dropped

The Waypoint surface is gone: `parkWaypoints` is now `parkPoses` (returns a pose list, not a core `PathResult`), `leaveWaypoints` is now `leavePoses`, `routeWaypoints` is now `routeResult`, and `intakePath` takes a pose list instead of a core `PathResult` (a core result converts via `PoseConversions.toPedro(result.getPath())`, or use `IntakeBallPedroPath` directly). `generatePathToPark(double innerVal)` stays dropped — superseded by `parkPathToZone(zone, innerVal)`, which carries the zone the bare double never had.

One seam remains, inside a core result type rather than in this class's own signatures: `routeResult` and `getLastRoute()` return the core `FollowResult`, whose visited/unvisited lists are Waypoints — the `getLast*` accessors re-expose them as Poses. `FollowPedroPath` takes that result type on purpose (a plain pose list is `ParkPaths.toPedroPath`; the cubic chain only exists inside a `FollowResult`), and the rest of the `ftc` converters — `BiobuzzPark`, `ParkPaths`, `IntakeBallPedroPath` — are Pose-clean now.
