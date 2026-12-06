---
layout: page
library: ftcutils
topic: matrices
permalink: /docs/ftcutils/matrices/
title: Matrices
description: Build small dense matrices for JVM calculations and estimator models.
---

`Matrix` (`com.rmsftc.utils.math.Matrix`) is a small immutable dense matrix, written for this library instead of pulling in an external dependency. It is the matrix type behind the [Kalman filters]({{ '/docs/ftcutils/kalman-filters/' | relative_url }}).

## Creating matrices

```java
import com.rmsftc.utils.math.Matrix;

Matrix diagonal = Matrix.diagonal(2.0, 3.0);
double[] scaled = diagonal.multiply(new double[] {4.0, 5.0});
// scaled is [8.0, 15.0]
```

| Factory / constructor | Behavior |
| --- | --- |
| `new Matrix(rows, cols)` | Zero matrix of the given shape. |
| `new Matrix(double[][] data)` | Matrix from a row-major 2-D array. |
| `Matrix.identity(n)` | `n`-by-`n` identity. |
| `Matrix.zeros(rows, cols)` | Zero matrix. |
| `Matrix.diagonal(values...)` | Diagonal matrix from the given diagonal entries. |
| `Matrix.columnVector(values...)` | Column vector from the given entries. |

`Matrix` is immutable. Arithmetic returns a new matrix, so assign the result instead of assuming the input was modified. Use `rows()` and `cols()` to check the shape of matrices passed to an estimator, and `get(row, col)`, `toArray()`, or `copy()` to read it back.

## Arithmetic

`Matrix` implements `MathOperand<Matrix>`, so in Kotlin the `+`, `-`, `*`, `/`, `%` operators work on it.

| Operation | Behavior |
| --- | --- |
| `add(other)` / `subtract(other)` | Element-wise; shapes must match. |
| `multiply(other)` | Matrix product. |
| `multiply(double[] vector)` | Matrix–vector product, returns `double[]`. |
| `multiply(double scalar)` | Scalar multiplication. |
| `divide(other)` / `remainder(other)` | Element-wise division / remainder. |
| `transpose()` | Transposed matrix. |
| `inverse()` | Gauss–Jordan elimination with partial pivoting. Throws `IllegalStateException` if the matrix is not square, or if it is singular (pivot below `1e-12`). |
| `determinant()` | Gaussian elimination. Throws `IllegalStateException` if the matrix is not square; returns `0.0` for a singular matrix. |
| `equals(other, epsilon)` | True when every entry differs by at most `epsilon`. (The `Object.equals` override is exact.) |

Check that a matrix is square and nonsingular before depending on its inverse — `inverse()` throws rather than returning a garbage result, so a singular matrix surfaces as an exception at the point of use, not as a silently wrong estimate.
