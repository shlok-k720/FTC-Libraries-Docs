---
layout: page
library: ftc-auto-park
topic: pose-conversions
permalink: /docs/ftc-auto-park/pose-conversions/
title: Pedro pose conversions
description: Convert at the boundary without changing the field coordinate frame.
---

Use `PoseConversions.toWaypoint` before passing a Pedro pose to a core planner. Use `toPedro` for a waypoint that needs to go back to Pedro. The conversions preserve the coordinate values; they do not fix a different field origin, a reversed axis, or a degree/radian mismatch.

Check a round trip with known inch values and a nonzero radian heading before debugging an entire route.
