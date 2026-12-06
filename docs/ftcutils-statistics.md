---
layout: page
library: ftcutils
topic: statistics
permalink: /docs/ftcutils/statistics/
title: Statistics
description: Summarize measurements and choose sample or population statistics.
---

`Statistics` is a stateless Kotlin `object` (`com.rmsftc.utils.math.Statistics`) for descriptive statistics over `DoubleArray` samples — handy for sensor characterization such as loop-time or encoder-noise measurements. Every function is pure and Java-friendly: call it from Java as `Statistics.mean(new double[]{...})`.

## Functions

| Function | Behavior |
| --- | --- |
| `sum(values)` | Sum of all values. |
| `mean(values)` | Arithmetic mean. |
| `median(values)` | Middle value; average of the two middle values for even counts. |
| `min(values)` / `max(values)` | Smallest / largest value. |
| `variance(values)` | Population variance: mean of squared deviations from the mean. |
| `sampleVariance(values)` | Sample variance, Bessel-corrected (divides by `n - 1`). Needs at least 2 values. |
| `stddev(values)` | Population standard deviation: `sqrt(variance)`. |
| `sampleStddev(values)` | Sample standard deviation: `sqrt(sampleVariance)`. |
| `percentile(values, p)` | The `p`-th percentile (`p` in `[0, 100]`) by linear interpolation between closest ranks: the value at rank `p / 100 * (n - 1)` in the sorted data. |

Use `Statistics.mean` for a representative level when outliers are small, or `median` when isolated spikes should not dominate. `stddev` describes the supplied population; `sampleStddev` estimates its spread from a sample — use the sample variant when the values are a sample of a larger population, for example a short recording of sensor noise.

```kotlin
import com.rmsftc.utils.math.Statistics

val samples = doubleArrayOf(19.9, 20.1, 20.0)
val center = Statistics.median(samples)
val spread = Statistics.sampleStddev(samples)
```

## Pitfalls

- **Empty input throws.** Every function throws `IllegalArgumentException` (`"values must not be empty"`) on an empty array. The sample variants also require at least two values (`"sampleVariance needs at least 2 values"`).
- **`percentile` validates its argument.** `p` must be in `[0, 100]` or it throws `IllegalArgumentException`.
- **Check the number of finite samples before calculating.** Track sample count alongside spread so a tiny sample is not mistaken for a stable sensor. The functions do not filter `NaN` or infinite values — a single `NaN` sample makes the result `NaN`.
