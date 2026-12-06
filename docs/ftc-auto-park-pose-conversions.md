---
layout: page
library: ftc-auto-park
topic: pose-conversions
permalink: /docs/ftc-auto-park/pose-conversions/
title: Pedro pose conversions
description: Convert at the boundary without changing the field coordinate frame.
---

`PoseConversions` (`com.rmsftc.autopark.ftc.PoseConversions`) converts between the core library's `Waypoint` and Pedro Pathing's `Pose` at the module boundary. Headings are radians on both sides, so the conversion is a straight copy — no unit or frame change. Pedro poses are immutable (`withX`/`withY`/`withHeading` return new poses); waypoints are immutable too (public final fields).

```java
public static Pose          toPedro(Waypoint waypoint)
public static Waypoint      toWaypoint(Pose pose)
public static List<Pose>    toPedro(List<Waypoint> waypoints)     // in order
public static List<Waypoint> toWaypoints(List<Pose> poses)         // in order
```

Use `toWaypoint` before passing a Pedro pose to a core planner, and `toPedro` for a waypoint that needs to go back to Pedro. The list forms preserve order; they are what `AutoPark` uses internally when it converts a whole route.

## What conversion does not do

The conversions preserve the coordinate values; they do not fix a different field origin, a reversed axis, or a degree/radian mismatch. Both sides use the same frame — field inches, heading in radians — so a route that looks mirrored or rotated after conversion has a frame problem upstream of the conversion, not in it.

Check a round trip with known inch values and a nonzero radian heading before debugging an entire route:

```java
Pose pose = new Pose(24.0, 72.0, Math.PI / 2);
Waypoint waypoint = PoseConversions.toWaypoint(pose);
Pose back = PoseConversions.toPedro(waypoint);
// back is (24.0, 72.0, PI/2) — same values, no frame change
```

In practice you rarely call these directly: `AutoPark` and `BiobuzzPark` convert at their own boundaries, and the only place a caller routinely converts a whole result is `PoseConversions.toPedro(balls.getPath())` for an `IntakeBallPath` result. The one core-typed entry point that stays unconverted on purpose is `FollowPedroPath.toPath(FollowResult)` — see [Building Pedro paths]({{ '/docs/ftc-auto-park/pedro-paths/' | relative_url }}).
