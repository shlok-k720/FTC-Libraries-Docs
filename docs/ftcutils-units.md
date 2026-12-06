---
layout: page
library: ftcutils
topic: units
permalink: /docs/ftcutils/units/
title: Units
description: Carry angle, distance, and time units through a calculation.
---

`NumericalValue<U>` associates a scalar with a unit family such as `AngleUnit`, `DistanceUnit`, or `TimeUnit`. Arithmetic on compatible values converts operands before combining them. Convert at the boundary when handing a scalar to an API that does not carry a unit.

Custom `NumericalUnit` factors describe how many of the target unit equal one base unit. For example, with meters as the base, the centimeters factor is 100, not 0.01. Test a conversion in both directions before using a custom unit.
