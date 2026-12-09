---
layout: page
library: ftcutils
topic: quick-start
permalink: /docs/ftcutils/quick-start/
title: Quick start
description: Run one small example to check FTCUtils works.
---

This page runs one small calculation. It checks that FTCUtils is installed correctly, before you connect it to any motors or sensors.

## Step 1: Add this code

Put this in any code file in your project:

{% capture java_code %}
import com.rmsftc.utils.math.MathUtils;

double error = MathUtils.angleErrorDegrees(5.0, 355.0);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.MathUtils

val error = MathUtils.angleErrorDegrees(5.0, 355.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This asks: "My robot is facing 355 degrees. I want it to face 5 degrees. How far does it need to turn?"

## Step 2: Check the answer

The answer should be `10.0`. The robot only needs to turn 10 degrees.

If you subtracted the numbers yourself, you would get `5.0 - 355.0 = -350.0`. That is the long way around the circle. `angleErrorDegrees` always gives you the short way.

## If it does not work

If Android Studio underlines `MathUtils` in red, the library is not installed yet. Go back to [Installation]({{ '/docs/ftcutils/installation/' | relative_url }}) and check both steps, then sync again.

That's it. FTCUtils works in your project.

Next, look at the other [math helpers]({{ '/docs/ftcutils/math/' | relative_url }}), or open the page for the helper you came for.
