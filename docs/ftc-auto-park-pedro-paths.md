---
layout: page
library: ftc-auto-park
topic: pedro-paths
permalink: /docs/ftc-auto-park/pedro-paths/
title: Building Pedro paths
description: Choose a converter that matches the planner's result.
---

| Input | FTC adapter |
| --- | --- |
| Parking waypoints or straight legs | `ParkPaths.toPedroPath` |
| Known-target `FollowResult` | `FollowPedroPath.toPath` |
| Vision-intake route | `IntakeBallPedroPath` |

Check for an empty or unusable result before conversion. Keep your existing Pedro `Follower`, localizer, and drivetrain setup. Start with a short clear path and check completion and stop behavior before using a planned autonomous route.
