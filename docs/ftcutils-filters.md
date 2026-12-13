---
layout: page
library: ftcutils
topic: filters
permalink: /docs/ftcutils/filters/
title: Filters
description: Smooth a jumpy sensor reading.
---

Sensor readings jump around. A distance sensor might read 20.0, then 20.4, then 19.7, even though nothing moved. A filter smooths those jumps out, so the number you use is steadier.

## Step 1: Make a filter

Make one filter for each sensor. Put this where you set up your OpMode:

{% capture java_code %}
import com.rmsftc.utils.filter.Filter;
import com.rmsftc.utils.filter.FilterState;

FilterState smoother = new FilterState(Filter.movingAverageFilter(5));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.filter.Filter
import com.rmsftc.utils.filter.FilterState

val smoother = FilterState(Filter.movingAverageFilter(5))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This one averages the last 5 readings.

## Step 2: Feed it readings

Once per loop, give it the newest reading. It gives you back the smoothed number:

{% capture java_code %}
double filtered = smoother.update(rawReading);
{% endcapture %}
{% capture kotlin_code %}
val filtered = smoother.update(rawReading)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use `filtered` in your code instead of `rawReading`.

## Which filter should you use?

- **Moving average** (`Filter.movingAverageFilter(5)`) — averages the last few readings. Simple and steady. A bigger number smooths more but reacts more slowly when the real value changes.
- **Low-pass** (`Filter.lowPassFilter(0.2)`) — each new reading moves the result part of the way toward it. A smaller number smooths more and reacts more slowly. A bigger number tracks the sensor faster.
- **High-pass** (`Filter.highPassFilter(0.9)`) — the opposite: it ignores steady values and only passes sudden changes. Most teams do not need this one.

Start with a moving average of 5. If the result reacts too slowly, use a smaller number. If it is still too jumpy, use a bigger one.

## Start fresh each run

When a new run starts, clear the old readings out:

{% capture java_code %}
smoother.reset();
{% endcapture %}
{% capture kotlin_code %}
smoother.reset()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Otherwise the first readings of the new run get averaged with leftovers from the last run.

One warning: for the moving-average and high-pass filters, `reset()` does not clear the remembered readings (the window of past values). The old readings stay until enough new readings push them out. If that matters — for example, the first second of a run must be clean — make a fresh `FilterState` at the start of the run instead of resetting the old one.

## Common mistake

Do not use one filter for two sensors. Each filter remembers the readings it has seen, so sharing one mixes the two sensors together. Make a separate filter for each sensor.

## Kalman filters

A Kalman filter does more than smooth. It predicts where something should be, then corrects the prediction with each new measurement. For example, it can track a position that moves at a steady speed while only measuring the position:

{% capture java_code %}
import com.rmsftc.utils.filter.KalmanFilter;
import com.rmsftc.utils.math.Matrix;

// Track a position moving at constant velocity, measuring position only.
double dt = 0.02;
double[][] fData = new double[2][2];
fData[0][0] = 1; fData[0][1] = dt;
fData[1][0] = 0; fData[1][1] = 1;
double[][] hData = new double[1][2];
hData[0][0] = 1; hData[0][1] = 0;
Matrix f = new Matrix(fData);
Matrix h = new Matrix(hData);
Matrix q = Matrix.diagonal(0.001, 0.001);
Matrix r = Matrix.diagonal(0.05);
KalmanFilter filter = new KalmanFilter(f, h, q, r,
        new double[]{0, 0}, Matrix.identity(2));

// once per loop:
filter.predict();
filter.update(new double[]{measuredPosition});
double position = filter.getState()[0];
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.filter.KalmanFilter
import com.rmsftc.utils.math.Matrix

// Track a position moving at constant velocity, measuring position only.
val dt = 0.02
val fData = Array(2) { DoubleArray(2) }
fData[0][0] = 1.0; fData[0][1] = dt
fData[1][0] = 0.0; fData[1][1] = 1.0
val hData = Array(1) { DoubleArray(2) }
hData[0][0] = 1.0; hData[0][1] = 0.0
val f = Matrix(fData)
val h = Matrix(hData)
val q = Matrix.diagonal(0.001, 0.001)
val r = Matrix.diagonal(0.05)
val filter = KalmanFilter(f, h, q, r,
        doubleArrayOf(0.0, 0.0), Matrix.identity(2))

// once per loop:
filter.predict()
filter.update(doubleArrayOf(measuredPosition))
val position = filter.getState()[0]
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use `KalmanFilter` when your model is simple, like steady-speed motion. Use `ExtendedKalmanFilter` when the model is more complicated, like a sensor whose reading depends on the robot's heading. It needs more setup, so only reach for it when the simple one cannot describe your robot.

Most teams do not need a Kalman filter. Try a moving average first.

Next, learn how to [control a motor with PID]({{ '/docs/ftcutils/controllers/' | relative_url }}).
