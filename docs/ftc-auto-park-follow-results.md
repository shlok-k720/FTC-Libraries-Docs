---
layout: page
library: ftc-auto-park
topic: follow-results
permalink: /docs/ftc-auto-park/follow-results/
title: Reading follow results
description: Distinguish path points, curve handles, and unreachable targets.
---

`FollowResult.getPath()` returns waypoints along the route. `getVisitedTargets()` reports targets in visit order and `getUnvisitedTargets()` reports those the planner could not reach. A nonempty route does not imply that all targets were reached.

`getControlPoints()` is separate. On a cubic chain only every third point is a key point; the others shape the curve. Their headings are not driving headings. The line-leg planner returns an empty control-point list.
