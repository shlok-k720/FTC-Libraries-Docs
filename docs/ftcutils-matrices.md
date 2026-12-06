---
layout: page
library: ftcutils
topic: matrices
permalink: /docs/ftcutils/matrices/
title: Matrices
description: Build small dense matrices for JVM calculations and estimator models.
---

`Matrix` is immutable. Arithmetic returns a new matrix, so assign the result instead of assuming the input was modified. Use `rows()` and `cols()` to check the shape of matrices passed to an estimator.

```java
import com.rmsftc.utils.math.Matrix;

Matrix diagonal = Matrix.diagonal(2.0, 3.0);
double[] scaled = diagonal.multiply(new double[] {4.0, 5.0});
// scaled is [8.0, 15.0]
```

Check that a matrix is square and nonsingular before depending on its inverse.
