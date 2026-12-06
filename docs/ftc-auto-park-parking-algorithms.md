---
layout: page
library: ftc-auto-park
topic: parking-algorithms
permalink: /docs/ftc-auto-park/parking-algorithms/
title: Choosing a parking algorithm
description: Compare grid search and a visibility graph on the same scenario.
---

| Option | How it searches |
| --- | --- |
| [A*]({{ '/docs/ftc-auto-park/a-star/' | relative_url }}) | Searches a 24-by-24 grid, then smooths visible legs. |
| [Dijkstra]({{ '/docs/ftc-auto-park/dijkstra/' | relative_url }}) | Connects visible pairs among the endpoints and a sparse lattice. |

Use the same dimensions, raw obstacles, start, and goal for comparison. Inspect the actual segments rather than comparing waypoint counts alone. Keep a safe fallback for inputs that produce no route; neither search certifies the robot's physical motion.
