---
layout: page
library: ftcutils
topic: test-utils
permalink: /docs/ftcutils/test-utils/
title: Test utils
description: Fake hardware for unit tests, so you can test robot code on your computer.
---

**First, the warning:** the `:test-utils` module is for tests only.
Add it with `testImplementation`, never `implementation` or `api`:

{% capture java_code %}
testImplementation 'com.github.shlok-k720.FTCUtils:test-utils:v0.2.0'
{% endcapture %}
{% capture kotlin_code %}
testImplementation("com.github.shlok-k720.FTCUtils:test-utils:v0.2.0")
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code java_label="Groovy" kotlin_label="Kotlin DSL" java_language="groovy" kotlin_language="kotlin" %}

`testImplementation` means the code is only there when tests run.
Your robot code cannot use it, and it does not ship to the robot.
That is what you want: fake hardware on your computer, real hardware
on the robot.

## What it gives you

A **fake** is a pretend version of a piece of hardware. Your code
talks to it exactly like the real thing, and afterwards the test can
ask what your code did — for example, how many times it wrote motor
power.

- `FakeHardwareMap` — a pretend hardware map you register fakes into.
- `FakeDcMotorEx` and its controller — pretend motors that record
  every write and call.
- Fakes for servos, the IMU (the heading sensor), and color,
  distance, analog, digital, and voltage sensors.
- `FakeClock` — a clock you move forward by hand, so timing tests do
  not depend on real time.
- `AndroidLogScope` — makes Android logging safe to call in tests.

## The smallest example

This test checks the `MotorEx` power cache: setting the same power
twice should only write to the motor once.

{% capture java_code %}
import com.rmsftc.utils.ftc.hardware.MotorEx;
import com.rmsftc.utils.test.FakeClock;
import com.rmsftc.utils.test.hardware.FakeDcMotorEx;
import com.rmsftc.utils.test.hardware.FakeHardwareMap;

FakeHardwareMap hardwareMap = new FakeHardwareMap(null, null);
FakeDcMotorEx fake = new FakeDcMotorEx();
hardwareMap.register("shooter", fake);

MotorEx shooter = new MotorEx(fake);
FakeClock clock = new FakeClock();

shooter.setPower(0.5);
shooter.update(0.02);
shooter.update(0.02); // cached: no second write

hardwareMap.advance(0.02);
clock.add(20_000_000L); // move the fake clock forward 20 ms

int writes = fake.getPowerWriteCount(); // expect 1
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.hardware.MotorEx
import com.rmsftc.utils.test.FakeClock
import com.rmsftc.utils.test.hardware.FakeDcMotorEx
import com.rmsftc.utils.test.hardware.FakeHardwareMap

val hardwareMap = FakeHardwareMap(null, null)
val fake = FakeDcMotorEx()
hardwareMap.register("shooter", fake)

val shooter = MotorEx(fake)
val clock = FakeClock()

shooter.setPower(0.5)
shooter.update(0.02)
shooter.update(0.02) // cached: no second write

hardwareMap.advance(0.02)
clock.add(20_000_000L) // move the fake clock forward 20 ms

val writes = fake.getPowerWriteCount() // expect 1
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

In a real test you would assert on `writes` with your test
framework (for example JUnit) instead of just reading it.

## Why fake the clock too

Code that reads the real clock behaves differently every run, which
makes tests flaky (sometimes passing, sometimes failing). With
`FakeClock`, time only moves when your test moves it, so the test
gives the same answer every time.

Next, if something is not working, check [Troubleshooting]({{ '/docs/ftcutils/troubleshooting/' | relative_url }}).
