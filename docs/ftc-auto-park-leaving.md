---
layout: page
library: ftc-auto-park
topic: leaving
permalink: /docs/ftc-auto-park/leaving/
title: Leaving a wall
description: Move the footprint clear without treating leave planning as obstacle avoidance.
---

`LeaveZoneAlgorithm.calculatePathToLeave` projects the robot center into the rectangle where its footprint clears the wall buffer. It preserves heading. If the footprint is already clear, the core result contains only the start point; it does not require a move.

Test wall, corner, and already-clear starts separately. The algorithm accepts a perimeter rather than obstacles, so check the intended motion against objects near the starting wall before following it.
