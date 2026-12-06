---
layout: page
library: ftc-auto-park
topic: target-routing
permalink: /docs/ftc-auto-park/target-routing/
title: Routing through known targets
description: Connect reachable targets with park legs.
---

`TargetRoutePlanner` chooses targets greedily and plans a park leg to each using a `ParkAlgorithm`. Start here if you already know field positions and want a waypoint route rather than one fitted curve.

Greedy order is not guaranteed to minimize the whole route. Inspect `getVisitedTargets()` and `getUnvisitedTargets()` before deciding whether a partial route is useful; a target blocked by obstacles is reported separately rather than counted as visited.
