---
layout: page
library: ftc-auto-park
topic: weaver-routing
permalink: /docs/ftc-auto-park/weaver-routing/
title: Smooth target routes
description: Use WeaverRoutePlanner when the follow result needs a Bézier chain.
---

`WeaverRoutePlanner` sequences known targets and builds a smooth route with avoidance and intake standoff. Set its clearance and intake width for the robot; those inputs are not substitutes for a physical test.

Unlike the park-leg planner, the result can contain cubic control points. Use the Pedro [follow path converter]({{ '/docs/ftc-auto-park/pedro-paths/' | relative_url }}) rather than treating those points as positions the robot should drive through.
