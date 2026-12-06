---
layout: page
library: ftc-auto-park
topic: weaver-routing
permalink: /docs/ftc-auto-park/weaver-routing/
title: Smooth target routes
description: Use WeaverRoutePlanner when the follow result needs a Bézier chain.
---

`WeaverRoutePlanner` (`com.rmsftc.autopark.follow.WeaverRoutePlanner`) routes through known targets as one smooth Bézier curve, instead of the straight park legs `TargetRoutePlanner` uses. It is a slim reimplementation of Marrow's Weaver algorithm on JTS (MIT, Skeleton-Army/Marrow).

```java
FollowAlgorithm woven = new WeaverRoutePlanner();            // 4.0 in clearance, no intake standoff
FollowAlgorithm woven = new WeaverRoutePlanner(4.0, 12.0);   // clearance, intake width
FollowResult smooth = woven.follow(config, robotPose, targets, BiobuzzField.allObstacles(true));
```

## Constructor arguments

There is no `Config` object — clearance and intake width are constructor arguments, and the ordering weights are fixed internals.

| Argument | Meaning | Default |
| --- | --- | --- |
| `clearanceIn` | How far from an obstacle boundary the robot keeps, in inches. | 4.0 |
| `intakeWidthIn` | Width of the intake, in inches: each non-last target is approached to a capture point this far before it (half the width off the travel line). 0 means drive dead-on to every target. | 0.0 |

Both must be finite; a non-finite value throws `IllegalArgumentException`. The intake offset is shared with `IntakeBallPath`'s `intakeOffsetInches` (aim the mouth, not the centre, at each ball) — all default to centre-on-target (0.0) and all are unmeasured until the robot is calibrated.

## How it plans

- **Target ordering:** brute-force cheapest permutation for 7 or fewer targets, otherwise greedy nearest-neighbour + 2-opt improvement (2-opt reverses any sublist that lowers the cost; it is capped at 200 targets).
- **Avoidance:** visibility-graph avoidance around JTS-buffered obstacles, with intake capture points.
- **Result:** a cubic Bézier chain. See [Reading follow results]({{ '/docs/ftc-auto-park/follow-results/' | relative_url }}) — only every third control point is a key point, the others shape the curve, and control-point headings are `NaN`.

Unlike the park-leg planner, the result can contain cubic control points. Use the Pedro [follow path converter]({{ '/docs/ftc-auto-park/pedro-paths/' | relative_url }}) (`FollowPedroPath.toPath`, which translates the cubic chain into Bézier `AtomicPath`s) rather than treating those points as positions the robot should drive through. Do not pass the control points to `ParkPaths` — that would join key points with straight lines and lose the curve.

## Limits

- ~180° reversals may hook: there are no turnaround arcs, and sharp reversals still degenerate in the adaptive builder (zero handle).
- The route aims the intake mouth via the capture points, but nothing here deploys the intake, runs the roller, or confirms a collection — arrival is not intake.
- Set clearance and intake width for the robot; those inputs are not substitutes for a physical test.
