---
layout: page
library: ftc-auto-park
topic: index
permalink: /docs/ftc-auto-park/
title: FtcAutoPark
description: Plan BIOBUZZ-season leaving, parking, and target-following routes.
---

FtcAutoPark computes routes; it does not run your drivetrain or create your Pedro Pathing `Follower`. Poses in, paths out: the `core` module plans in `Waypoint`s on the pure JVM, the `ftc` module converts the result to Pedro `Pose`s and `Path`s, and your OpMode follows the returned path with its own `Follower` — `atParametricEnd()` is the park completion check. There is no `follow()`, `update()`, `isFinished()`, or `stop()` in this library.
{: #overview}

## What it plans

- **Parking** — [A*]({{ '/docs/ftc-auto-park/a-star/' | relative_url }}) (the 20373 park algorithm) or [Dijkstra]({{ '/docs/ftc-auto-park/dijkstra/' | relative_url }}) over the 141.5-by-141.5-inch BIOBUZZ field, around the hive bases and flowers.
- **Leaving** — the shortest move that takes the robot's footprint clear of the wall it started against.
- **Loading-zone parking** — a park target derived from a zone rectangle, porting the 20373 `Field.generatePathToLoadingZoneShortest` math.
- **Target following** — routes through known field targets ([park legs]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}) or one [smooth Bézier curve]({{ '/docs/ftc-auto-park/weaver-routing/' | relative_url }})), and routes through balls a camera sees right now ([camera detections]({{ '/docs/ftc-auto-park/camera-detections/' | relative_url }})).

## Modules

| Module | Purpose |
| --- | --- |
| `core` | Pure-JVM field model, parking/leaving algorithms, and follow planners. No Android, no FTC SDK, no Pedro. |
| `ftc` | Pose conversion, Pedro path builders, and the `AutoPark` facade. Depends on `core` and Pedro Pathing 3.0.2. |

See [Modules]({{ '/docs/ftc-auto-park/modules/' | relative_url }}) for the dependency and package layout, and [Installation]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) for the publication status — read that first before adding a dependency: the changelog records `0.1.0`, but **no v0.1.0 tag or GitHub release exists yet**, so the JitPack coordinates do not resolve. The [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}) plans a first route in a unit test, with no robot needed.

## What it is ported from

The planners are ports of the 20373 codebase's own code: `AStarParkAlgorithm` from `AStarPathfinder`, `DijkstraParkAlgorithm` from the old `DijkstraPathfinder`, `LeaveZoneAlgorithm` from `LeaveZone`, `BiobuzzField` from `FieldCoordinates` and `Field`'s inflation rule, `ParkZone` from `Field.generatePathToLoadingZoneShortest`, and `ParkPaths` from `Field.transitPath`. `IntakeBallPath` is a redesign of the team's vision intake planner — its estimator, frame transform, and sequencer were all wrong in v1 — not a straight port. The field preset matches the live 20373 code after the December 5, 2026 migration to the real 141.5-inch field.

## Honest limits

- The A* grid and Dijkstra lattice are built for the 141.5-inch BIOBUZZ field; the field size is a constant in each algorithm, not threaded through `ParkAlgorithm`. Do not reuse the preset for a different field without checking its measurements.
- In autonomous, the alliance midline is a plain inflated obstacle — a dead band of roughly ±14 in around x = 70.75 — not a bounds. Whether it should become a bounds like the walls is an open question in the upstream code.
- The camera mount and area scale in `IntakeBallPath` are placeholders until calibrated on the real robot.
- The documentation covers the source on `main`; the [changelog]({{ '/docs/ftc-auto-park/changelog/' | relative_url }}) separates what `0.1.0` recorded from what is unreleased on `main`.
