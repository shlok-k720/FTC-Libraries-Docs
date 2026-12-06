---
layout: page
library: ftcutils
topic: filters
permalink: /docs/ftcutils/filters/
title: Signal filters
description: Smooth scalar samples without mixing state between sensors.
---

Use one `FilterState` per signal. It keeps the last output and drives a `Filter` such as low-pass, high-pass, or moving average. A moving-average window counts samples, not elapsed seconds.

```java
import com.rmsftc.utils.filter.Filter;
import com.rmsftc.utils.filter.FilterState;

FilterState smoother = new FilterState(Filter.movingAverageFilter(5));
double filtered = smoother.update(20.0);
```

Create the state once, feed it each new measurement, and reset it when a new run should start without the previous history. Check lag as well as noise when selecting a window size.
