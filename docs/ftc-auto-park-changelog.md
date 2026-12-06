---
layout: page
library: ftc-auto-park
topic: changelog
permalink: /docs/ftc-auto-park/changelog/
title: Changelog
description: Distinguish the initial version recorded upstream from changes on main.
---

The upstream changelog is the source of truth; this page summarizes it. The [installation page]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) covers the publication status — **no v0.1.0 tag or GitHub release exists yet**, so the `0.1.0` coordinates below do not resolve until one is pushed.

## Unreleased (main, at `5a2ef62`)

Breaking changes, pre-1.0 — the Waypoint / `PathResult` forms of the `ftc` converters are gone, with no overloads kept alongside:

- **Pose-clean `ftc` converters:** `BiobuzzPark.parkPath(config, Pose, Pose)` / `(config, Pose, Pose, ParkAlgorithm)` and `leavePath(config, Pose)`; `ParkPaths.toPedroPath(List<Pose>)` / `(List<Pose>, Interpolator)`; `IntakeBallPedroPath.toPedroPath(List<Pose>)` / `(List<Pose>, Tunables)` — the curve gate still runs on the Waypoint form internally, the builders take the Poses. `FollowPedroPath.toPath(FollowResult)` is unchanged on purpose: a plain pose list is `ParkPaths.toPedroPath`, and the cubic chain only exists inside a `FollowResult`.
- **Zone targeting with `innerVal`** (ported from 20373 `Field.generatePathToLoadingZoneShortest`): core `ParkZone` (axis-aligned rect, pure Java 8, no JTS) with `parkTarget(config, start, innerVal)` — closest boundary point + inward direction × (`innerVal` + body extent), capped at the centroid, wall-clamped to the 141.5 in field, end heading 0; already-overlapping throws `IllegalStateException` with the 20373 message. `BiobuzzField.redLoadingZone()` (x 0–12, y 96–120) and `blueLoadingZone()` (point-mirror in the 141.5 frame, x 129.5–141.5, y 21.5–45.5, matching the live 20373 code — Dec 5, 2026 migration, `6e9ff80`). The 20373 starting value is `innerVal = 3` ("TODO TUNE INNER VAL", was 8).
- **`AutoPark` is now Pose-clean:** the localizer, every pose parameter, and every pose returned is a `Pose`, converted at the boundary via `PoseConversions`. Inspection methods renamed to match: `parkWaypoints` → `parkPoses`, `leaveWaypoints` → `leavePoses`, `routeWaypoints` → `routeResult`, `intakePath(PathResult)` → `intakePath(List<Pose>)`. New zone methods: `parkTarget(ParkZone, innerVal)` / `(Pose, ParkZone, innerVal)` and `parkPathToZone(ParkZone, innerVal)` / `(ParkZone, innerVal, ParkAlgorithm)`; overlap throws `NoRouteException`. `generatePathToPark(double innerVal)` stays dropped.
- **Tests:** core `ParkZoneTest` (10 tests: straight + diagonal approaches with the trailing face `innerVal` inside, end heading 0, already-overlapping and edge-touching throw, centroid cap, non-square bot, red-zone wall clamp reproducing the 70.6% figure, blue 141.5 mirror coords, explicit field size); `AutoParkTest` rewritten in Poses (13 tests, including `parkPathToZone` red from a garden start ending at the computed target (8.5, 108)). Note: the 20373 garden start (64, 128) sits inside this library's inflated north flower, so the test uses (64, 120).

## 0.1.0 — 2026-12-05

Initial implementation (recorded in the changelog; no git tag or GitHub release exists yet):

- `AStarParkAlgorithm` — A* park algorithm ported from the 20373 codebase's `AStarPathfinder` (24-cell-per-side grid over the real 141.5 in field, each cell ≈ 5.90 in, octile heuristic, line-of-sight verified legs, string-pulling smoothing).
- `DijkstraParkAlgorithm` — Dijkstra park algorithm ported from the old `DijkstraPathfinder` (visibility graph over start, goal, and the 18 / 70.75 / 123.5 lattice).
- `LeaveZoneAlgorithm` — leave algorithm ported from `LeaveZone`, with the field and wall buffer as a `FieldPerimeter` parameter instead of hardcoded constants.
- `Obstacle` wraps a JTS `Geometry` (rect / circle / polygon factories); `BiobuzzField` is the BIOBUZZ preset (two hive bases centred on the field centre, four flowers, 141.5×141.5 field, 3 in wall margin, plus — in autonomous — the vertical midline at x = 70.75).
- `ftc` module: Pedro Pathing 3.0.2 wrapper — `PoseConversions`, `ParkPaths` (waypoint list to a single Pedro path, `CompoundCurve` of lines, tangent heading, as in `Field.transitPath`), `BiobuzzPark` (park/leave paths on the BIOBUZZ field, `NoRouteException` when there is no route).
- `follow` folder: `IntakeBallPath` (redesigned vision-guided pollen intake planner — corrected 3.1 area scale, explicit `pitchDownDegrees`, lens offset, longest-sequence fallback, 9 in field clamp, `Obstacle[]` overload) with `IntakeBallPedroPath`; one `FollowAlgorithm` interface with `TargetRoutePlanner` (greedy nearest-neighbour, park legs) and `WeaverRoutePlanner` (slim Marrow Weaver reimplementation — brute-force ordering to 7 targets, else greedy + 2-opt), sharing `FollowResult` and `FollowPedroPath`. The full Weaver port landed earlier the same day and was removed by Shlok (`93e093a`); the two lean planners replace it.
- Same-day refactors: the two planners became `FollowAlgorithm` instances (the static `plan(...)` methods are gone; `TargetRouteResult` / `WeaverRouteResult` and `TargetRoutePedroPath` / `WeaverRoutePedroPath` deleted); `WeaverRoutePlanner.Config` removed (clearance / intake width are constructor arguments) and its 17 constants collapsed to 7; `IntakeBallPath.Tunables` stays (camera-calibration surface, all 19 fields used); walls-as-bounds (`BiobuzzField.walls()` deleted, shared `FieldClamp`, margin = half the robot's largest side); park grid fixed for the real 141.5 in field (A* cells 5.90 in, was 6.0 in on a 144 in field; Dijkstra lattice 18 / 70.75 / 123.5, was 18 / 72 / 126).
- Gradle aligned to the proven versions (Gradle 8.9, AGP 8.7.0, Kotlin 2.1.20, Java 8), JitPack publishing for `core` and `ftc`, JUnit 5 unit tests for both modules.

Use the [upstream changelog](https://github.com/shlok-k720/FtcAutoPark/blob/main/CHANGELOG.md) for migration details and the [installation page]({{ '/docs/ftc-auto-park/installation/' | relative_url }}) for publication status.
