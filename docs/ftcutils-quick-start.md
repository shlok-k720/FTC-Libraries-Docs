---
layout: page
library: ftcutils
topic: quick-start
permalink: /docs/ftcutils/quick-start/
title: Quick start
description: Verify your dependency with a calculation before adding hardware.
---

Run a pure calculation first. This example can go in a JVM test or in TeamCode code using `core` or `ftc`.

```java
import com.rmsftc.utils.math.MathUtils;

class HeadingCheck {
    static double error() {
        return MathUtils.angleErrorDegrees(5.0, 355.0);
    }
}
```

The result should be `10.0`, not `-350.0`. A failure to resolve the import is a dependency setup problem, not a robot configuration problem. Once it builds, try a [filter]({{ '/docs/ftcutils/filters/' | relative_url }}) on recorded samples before using it in an OpMode.

## Pure-JVM example: a PID controller and a filter

```java
import com.rmsftc.utils.control.Controller;
import com.rmsftc.utils.filter.Filter;
import com.rmsftc.utils.filter.FilterState;

// P/I/D gains in one call; evaluate(setpoint, input) returns the output.
Controller shooterPid = Controller.pid(0.1, 0.0, 0.01);
double power = shooterPid.evaluate(targetVelocity, measuredVelocity);

// A low-pass filter wrapped in state, so each call needs only the new input.
FilterState smoothed = new FilterState(Filter.lowPassFilter(0.2));
double filteredReading = smoothed.update(rawReading);
```

`Controller.pid(p, i, d)` builds the controller from the sum of its P, I, and D parts. Note the argument order: the setpoint comes first and the *measured input* second — the library computes `error = setpoint - input` itself. Do not pass a precomputed error.

## Tunable gains with `PidConfig`

```java
import com.rmsftc.utils.control.PidConfig;

PidConfig pid = new PidConfig(c -> {
    c.p.set(0.1);
    c.d.set(0.01);
});
Controller controller = pid.controller();
```

`PidConfig.controller()` builds a PIDF controller from the config's live `Var` gains, so changing `p`, `i`, `d`, or `f` later changes the controller's behavior without rebuilding it. Defaults are all `0.0`. See [Controllers and limiters]({{ '/docs/ftcutils/controllers/' | relative_url }}) and [Configuration and variables]({{ '/docs/ftcutils/configuration/' | relative_url }}).

## Shared state with `Blackboard`

```java
import com.rmsftc.utils.Enums;
import com.rmsftc.utils.blackboard.Blackboard;

Blackboard board = new Blackboard();
board.set("alliance", Enums.AllianceColor.RED);
Enums.AllianceColor alliance = board.get("alliance", Enums.AllianceColor.class);
```

`Blackboard` is a typed key-value store with change callbacks; enum keys are converted to a stable `declaringClass#NAME` string. See [Blackboard]({{ '/docs/ftcutils/blackboard/' | relative_url }}).

## FTC example: rate-limited mecanum drive

```java
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.LimiterConfig;
import com.rmsftc.utils.ftc.daemons.ClockManager;
import com.rmsftc.utils.ftc.hardware.SmartMotor;
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive;

SmartMotor frontLeft = new SmartMotor(
        hardwareMap.get(DcMotorEx.class, "frontLeft"), new LimiterConfig());
SmartMotor frontRight = new SmartMotor(
        hardwareMap.get(DcMotorEx.class, "frontRight"), new LimiterConfig());
SmartMotor backLeft = new SmartMotor(
        hardwareMap.get(DcMotorEx.class, "backLeft"), new LimiterConfig());
SmartMotor backRight = new SmartMotor(
        hardwareMap.get(DcMotorEx.class, "backRight"), new LimiterConfig());
MecanumDrive drive = new MecanumDrive(frontLeft, frontRight, backLeft, backRight);

// Once per loop: set the wanted motion, then push it through each motor's limiter.
drive.driveFieldCentric(forward, strafe, rotate, headingRadians);
drive.update(ClockManager.getDtSeconds());
```

`new LimiterConfig()` uses the defaults — unlimited rate, output clamped to [-1, 1]. `ClockManager.getDtSeconds()` reads the time between the last two runs of `ClockManager`'s `@FTCDaemon` method, which is registered through `DaemonManager`'s Sinister scan. See the gap note on the [Daemons]({{ '/docs/ftcutils/daemons/' | relative_url }}) page: the upstream README does not show how a consumer wires that scan into its own OpMode or runs the registered daemons each loop, so confirm `getDtSeconds()` returns a nonzero `dt` in your OpMode before relying on it — until the daemon runs, it reports `0`.
