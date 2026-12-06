---
layout: page
library: ftc-auto-park
topic: pedro-paths
permalink: /docs/ftc-auto-park/pedro-paths/
title: Building Pedro paths
description: Choose a converter that matches the planner's result.
---

| Input | FTC adapter | Output |
| --- | --- | --- |
| Parking waypoints or straight legs | `ParkPaths.toPedroPath` | One Pedro `Path`, tangent heading |
| Known-target `FollowResult` | `FollowPedroPath.toPath` | Bézier chain or line legs, tangent heading |
| Vision-intake route | `IntakeBallPedroPath.toPedroPath` | One smooth Pedro `Path`, tangent heading |

Check for an empty or unusable result before conversion. Keep your existing Pedro `Follower`, localizer, and drivetrain setup. Start with a short clear path and check completion and stop behavior before using a planned autonomous route. All three converters produce a single `Path` with one segment, so the follower decelerates once, globally, instead of braking at every corner.

## `ParkPaths`: straight legs

`ParkPaths.toPedroPath` mirrors the 20373 codebase's `Field.transitPath`: one path over a `CompoundCurve` of straight line-of-sight legs, so the follower sees exactly one segment and decelerates once, globally — instead of one path per leg, which would make it brake at every corner.

```java
public static Path toPedroPath(List<Pose> poses)
public static Path toPedroPath(List<Pose> poses, Interpolator heading)
```

The default heading follows the path tangent (Pedro's own tangent interpolator): the robot drives facing its direction of travel, and the end heading is the final leg's approach direction. That matches the team's transit paths; pass your own `Interpolator` to the overload for anything else (for example a linear blend from the start pose's heading to the end pose's). Throws `IllegalArgumentException` if the list has fewer than 2 poses.

## `FollowPedroPath`: the one core-typed converter

```java
public static Path toPath(FollowResult result)
```

Which conversion runs depends on what the planner produced:

- **Control points present** (the smooth-curve planner, `WeaverRoutePlanner`) — the planner already computed the cubic chain, so it is translated directly: each cubic becomes an `AtomicPath` around a `BezierCurve`, joined with tangent heading, and a multi-cubic chain becomes a `CompoundPath`. Derived from Marrow's PedroPathingConverter (MIT, Copyright © 2025 Skeleton Army). The sampled waypoints are not used here; they exist so the result is also a plain `PathResult`.
- **No control points** (the leg sequencer, `TargetRoutePlanner`) — the route is line-leg waypoints, which is exactly what `ParkPaths.toPedroPath` converts: one path, one segment, tangent heading.

There is deliberately no Pose-based overload here. A plain pose list is exactly what `ParkPaths.toPedroPath` converts, so a `toPath(List<Pose>)` would only duplicate it; and the cubic chain only exists inside a `FollowResult`, whose visited and unvisited targets `AutoPark` already re-exposes as Poses. Throws `NoRouteException` when the result holds nothing to follow (fewer than 2 waypoints and no cubic chain — no targets, or none reachable), and when the control points are not a cubic chain (fewer than 4 points, or the count minus 1 is not a multiple of 3). This replaces the two converters it merges (`TargetRoutePedroPath`, `WeaverRoutePedroPath`).

## `IntakeBallPedroPath`: smooth intake curves

```java
public static Path toPedroPath(List<Pose> poses)
public static Path toPedroPath(List<Pose> poses, IntakeBallPath.Tunables tunables)
```

The intake path uses two smooth builders instead of `ParkPaths`, chosen by a curve gate that measures ball-to-ball spacing only: gentle, evenly-spaced geometry gets one interpolating Bézier through every pose (`Paths.through(...)`), which passes exactly through each ball pose; sharp or unevenly-spaced geometry gets explicit cubic Bézier segments with smoothed tangents and turn-shrunk handles, joined as one `CompoundCurve`, so the curve does not overshoot a ball after a sharp turn. Heading is tangent throughout, applied by the builders, never left to the caller. Throws `IllegalArgumentException` if the list is null or has fewer than 2 poses; a null `Tunables` falls back to the defaults.

`ParkPaths` does not fit the intake run: straight legs cut corners, so the robot would swing wide of a ball sitting at a corner instead of passing over it, and every leg change is a heading kink the follower has to chase. The curve gate runs on the Waypoint form internally; the builders take the Poses. Pedro 3.0.2 has no `PathBuilder` / `PathChain`, so both builders are expressed with the 3.0.2 API, and `.tangent()` is applied by the builders because a path without a heading interpolator cannot resolve segments.
