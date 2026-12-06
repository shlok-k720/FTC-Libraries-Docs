---
layout: page
library: ftc-auto-park
topic: a-star
permalink: /docs/ftc-auto-park/a-star/
title: A* parking
description: Plan with a grid and understand why a legal endpoint may be unreachable.
---

`AStarParkAlgorithm` searches a 24-by-24 grid over the BIOBUZZ field. It checks line-of-sight along candidate segments and avoids corner cutting across blocked grid neighbors. A smoothing pass can skip intermediate grid points when the longer segment is clear.

If the exact endpoint is outside the expanded obstacles but its grid cell center is not, the planner looks for an accessible nearby cell. An empty path still means that the planner found no route for those inputs. Check geometry and sample density before comparing against another algorithm.
