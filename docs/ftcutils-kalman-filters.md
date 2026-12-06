---
layout: page
library: ftcutils
topic: kalman-filters
permalink: /docs/ftcutils/kalman-filters/
title: Kalman filters
description: Choose a linear or extended state estimator.
---

Both filters live in `com.rmsftc.utils.filter`, are built on [Matrices]({{ '/docs/ftcutils/matrices/' | relative_url }}), and implement the `Filter` interface — so they can be wrapped in a `FilterState` or combined with other filters. Their covariance update uses the Joseph form, which stays symmetric and positive-definite even with rounding error. Start with a small test whose expected behavior you can calculate. Check covariance and matrix dimensions before interpreting the estimate.

## `KalmanFilter` — linear models

A linear Kalman filter over a matrix state. It holds the state estimate and its covariance, so callers just call `predict()` and `update(double[])` each loop. The model is the standard linear one:

```text
x' = F x + B u          (predict)
P' = F P Fᵀ + Q
z  = H x                (measurement)
```

{% raw %}
```java
import com.rmsftc.utils.filter.KalmanFilter;
import com.rmsftc.utils.math.Matrix;

// Track a position moving at constant velocity, measuring position only.
double dt = 0.02;
Matrix f = new Matrix(new double[][]{{1, dt}, {0, 1}});
Matrix h = new Matrix(new double[][]{{1, 0}});
Matrix q = Matrix.diagonal(0.001, 0.001);
Matrix r = Matrix.diagonal(0.05);
KalmanFilter filter = new KalmanFilter(f, h, q, r,
        new double[]{0, 0}, Matrix.identity(2));
// in the loop:
filter.predict();
filter.update(new double[]{measuredPosition});
double position = filter.getState()[0];
```
{% endraw %}

| Constructor / method | Behavior |
| --- | --- |
| `new KalmanFilter(f, h, q, r, initialState, initialCovariance)` | No control input (`B` is absent). |
| `new KalmanFilter(f, b, h, q, r, initialState, initialCovariance)` | With control-input matrix `b` (`n`-by-`k`), or `null` for no control input. |
| `predict()` / `predict(double[] control)` | Predicts the next state; the control input is ignored when there is no `B`. |
| `update(double[] measurement)` | Corrects the estimate with a measurement. Throws `IllegalArgumentException` if the measurement length does not match `H`'s row count. |
| `getState()` | A copy of the current state estimate. |
| `getCovariance()` | A copy of the current state covariance. |
| `reset()` | Restores the initial state estimate and covariance. |

The constructor validates the model and throws `IllegalArgumentException` on a mismatch: `F` must be square, `H` must have as many columns as `F` has states, `Q` must be `n`-by-`n`, `R` must be `m`-by-`m` (where `m` is the measurement size), `B` must have as many rows as `F` has states, `initialState` must have length `n`, and `initialCovariance` must be `n`-by-`n`.

The `Filter` scalar step `update(newInput, covariance, oldOutput)` is a 1-D convenience — a predict plus a correction with the scalar measurement, returning the first state component. It only works for 1-D filters (1 state, 1 measurement) and throws `UnsupportedOperationException` otherwise; the `covariance` and `oldOutput` arguments are ignored, because the filter keeps its own covariance and state.

## `ExtendedKalmanFilter` — nonlinear models

`ExtendedKalmanFilter` is for nonlinear models. It requires functions for the process and measurement models and their Jacobians, evaluated at the current state; the filter linearizes around the estimate each step. Verify each Jacobian with small numerical perturbations and replay a recorded sample sequence before using the output in a controller.

{% raw %}
```java
import com.rmsftc.utils.filter.ExtendedKalmanFilter;
import com.rmsftc.utils.math.Matrix;

// 1-D state, nonlinear measurement z = x^2.
ExtendedKalmanFilter ekf = new ExtendedKalmanFilter(
        (state, control) -> new double[]{state[0] + control[0]},
        state -> new double[]{state[0] * state[0]},
        (state, control) -> Matrix.identity(1),
        state -> new Matrix(new double[][]{{2 * state[0]}}),
        Matrix.diagonal(0.0), Matrix.diagonal(0.1),
        new double[]{1.5}, Matrix.identity(1));
// in the loop:
ekf.predict(new double[]{0.0});
ekf.update(new double[]{measuredSquared});
```
{% endraw %}

| Constructor argument | Meaning |
| --- | --- |
| `ProcessModel` — `apply(state, control)` | Next state `f(x, u)`. |
| `MeasurementModel` — `apply(state)` | Expected measurement `h(x)`. |
| `ProcessJacobian` — `apply(state, control)` | `df/dx` at `(x, u)`, an `n`-by-`n` matrix. |
| `MeasurementJacobian` — `apply(state)` | `dh/dx` at `x`. |
| `q`, `r` | Process- and measurement-noise covariances (`n`-by-`n` and `m`-by-`m`). |
| `initialState`, `initialCovariance` | Initial estimate and covariance. |

`predict()` with no arguments passes an empty control array to the process model, so models that read the control must use `predict(double[])` instead. `predict` throws `IllegalStateException` if the process model changes the state size or if the process Jacobian is not `n`-by-`n`. Like the linear filter, it has `update(double[])`, `getState()`, `getCovariance()`, `reset()`, and the same 1-D scalar `Filter` convenience.

## Choosing

- The model is linear (constant-velocity motion, a sensor that reads the state directly): `KalmanFilter`. It needs matrices only — no functions, no Jacobians.
- The model or the measurement is nonlinear (a range sensor, a heading-dependent measurement): `ExtendedKalmanFilter`. The extra work is the two Jacobians, and a wrong Jacobian is the usual failure — check it numerically (`(f(x + ε) - f(x - ε)) / 2ε`) before trusting the estimate.
