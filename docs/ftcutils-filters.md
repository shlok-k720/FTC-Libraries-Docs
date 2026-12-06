---
layout: page
library: ftcutils
topic: filters
permalink: /docs/ftcutils/filters/
title: Signal filters
description: Smooth scalar samples without mixing state between sensors.
---

`Filter` (`com.rmsftc.utils.filter.Filter`) is a functional interface for one filtering step on a scalar signal: `update(newInput, covariance, oldOutput)`. Stateless filters compute the new output from the given inputs; stateful filters (`KalmanFilter`, `ExtendedKalmanFilter`) implement it as a 1-D convenience — a predict step plus a correction with the scalar measurement, returning the first state component — and ignore the `covariance` and `oldOutput` arguments, because they keep their own covariance and state. `Filter` also has `predict()`, `update(double[] measurement)`, and `reset()` defaults (no-ops for stateless filters), and it implements `MathOperand<Filter>`, so filters can be added, subtracted, multiplied, divided, or remaindered, and combined with `+`, `-`, `*`, `/`, `%` in Kotlin.

## Factories

| Factory | Behavior |
| --- | --- |
| `Filter.lowPassFilter(alpha)` | `alpha * newInput + (1 - alpha) * oldOutput`. Larger `alpha` tracks faster and filters less. No range check on `alpha`. |
| `Filter.highPassFilter(alpha)` | Passes fast changes, blocks steady values: `alpha * (oldOutput + newInput - previousInput)`. `alpha` in `[0, 1]` is how much of the previous output is kept; closer to `1` means a slower cutoff. Throws `IllegalArgumentException` if `alpha` is outside `[0, 1]`. |
| `Filter.movingAverageFilter(windowSize)` | Mean of the last `windowSize` inputs. `windowSize` must be at least 1, or it throws `IllegalArgumentException`. |

The high-pass and moving-average factories return **stateful** filters: each factory call returns an independent filter that remembers its own previous input or window. Do not share one factory result across two signals — create one filter per signal.

## `FilterState` — one wrapper per signal

`FilterState` holds the previous output (and the covariance) so callers don't have to carry them between loops. Use one `FilterState` per signal. It keeps the last output and drives a `Filter` such as low-pass, high-pass, or moving average. A moving-average window counts samples, not elapsed seconds.

```java
import com.rmsftc.utils.filter.Filter;
import com.rmsftc.utils.filter.FilterState;

FilterState smoother = new FilterState(Filter.movingAverageFilter(5));
double filtered = smoother.update(20.0);
```

| Method | Behavior |
| --- | --- |
| `new FilterState(filter)` / `new FilterState(filter, initialOutput)` | Wraps a filter; initial output defaults to `0.0`, covariance to `0.0`. |
| `update(newInput)` / `update(newInput, covariance)` | Filters the input using the stored output (and remembers the given covariance). Returns the new output. |
| `get()` / `getCovariance()` / `setCovariance(covariance)` | Most recent output / covariance. |
| `reset()` / `reset(initialOutput)` | Resets the output (to `0.0`, or the given value) and resets the wrapped filter — a no-op for stateless filters. |

Create the state once, feed it each new measurement, and reset it when a new run should start without the previous history. Check lag as well as noise when selecting a window size: a wider moving-average window or a smaller low-pass `alpha` smooths more but lags further behind a changing signal. A `FilterState` wrapping a stateful filter (high-pass or moving-average) holds state in two places — the wrapper's output and the filter's own memory — so reset the wrapper (which resets the filter too) rather than trying to clear one half.

For a state estimator with a matrix model rather than a scalar smoother, see [Kalman filters]({{ '/docs/ftcutils/kalman-filters/' | relative_url }}).
