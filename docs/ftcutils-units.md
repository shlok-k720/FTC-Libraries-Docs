---
layout: page
library: ftcutils
topic: units
permalink: /docs/ftcutils/units/
title: Units
description: Carry angle, distance, and time units through a calculation.
---

`NumericalValue<U>` (`com.rmsftc.utils.math.units.NumericalValue`) associates a scalar with a unit family such as `AngleUnit`, `DistanceUnit`, or `TimeUnit`. Arithmetic on compatible values converts operands before combining them, so `1 m + 50 cm` is `1.5 m` — the result keeps the left-hand value's unit. Convert at the boundary when handing a scalar to an API that does not carry a unit.

```java
import com.rmsftc.utils.math.units.NumericalValue;
import com.rmsftc.utils.math.units.basic.DistanceUnit;
import com.rmsftc.utils.math.units.basic.TimeUnit;

NumericalValue<DistanceUnit> distance = NumericalValue.of(1.5, DistanceUnit.METER);
double inInches = distance.convertTo(DistanceUnit.INCH).getValue(); // ~59.06
NumericalValue<TimeUnit> dt = NumericalValue.of(20.0, TimeUnit.MILLISECOND);
double dtSeconds = dt.convertTo(TimeUnit.SECOND).getValue(); // 0.02
```

## How units work

A `NumericalUnit` declares a **from-base factor**: how many of the unit make one base unit. The base units are radian, meter, and second. Conversion is `value * factor(target) / factor(source)` — dividing by the source factor gives base units, multiplying by the target factor gives the target unit.

| Unit family | Constants (factor) |
| --- | --- |
| `AngleUnit` (base radian) | `RADIAN` (1.0), `DEGREE` (180/π ≈ 57.2958) |
| `DistanceUnit` (base meter) | `METER` (1.0), `CENTIMETER` (100.0), `MILLIMETER` (1000.0), `INCH` (39.3701), `FOOT` (3.28084) |
| `TimeUnit` (base second) | `SECOND` (1.0), `MINUTE` (1/60 ≈ 0.0167), `MILLISECOND` (1000.0), `MICROSECOND` (1,000,000.0), `NANOSECOND` (1,000,000,000.0) |
| `NumberUnit` | `INST` (1.0) — a unitless count |

Custom `NumericalUnit` factors describe how many of the target unit equal one base unit. For example, with meters as the base, the centimeters factor is 100, not 0.01. Test a conversion in both directions before using a custom unit.

## API

- `NumericalValue.of(value, unit)` (or `new NumericalValue<>(value, unit)`); `getValue()` returns the raw amount in `getUnit()`; `convertTo(targetUnit)` returns a new value; `unit.of(value)` is a shortcut for creating a value in that unit.
- Arithmetic — `add`, `subtract`, `multiply`, `divide`, `remainder` — converts the other operand into this value's unit first, so values of the same family combine regardless of their units. `multiply(double)` / `divide(double)` scale by a plain scalar, keeping the unit. In Kotlin, `NumericalValue` implements `MathOperand`, so `+`, `-`, `*`, `/`, `%` work.
- The type parameter keeps families apart: a `NumericalValue<DistanceUnit>` cannot be combined with a `NumericalValue<TimeUnit>` — that is a compile error, not a runtime surprise.
- **Same-unit short-circuit.** Converting a value to its own unit returns it unchanged. `v0.1.3` added this because the round-trip through base units drifted `Clock.SYSTEM.nowNanos()` by ±1 ns.

The `Clock` type in `core` is built on this: a clock supplies time as a `NumericalValue<TimeUnit>` — see [Clocks and elapsed time]({{ '/docs/ftcutils/clocks/' | relative_url }}).
