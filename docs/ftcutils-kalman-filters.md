---
layout: page
library: ftcutils
topic: kalman-filters
permalink: /docs/ftcutils/kalman-filters/
title: Kalman filters
description: Choose a linear or extended state estimator.
---

`KalmanFilter` takes a matrix model for state transitions, control, measurements, and noise. Start with a small test whose expected behavior you can calculate. Check covariance and matrix dimensions before interpreting the estimate.

`ExtendedKalmanFilter` is for nonlinear models. It requires functions for the process and measurement models and their Jacobians. Verify each Jacobian with small numerical perturbations and replay a recorded sample sequence before using the output in a controller.
