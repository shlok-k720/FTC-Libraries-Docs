---
layout: page
library: ftc-auto-park
topic: index
permalink: /docs/ftc-auto-park/
title: FtcAutoPark
description: Find a route for your robot to park, leave, or drive through targets.
---

FtcAutoPark finds a route for your robot. A route is a list of places on the field for the robot to drive through, in order. The library works out the route and avoids the obstacles for you. Your robot still does the driving.

That last sentence is the most important one on this page: **the library builds routes and Pedro paths; it never drives them.** There is no `follow()`, `update()`, or `stop()` in FtcAutoPark. You hand the path to your own Pedro Pathing Follower — the part of Pedro that drives — and keep running it in your loop, the way you already do.

It is made for the BIOBUZZ field. The field, the hive bases, and the flowers are already set up, so you do not have to measure them.

## What it can plan

- **Parking** — a route to a parking spot at the end of autonomous, going around the hive bases and flowers.
- **Parking in the loading zone** — a route into your alliance's loading zone, with the exact stopping spot worked out for you.
- **Leaving** — the shortest move away from the wall your robot started against, so it no longer touches the wall.
- **Driving through targets** — a route that visits a list of places you choose, in straight lines or one smooth curve.
- **Balls your camera sees** — estimate where balls are from camera reports, then plan one route through several of them.

## The two halves

The library comes in two parts. You install one line and get both, but knowing the split explains why some pages talk about waypoints and others about Pedro poses:

- **`:core`** plans routes. Places are **waypoints**: inches from the field corner, heading in radians. No Pedro Pathing, no FTC SDK. Parking, leaving, target, and ball planners all live here, plus the BIOBUZZ field setup.
- **`:ftc`** connects routes to Pedro Pathing. Places are Pedro **poses** (the same numbers), and results are Pedro **paths** your Follower can drive. `AutoPark` is the main entry point here.

A **pose** and a **waypoint** hold the same three numbers: `x` inches east, `y` inches north, heading in radians (`0` faces east, about `1.57` faces north). Converting between them changes nothing but the type. See [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}) and [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

One difference to remember: core planners return an **empty route** when no route exists. The Pedro half throws an error called `NoRouteException`, because a Pedro path needs at least 2 places. Each page says which one you are dealing with.

## Where to start

1. [Install the library]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) — add version `v0.3.2` (released December 22, 2026) to your project.
2. [Plan your first route]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) — one small example: park the robot.

After that, read about the job you need:

- [Parking]({{ '/docs/ftc-auto-park/parking-algorithms/' | relative_url }}) — park at a spot or in the loading zone; the A* and Dijkstra planners; writing your own planner.
- [Leaving the starting wall]({{ '/docs/ftc-auto-park/leaving/' | relative_url }}) — the shortest move off the wall, and checking whether you are touching one.
- [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}) — visit places you choose, straight or smooth; check which were skipped.
- [Balls your camera sees]({{ '/docs/ftc-auto-park/ball-intake/' | relative_url }}) — camera reports in, one route through several balls out. Measure your robot first.
- [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}) — every BIOBUZZ measurement, the middle line, and custom fields.
- [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }}) — waypoints, robot size, obstacles, zones, and results.
- [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}) — `AutoPark` in full, plus the one-call helpers and converters.
- [Logging]({{ '/docs/ftc-auto-park/logging/' | relative_url }}) — see why a route came back empty. Warnings show with zero setup.
- [API reference]({{ '/docs/ftc-auto-park/api-reference/' | relative_url }}) — every public type and method in `v0.3.2`, in one list.
- [Troubleshooting]({{ '/docs/ftc-auto-park/troubleshooting/' | relative_url }}) and [Changelog]({{ '/docs/ftc-auto-park/changelog/' | relative_url }}).

One thing to know: the field setup is only for BIOBUZZ. Do not use it for a different field without checking the measurements first. See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).
