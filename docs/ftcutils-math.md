---
layout: page
library: ftcutils
topic: math
permalink: /docs/ftcutils/math/
title: Math and angles
description: Bound inputs, interpolate values, and compute wrapped heading errors.
---

`MathUtils` is a stateless Kotlin `object` (`com.rmsftc.utils.math.MathUtils`); every function is pure and Java-friendly — call it from Java as `MathUtils.clamp(...)`. All functions take and return `Double` unless noted.

## Bounding and interpolation

| Function | Behavior |
| --- | --- |
| `clamp(value, min, max)` | Bounds `value` to `[min, max]`. Overloads for `Double`, `Int`, and `Long`. |
| `lerp(a, b, t)` | `a` at `t = 0`, `b` at `t = 1`. `t` is **not** clamped, so values outside `[0, 1]` extrapolate. |
| `mapRange(value, fromMin, fromMax, toMin, toMax)` | Linearly maps between ranges. Throws `IllegalArgumentException` if `fromMin == fromMax`. |
| `rateLimit(previous, target, maxChange)` | Moves `previous` toward `target` by at most `maxChange`; returns `target` when it is within `maxChange`. Stateless — the caller keeps `previous`. |

## Angles

| Function | Behavior |
| --- | --- |
| `wrapAngleDegrees(angle)` / `wrapAngleRadians(angle)` | Wraps to `[-180, 180)` / `[-π, π)`. |
| `normalizeDegrees360(angle)` / `normalizeRadians2Pi(angle)` | Normalizes to `[0, 360)` / `[0, 2π)`. |
| `angleErrorDegrees(target, current)` / `angleErrorRadians(target, current)` | Shortest signed error from `current` to `target`; positive means turn counterclockwise (toward increasing angle). Result in `[-180, 180)` / `[-π, π)`. |
| `lerpAngleDegrees(a, b, t)` / `lerpAngleRadians(a, b, t)` | Like `lerp`, but takes the short way around the circle (350° → 10° passes through 0°). Result is wrapped. |
| `toRadians(degrees)` / `toDegrees(radians)` | Degree/radian conversion. |
| `headingTo(dx, dy)` | Heading in radians, `[-π, π]`, of the direction `(dx, dy)` — `atan2(dy, dx)`. Zero displacement gives `0`. |

Argument order matters: `angleErrorDegrees(target, current)`. The first argument is the target, the second is the current heading. `angleErrorDegrees(5.0, 355.0)` is `10.0`; swapping the arguments flips the sign.

```kotlin
import com.rmsftc.utils.math.MathUtils

val error = MathUtils.angleErrorDegrees(350.0, 10.0) // -20.0
val bounded = MathUtils.clamp(error / 90.0, -1.0, 1.0)
```

Use the degree or radian version of `angleError` consistently. Compute the shortest signed difference instead of subtracting two wrapped headings directly — `5.0 - 355.0` is `-350.0`, but the shortest error is `10.0`.

## Joystick shaping and comparison

| Function | Behavior |
| --- | --- |
| `deadband(value, deadband)` | Returns `0` when `|value| < deadband`, otherwise `value` unchanged. Note the strict `<`: a value exactly at the deadband passes through. |
| `signSquare(value)` | Sign-preserving square, `value * |value|`, for joystick curves. |
| `signCube(value)` | Sign-preserving cube, `value^3`. |
| `epsilonEquals(a, b)` / `epsilonEquals(a, b, epsilon)` | True when `|a - b| <= epsilon`. The two-argument form uses `1e-9`. |

For joystick shaping, test `deadband` or `signSquare` on positive and negative inputs before applying the result to output — both preserve sign, so a negative stick deflection stays negative.
