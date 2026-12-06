---
layout: page
library: ftc-auto-park
topic: biobuzz-field
permalink: /docs/ftc-auto-park/biobuzz-field/
title: BIOBUZZ field preset
description: Select the obstacle list and bounds for the 141.5-inch season model.
---

`BiobuzzField` (`com.rmsftc.autopark.sample.BiobuzzField`) is the season preset for the real 141.5-by-141.5-inch BIOBUZZ field, matching the 20373 codebase after its December 5, 2026 migration from the 144-inch model (`6e9ff80`). Two constants anchor it:

```java
public static final double FIELD_SIZE_INCHES = 141.5;
public static final double MIDLINE_X_INCHES = FIELD_SIZE_INCHES / 2.0; // 70.75
```

The alliances split west/east, so the midline is vertical: the red hive goals sit west (x 58.75), the blue ones east (x 82.75), the red loading zone is west, and the blue one east.

## Obstacles

`obstacles()` returns the raw footprints — the park algorithms inflate them for the robot, so pass them as-is:

| Obstacle | Rect (minX, minY, maxX, maxY) |
| --- | --- |
| West hive base | 43.75, 50.0, 49.75, 94.0 |
| East hive base | 91.75, 50.0, 97.75, 94.0 |
| West flower | 0.0, 45.0, 4.9, 51.0 |
| North flower | 45.0, 136.6, 51.0, 141.5 |
| East flower | 136.6, 93.0, 141.5, 99.0 |
| South flower | 93.0, 0.0, 99.0, 4.9 |

The hive bases are centred on the field centre (70.75 ± 24 in), per Shlok — in the 144 frame the wall-based and centre-based rules agreed, in the 141.5 frame they diverge by 1.25 in and the centre rule wins. The flowers sit flush against the perimeter walls with their 4.9 in depth unchanged, so the north and east flowers moved with the boundary when the field shrank.

## Midline

`midline()` is a 1 in wide rect centred on x = 70.75, running the full height of the field. It is a plain obstacle, so the planners inflate it like any other — a dead band of roughly ±14 in around x = 70.75 in autonomous. Whether it should become a bounds like the walls is an open question in the upstream code.

`allObstacles(auto)` returns hives + flowers, plus the midline when `auto` is true. In teleop the robot may cross to the other side, so the midline is left out. The perimeter is never in this list: the field is a bounds, not an obstacle — the follow planners clamp the route inside it instead of inflating a wall obstacle, which used to block every start and target within ~14 in of a wall.

## Perimeter and zones

- `perimeter()` — the 141.5×141.5 field with the default 3 in wall margin. `perimeter(buffer)` takes a custom buffer. See [Field perimeter]({{ '/docs/ftc-auto-park/field-perimeter/' | relative_url }}).
- `redLoadingZone()` — x 0–12, y 96–120 (12×24, west-wall anchored). `blueLoadingZone()` — x 129.5–141.5, y 21.5–45.5, the point-mirror of red in the 141.5 frame, matching the live 20373 code exactly. See [Loading-zone targets]({{ '/docs/ftc-auto-park/loading-zones/' | relative_url }}).

Pass the obstacle set appropriate to the routine instead of assuming every helper includes the same obstacles. Do not reuse this preset for a different field without checking its measurements and the planners' assumptions — the A* grid and Dijkstra lattice are built for this field size.
