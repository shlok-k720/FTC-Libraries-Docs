---
layout: page
library: ftc-auto-park
topic: dijkstra
permalink: /docs/ftc-auto-park/dijkstra/
title: Dijkstra parking
description: Plan with a sparse visibility graph and know its limits.
---

`DijkstraParkAlgorithm` includes the exact start and goal plus lattice locations at 18, 70.75, and 123.5 inches on each axis. It connects pairs that can see one another past the expanded obstacles and finds the shortest route in that graph.

The graph does not contain every obstacle corner. A corridor can exist in the real field without being represented by the graph. Compare its result with [A*]({{ '/docs/ftc-auto-park/a-star/' | relative_url }}) before attributing a failed search solely to the physical layout.
