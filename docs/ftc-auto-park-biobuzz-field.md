---
layout: page
library: ftc-auto-park
topic: biobuzz-field
permalink: /docs/ftc-auto-park/biobuzz-field/
title: BIOBUZZ field preset
description: Select the obstacle list and bounds for the 141.5-inch season model.
---

`BiobuzzField` models the 141.5-inch square with hive bases and flowers. `obstacles()` provides the standard footprints; `allObstacles(true)` also includes the autonomous midline. Pass the set appropriate to the routine instead of assuming every helper includes the same obstacles.

The field perimeter describes bounds; it is not a list of obstacle polygons. Do not reuse this preset for a different field without checking its measurements and the planner's assumptions.
