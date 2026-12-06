---
layout: page
library: ftcutils
topic: controllers
permalink: /docs/ftcutils/controllers/
title: Controllers and limiters
description: Compute output from a setpoint and measurement, then bound it separately.
---

`Controller` (`com.rmsftc.utils.control.Controller`) is a functional interface: `evaluate(setpoint, input)` returns the control output. It expects the **measured input**, not a precomputed error — the library computes `error = setpoint - input` itself. Test that a positive deviation produces the expected correction direction.

```java
import com.rmsftc.utils.control.Controller;

Controller controller = Controller.proportional(0.05);
double effort = controller.evaluate(20.0, 16.0); // 0.2
```

`evaluate(20.0, 16.0)` is `0.05 * (20.0 - 16.0) = 0.2`. Passing a precomputed error as the second argument would double-subtract it.

## Factories

Every factory has a `double` overload and a `DoubleSupplier` overload, so gains can be fixed constants or live values (for example, `Var::get` from a `PidConfig`).

| Factory | Behavior |
| --- | --- |
| `Controller.constant(value)` / `constant(supplier)` | Always returns the constant, ignoring setpoint and input. |
| `Controller.proportional(kP)` | `kP * (setpoint - input)`. |
| `Controller.integral(kI)` | I-term only, with no i-zone limit, no decay, and no cap (see below for the full form). |
| `Controller.integral(kI, iZone, decay, maxI)` | Integrates the *error*: inside the i-zone (`|error| < iZone`) the integral decays by `decay` each step, then adds `error * dt`, then clamps to `±maxI`. Returns `kI * integral`. |
| `Controller.derivative(kD)` | Differentiates the *error*: `kD * (error - prevError) / dt`. Returns `0` on the first update and whenever `dt < 1 ms`. |
| `Controller.pid(p, i, d)` | Sum of the P, I, and D parts. |
| `Controller.pidf(p, i, d, f)` | PID plus a constant feedforward term `f` — note this is a fixed constant, not a function of the setpoint. |
| `Controller.sum(controllers...)` / `Controller.multiply(controllers...)` | Sum / product of several controllers. |

Built-in controllers: `Controller.zero` (always 0), `Controller.setpoint` (returns the setpoint), `Controller.error` (`proportional(1.0)`), `Controller.negError` (`proportional(-1.0)`). `getError(setpoint, input)` returns `setpoint - input`, and `reset()` clears state — a no-op for stateless controllers.

**The `v0.1.3` error-contract fix.** Before `v0.1.3`, the I-term integrated the raw input and the D-term differentiated the raw input, so the I-term never grew with a zero input and the D-term responded to measurement changes with the wrong sign. Both now operate on the error. If you migrate from an earlier version, recheck controller inputs and signs.

**Timing.** The timed controllers (integral, derivative, and anything built from them, including `pid` / `pidf`) measure `dt` themselves with `System.nanoTime()` — one capture per step, so the interval is exact. `pid()` builds its P, I, and D parts as separate timed controllers, each tracking its own `dt`. `reset()` clears the integral, the previous error, and the time tracking; call it between separate control runs so a stale integral or error does not leak into the next run.

## Composition

Controllers compose: `add`, `subtract`, `multiply`, `divide`, `remainder` combine two controllers element-wise; `negate()`, `abs()`, and `times(scalar)` transform one. In Kotlin, `Controller` implements `MathOperand`, so `+`, `-`, `*`, `/`, `%` work too.

### `PiecewiseController` — switch gains by error size

```java
import com.rmsftc.utils.control.Controller;

Controller controller = Controller.proportional(0.05)
        .with(Controller.proportional(0.2), 10.0);
// |error| < 10  -> the 0.05 gain; |error| >= 10 -> the 0.2 gain.
```

`piecewise(base)` wraps a controller as the baseline (threshold `0.0`); `with(other, threshold)` adds a controller used when `|error| >= threshold` and below the next threshold. Thresholds are stored as absolute values, and selection is on the **error magnitude** `|setpoint - input|` — `v0.1.3` fixed an earlier version that selected on `|input|`, which switched gains on the measurement instead of on how far the system was from its target. `reset()` resets every branch. `piecewise()` on an existing `PiecewiseController` returns it unchanged.

## Limiters — bound the output separately

`Limiter` (`com.rmsftc.utils.control.Limiter`) is a stateful output limiter: it rate-limits how fast the output can move toward the target, then clamps it to the configured output range. It reads its limits live from a `LimiterConfig`, so tuning the config at runtime retunes the limiter. The time step is passed in explicitly, so the limiter stays deterministic and testable — pass the loop's `dt` in seconds.

```java
import com.rmsftc.utils.control.Limiter;
import com.rmsftc.utils.control.LimiterConfig;

LimiterConfig config = new LimiterConfig(c -> c.maxRate.set(2.0));
Limiter limiter = config.limiter();
// in the loop:
double power = limiter.limit(targetPower, dtSeconds);
```

| Member | Behavior |
| --- | --- |
| `LimiterConfig.maxRate` | Maximum output change per second. Default: `Double.POSITIVE_INFINITY` (no rate limit). |
| `LimiterConfig.minOutput` / `maxOutput` | Output range. Defaults: `-1.0` / `1.0` (motor-power range). |
| `config.limiter()` | A `Limiter` using this config. `new Limiter(config, initialOutput)` sets the starting output (default `0.0`). |
| `limiter.limit(target, dt)` | Moves from the previous output toward `target` by at most `maxRate * dt`, then clamps to `[minOutput, maxOutput]`. An infinite rate is special-cased so a `dt` of `0` does not produce `NaN`. |
| `limiter.get()` / `limiter.reset()` / `limiter.reset(output)` | Most recent limited output; reset to `0.0` or to a given output. |

## Tunable gains with `PidConfig`

`PidConfig` (`com.rmsftc.utils.control.PidConfig`) is a `Configuration` holding the four gains as tunable `Var<Double>`s — `p`, `i`, `d`, `f` — all defaulting to `0.0`. `controller()` builds a PIDF controller that reads the gains live (`Controller.pidf(p::get, i::get, d::get, f::get)`), so changing a gain later retunes the controller without rebuilding it. See [Configuration and variables]({{ '/docs/ftcutils/configuration/' | relative_url }}) for how `Configuration` and `Var` work.

Choose PID or PIDF only if the simpler controller does not meet the task. Use a `Limiter` with `LimiterConfig` for output and rate limits, and reset stateful controllers between separate control runs as appropriate.
