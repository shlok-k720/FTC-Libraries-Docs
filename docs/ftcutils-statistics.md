---
layout: page
library: ftcutils
topic: statistics
permalink: /docs/ftcutils/statistics/
title: Statistics
description: Summarize measurements and choose sample or population statistics.
---

Use `Statistics.mean` for a representative level when outliers are small, or `median` when isolated spikes should not dominate. `stddev` describes the supplied population; `sampleStddev` estimates its spread from a sample.

```kotlin
import com.rmsftc.utils.math.Statistics

val samples = doubleArrayOf(19.9, 20.1, 20.0)
val center = Statistics.median(samples)
val spread = Statistics.sampleStddev(samples)
```

Check the number of finite samples before calculating. Track sample count alongside spread so a tiny sample is not mistaken for a stable sensor.
