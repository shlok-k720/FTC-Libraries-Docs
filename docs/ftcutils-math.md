---
layout: page
library: ftcutils
topic: math
permalink: /docs/ftcutils/math/
title: Math and angles
description: Bound inputs, interpolate values, and compute wrapped heading errors.
---

`MathUtils.clamp` bounds a number; `lerp` interpolates without clamping the interpolation factor. For joystick shaping, test `deadband` or `signSquare` on positive and negative inputs before applying the result to output.

Use the degree or radian version of `angleError` consistently. Compute the shortest signed difference instead of subtracting two wrapped headings directly.

```kotlin
import com.rmsftc.utils.math.MathUtils

val error = MathUtils.angleErrorDegrees(350.0, 10.0) // -20.0
val bounded = MathUtils.clamp(error / 90.0, -1.0, 1.0)
```
