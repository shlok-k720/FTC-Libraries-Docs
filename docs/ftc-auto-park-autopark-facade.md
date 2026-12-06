---
layout: page
library: ftc-auto-park
topic: autopark-facade
permalink: /docs/ftc-auto-park/autopark-facade/
title: AutoPark facade
description: Request paths from a pose supplier without giving the planner control of the follower.
---

The `AutoPark` facade on `main` is **unreleased**. `AutoPark.biobuzz` uses a Pedro `Pose` supplier and a `RobotConfig`; the supplied pose is the origin when using a method without an explicit start. It can produce park, leave, or known-target paths.

Use inspection methods such as `parkPoses` and `routeResult` when diagnosing a route. Handle an unavailable path before commanding movement. The facade returns paths; the OpMode still starts, updates, and stops the follower.
