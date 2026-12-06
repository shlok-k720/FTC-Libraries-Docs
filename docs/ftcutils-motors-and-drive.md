---
layout: page
library: ftcutils
topic: motors-and-drive
permalink: /docs/ftcutils/motors-and-drive/
title: Motors and mecanum drive
description: Distinguish setting a drive demand from applying it.
---

`SmartMotor` and `MecanumDrive` (`com.rmsftc.utils.ftc.hardware`) split *demanding* from *applying*: `setPower` / `drive` only store a target, and `update(dtSeconds)` pushes it to the hardware once per loop. Call `update` with elapsed seconds, not milliseconds.

## `SmartMotor`

```java
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.LimiterConfig;
import com.rmsftc.utils.ftc.hardware.SmartMotor;

SmartMotor motor = new SmartMotor(
        hardwareMap.get(DcMotorEx.class, "shooter"), new LimiterConfig());
// once per loop:
motor.setPower(targetPower);
motor.update(dtSeconds);
```

| Member | Behavior |
| --- | --- |
| `new SmartMotor(DcMotorEx motor, LimiterConfig config)` | Wraps a motor with a `Limiter` built from the config (`config.limiter()`). |
| `setPower(power)` | Sets the target power. Nothing reaches the motor yet. |
| `update(dtSeconds)` | Pushes the last `setPower` target through the limiter to the motor. Call once per loop with the loop's `dt` in seconds; the limiter ramps the power toward the target by at most `maxRate * dt` per call. |

A default `new LimiterConfig()` means unlimited rate with output clamped to `[-1, 1]` — see [Controllers and limiters]({{ '/docs/ftcutils/controllers/' | relative_url }}) for `maxRate`, `minOutput`, and `maxOutput`. The motor field and the limiter are package-visible, not private, but the intended interface is `setPower` / `update`.

## `MecanumDrive`

A four-motor mecanum drive built on `SmartMotor`.

```java
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive;

MecanumDrive drive = new MecanumDrive(frontLeft, frontRight, backLeft, backRight);
// once per loop:
drive.driveFieldCentric(forward, strafe, rotate, headingRadians);
drive.update(dtSeconds);
```

| Method | Behavior |
| --- | --- |
| `new MecanumDrive(frontLeft, frontRight, backLeft, backRight)` | Creates a drive from the four wheel motors, in that order. Null motors are rejected. |
| `drive(forward, strafe, rotate)` | Robot-centric drive: sets the wanted motion. Nothing reaches the motors until `update`. |
| `drive(DriveVector vector)` | Robot-centric drive from a `DriveVector` (its turn is the rotate). |
| `driveFieldCentric(forward, strafe, rotate, headingRadians)` | Field-centric drive: `forward` and `strafe` are in the field frame, `headingRadians` is the robot's heading in that frame (0 when the robot faces field forward, increasing counter-clockwise). `rotate` is unchanged — rotation is already frame-free. |
| `update(dtSeconds)` | Pushes the last `drive` targets through each motor's limiter. Call once per loop with the loop's `dt` in seconds. |
| `stop()` | Sets all wheel targets to zero. The motors themselves stop on the next `update` — their limiters ramp down from the current power rather than cutting instantly. |
| `getWheelPowers()` | The last computed wheel powers (after normalization, before each motor's limiter), in the order `{frontLeft, frontRight, backLeft, backRight}`. Returns a copy. |
| `setWheelPowers(fl, fr, bl, br)` | Sets the wheel targets directly, normalizing first (below). |

### Conventions and wheel mix

`forward` is positive forward, `strafe` is positive to the robot's right, `rotate` is positive counter-clockwise (turning left). Wheel powers are the standard mecanum mix:

```text
frontLeft  = forward + strafe + rotate
frontRight = forward - strafe - rotate
backLeft   = forward - strafe + rotate
backRight  = forward + strafe - rotate
```

If the largest absolute wheel power exceeds `1.0`, all four are scaled down by that maximum, so no wheel exceeds `1.0` and the direction of the command is preserved. That mix assumes each motor is configured so positive power drives its wheel forward — set the motor directions in hardware init accordingly (in the FTC config, or with `DcMotor.setDirection`).

### Field-centric rotation — fixed in `v0.1.3`

`driveFieldCentric` delegates the rotation to `DriveVector`, which rotates by `−heading` (matching Pedro's `ManualDrive.fieldCentric`). The previous inline math rotated by `+heading`, which drove field-centric backwards: at a heading of 90°, field-forward came out as robot-left. `v0.1.3` corrected this. If you migrate from an earlier version, recheck heading orientation — and verify wheel order, directions, and robot-centric movement before enabling field-centric inputs. Check the heading origin and sign separately: the heading passed to `driveFieldCentric` must be the robot's heading in the field frame, in radians, increasing counter-clockwise, with 0 facing field forward.
