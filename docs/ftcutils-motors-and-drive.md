---
layout: page
library: ftcutils
topic: motors-and-drive
permalink: /docs/ftcutils/motors-and-drive/
title: Motors, servos, and drive
description: Run a motor or servo by power, speed, or position — or all four wheels together.
---


An **actuator** is anything that moves: a motor or a servo. In
version `v0.3.0`, `MotorEx` (one motor) and `ServoEx` (one servo)
both implement the same `Actuator` interface, so your mechanism code
can hold either one and call the same methods: `setPower(...)`,
`setVelocity(...)`, `setPosition(...)`, `update(dtSeconds)`,
`stop()`, and `stopNow()`. Which of those make sense depends on the
hardware — a standard servo has no power mode, for example — and
asking for one that does not make sense throws an error instead of
silently doing nothing (see [Servos](#servos-servoex) below).

`setPower` only remembers the target. Nothing reaches the hardware
until `update(dtSeconds)` runs, so call `update` once per loop.
`dtSeconds` is how long the last loop took, in seconds.

## Motors (MotorEx)

`MotorEx` wraps one motor. It does two jobs:

- A **limiter** stops the power changing too fast, so the robot does
  not jerk.
- A **power cache** remembers the last power it actually sent, and
  only writes to the motor again when the power really changes.
  Writing to hardware every loop costs time; skipping writes that
  change nothing makes your loop faster.

The smallest example:

{% capture java_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.LimiterConfig;
import com.rmsftc.utils.ftc.hardware.MotorEx;

MotorEx shooter = new MotorEx(
        hardwareMap.get(DcMotorEx.class, "shooter"),
        new LimiterConfig(c -> c.maxRate.set(3.0)));

// Every loop:
shooter.setPower(0.8);
shooter.update(dtSeconds); // writes only when the power changed
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx
import com.rmsftc.utils.control.LimiterConfig
import com.rmsftc.utils.ftc.hardware.toMotorEx

val shooter = hardwareMap.get(DcMotorEx::class.java, "shooter")
    .toMotorEx(LimiterConfig { it.maxRate.set(3.0) })

// Every loop:
shooter.setPower(0.8)
shooter.update(dtSeconds) // writes only when the power changed
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`update` returns whether it actually wrote to the motor.

## Target power vs applied power

Because of the limiter and the cache, two different numbers matter:

- `getPower()` — the target you asked for.
- `getAppliedPower()` — the last power actually written to the motor.

If they differ, the limiter is still ramping, or the change was too
small to bother writing.

## How the cache decides

- A change smaller than the epsilon (default `0.001`) is not written.
- Exactly zero always writes. Stopping is never skipped.
- A non-finite power (NaN or infinity — usually a bug in your math)
  never writes.

`flush()` forces a write of the current target right now, cache or
not. `reset()` forgets the cached state.

## Stopping

{% capture java_code %}
shooter.stop();    // ramp down through the limiter
shooter.stopNow(); // write zero immediately
{% endcapture %}
{% capture kotlin_code %}
shooter.stop()    // ramp down through the limiter
shooter.stopNow() // write zero immediately
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Use `stop()` for a gentle stop and `stopNow()` when the motor must
stop this instant — for example when the OpMode ends.

## Direction: which way is forward

`Direction` says which way counts as positive: `Direction.FORWARD`
or `Direction.REVERSE`. Use it instead of the old `setReversed(...)`
(that method is gone):

{% capture java_code %}
import com.rmsftc.utils.ftc.hardware.Direction;

shooter.setDirection(Direction.REVERSE);
Direction now = shooter.getDirection(); // REVERSE
double sign = now.sign();               // -1.0
Direction flipped = now.opposite();     // FORWARD
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.hardware.Direction

shooter.setDirection(Direction.REVERSE)
val now = shooter.getDirection() // REVERSE
val sign = now.sign()            // -1.0
val flipped = now.opposite()     // FORWARD
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The same type works on `MotorEx`, `ServoEx`, and each mecanum wheel
(`drive.setDirections(fl, fr, bl, br)`). If you have an FTC SDK
direction value, `Direction.fromMotor(...)` / `fromServo(...)`
convert it, and `toMotor()` / `toServo()` convert back.

## Motor speed control (velocity)

**Velocity** means speed — here, encoder ticks per second. To hold a
speed instead of a power, give the motor two separate things:

- A `MotorConfig`: facts about the motor itself — `ticksPerRev`
  (encoder ticks in one full turn) and `maxVelocity`. Facts do not
  change while running, so one `MotorConfig` can be **shared** by
  several motors of the same type.
- A `VelocityController`: the loop that works out power from the
  speed error. It holds the PID gains (`p`, `i`, `d`) plus
  feedforward gains (`kS`, `kV`, `kA` — a first guess at the power,
  before feedback corrects it). A controller remembers state, so
  each motor needs **its own**; handing one motor's controller to a
  second motor throws `IllegalStateException`. Use `copy()` to get
  the same gains with fresh state.

These two used to be one class, `VelocityConfig`. It is removed in
`v0.3.0` — split your old settings between the two new classes.
`getVelocityConfig()` / `setVelocityConfig(...)` are likewise
replaced by `getMotorConfig()` / `setMotorConfig(...)` (facts only;
the controller is untouched) and `getVelocityController()`.

{% capture java_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.MotorConfig;
import com.rmsftc.utils.control.VelocityController;
import com.rmsftc.utils.ftc.hardware.MotorEx;

MotorConfig config = new MotorConfig(c -> c.ticksPerRev.set(537.7));
MotorEx shooter = new MotorEx(
        hardwareMap.get(DcMotorEx.class, "shooter"),
        config,
        new VelocityController(c -> {
            c.p.set(0.001);
            c.kS.set(0.05);
            c.kV.set(1.0 / 2800.0);
        }));

// Every loop:
shooter.setVelocityRpm(150.0); // or setVelocity(ticksPerSecond)
shooter.update(dtSeconds);
double rpm = shooter.getVelocityRpm();
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx
import com.rmsftc.utils.control.LimiterConfig
import com.rmsftc.utils.control.MotorConfig
import com.rmsftc.utils.control.VelocityController
import com.rmsftc.utils.ftc.hardware.toMotorEx

val shooter = hardwareMap.get(DcMotorEx::class.java, "shooter").toMotorEx(
    LimiterConfig(),
    MotorConfig { it.ticksPerRev.set(537.7) },
    VelocityController {
        it.p.set(0.001)
        it.kS.set(0.05)
        it.kV.set(1.0 / 2800.0)
    })

// Every loop:
shooter.setVelocityRpm(150.0) // or setVelocity(ticksPerSecond)
shooter.update(dtSeconds)
val rpm = shooter.getVelocityRpm()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Both parts are optional in the constructor — `new MotorEx(motor)`,
`new MotorEx(motor, config)`, and `new MotorEx(motor, controller)`
all work. You can also tune the gains later through
`shooter.getVelocityController()`; each actuator owns its
controllers, and there are no setter methods to swap them.

Calling `setPower(...)` leaves velocity mode and goes back to plain
power. The velocity controller has **no gravity term (`kG`) and no
constant `f` term** — constant power is `kS` (it follows the
direction of the target). Gravity lives on the position controller,
next.

## Motor position control

Position mode drives the motor to an encoder position and holds it
there. The smallest example:

{% capture java_code %}
shooter.setPosition(1000.0); // encoder ticks
// Every loop:
shooter.update(dtSeconds);
boolean there = shooter.atTarget(20.0); // within 20 ticks?
{% endcapture %}
{% capture kotlin_code %}
shooter.setPosition(1000.0) // encoder ticks
// Every loop:
shooter.update(dtSeconds)
val there = shooter.atTarget(20.0) // within 20 ticks?
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Useful pieces:

- `setPositionRevolutions(2.0)` targets whole turns instead of
  ticks (needs `ticksPerRev`, above).
- `setPositionLimits(min, max)` clamps every target into a range.
  `getTargetPosition()` returns the clamped target, and `atTarget`
  measures against it, so an out-of-range request can still be
  reached.
- `getPosition()` returns the position as a `double` in ticks;
  `getCurrentPosition()` is the raw whole-number encoder count.
- `resetEncoder()` makes the current position zero.
- Gains live on `shooter.getPositionController()` (`p`, `i`, `d`,
  `kS`), the same ownership rule as velocity: one per motor,
  `copy()` for a second motor.

### Holding against gravity

An elevator or arm needs some power just to stay still. That is the
`kG` term on `PositionController` (only there — not on
`VelocityController`):

- `setGravityConstant(kG)` — the same extra power everywhere. Use
  this for an **elevator**, where gravity pulls the same at every
  height. (This is `GravityMode.CONSTANT`.)
- `setGravityArm(kG, angleScale, angleOffset)` — extra power is
  `kG * cos(angle)`, strongest when the arm is horizontal and zero
  when it points straight up. Use this for a rotating **arm**.
  (`GravityMode.COSINE`.) There is also a form that takes a supplier
  of the arm angle in radians: `setGravityArm(kG, () -> angleRadians)`.
- `clearGravity()` turns it off (`GravityMode.NONE`, the default).

{% capture java_code %}
// Elevator: constant hold power.
lift.getPositionController().setGravityConstant(0.08);

// Arm: hold power follows cos(angle).
arm.getPositionController().setGravityArm(0.12, angleScale, angleOffset);
{% endcapture %}
{% capture kotlin_code %}
// Elevator: constant hold power.
lift.getPositionController().setGravityConstant(0.08)

// Arm: hold power follows cos(angle).
arm.getPositionController().setGravityArm(0.12, angleScale, angleOffset)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

There is no `f` term and no `pidf()` on `PositionController` or
`VelocityController` (both were removed; use `pid()`). A constant
push is `kS`, or gravity `kG` on the position controller. (The
plain `Controller.pidf(...)` and `PidConfig.f` on the
[Controllers page]({{ '/docs/ftcutils/controllers/' | relative_url }})
still exist — they are a different, simpler tool.)

## Servos (ServoEx)

A **standard servo** turns to a position and stops. A **continuous
servo** (CRServo) spins like a slow motor: you give it power.
`ServoEx` wraps either kind, with the same limiter and write cache
as `MotorEx`. In Kotlin, `toServoEx()` wraps one in place.

Standard servo, smallest example — position is a fraction from 0 to
1, or degrees after you say what angle range that fraction covers:

{% capture java_code %}
import com.qualcomm.robotcore.hardware.Servo;
import com.rmsftc.utils.ftc.hardware.ServoEx;

ServoEx claw = new ServoEx(hardwareMap.get(Servo.class, "claw"));
claw.setAngleRange(0, 270);   // fraction 0..1 covers 0..270 degrees
claw.setPositionDegrees(90);  // or claw.setPosition(0.5)
// Every loop:
claw.update(dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.Servo
import com.rmsftc.utils.ftc.hardware.toServoEx

val claw = hardwareMap.get(Servo::class.java, "claw").toServoEx()
claw.setAngleRange(0.0, 270.0) // fraction 0..1 covers 0..270 degrees
claw.setPositionDegrees(90.0)  // or claw.setPosition(0.5)
// Every loop:
claw.update(dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`setRange(min, max)` limits the fraction itself (both numbers must
be within 0..1). `getPositionDegrees()` reads the commanded angle
back.

Continuous servo, smallest example — power from -1 to 1:

{% capture java_code %}
import com.qualcomm.robotcore.hardware.CRServo;
import com.rmsftc.utils.ftc.hardware.ServoEx;

ServoEx intake = new ServoEx(hardwareMap.get(CRServo.class, "intake"));
intake.setPower(0.7);
// Every loop:
intake.update(dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.CRServo
import com.rmsftc.utils.ftc.hardware.toServoEx

val intake = hardwareMap.get(CRServo::class.java, "intake").toServoEx()
intake.setPower(0.7)
// Every loop:
intake.update(dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

### Servo modes

`ServoMode` names what the servo is doing. You usually do not set it
directly — calling `setPosition`, `setPower`, or `setVelocity`
switches mode for you — but `getMode()` / `setMode(...)` and custom
modes (`registerMode(name, mode)`) exist if you need them:

| Mode | Which servo | What it does |
| --- | --- | --- |
| `ServoMode.STANDARD` | standard | Go to the commanded fraction (0..1). |
| `ServoMode.CONTINUOUS` | continuous | Run at the commanded power. |
| `ServoMode.POSITION` | either, with a position sensor | Closed-loop: drive to a measured position and hold it. |
| `ServoMode.VELOCITY` | continuous, with a position sensor | Closed-loop: hold a measured speed. |

A **position sensor** is anything that reports where the mechanism
is — usually an encoder. Give one to a continuous servo and it gains
closed-loop position and velocity, like a motor:

{% capture java_code %}
intake.setPositionSensor(() -> encoder.getCurrentPosition());
intake.getPositionController().p.set(0.01);
intake.setPosition(500.0); // encoder ticks; enters POSITION mode
// Every loop:
intake.update(dtSeconds);
boolean there = intake.atTarget(10.0);
{% endcapture %}
{% capture kotlin_code %}
intake.setPositionSensor { encoder.currentPosition.toDouble() }
intake.getPositionController().p.set(0.01)
intake.setPosition(500.0) // encoder ticks; enters POSITION mode
// Every loop:
intake.update(dtSeconds)
val there = intake.atTarget(10.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

On a standard servo, `setPosition(...)` is the plain fraction
(STANDARD mode). For closed-loop position on a standard servo, use
`setPositionClosedLoop(...)` with a sensor; the hardware write is
always clamped to 0..1.

What throws, instead of silently doing nothing:

- `setPower(...)` or `setVelocity(...)` on a **standard** servo —
  it has no power or velocity mode. Use `setPosition`.
- `setPositionDegrees(...)` / `getPositionDegrees()` on a
  **continuous** servo — it has no angle range.
- `setPosition(...)` on a continuous servo with **no sensor** —
  there is nothing to measure position with.

### Stopping a servo

`stop()` and `stopNow()` mean the same as on `MotorEx`, with one
servo twist: a standard servo **holds where it is**. It never snaps
to zero.

- Continuous: `stop()` ramps power to zero through the limiter;
  `stopNow()` writes zero power immediately.
- Standard: `stop()` leaves POSITION mode and holds the current
  fraction (following updates ramp to it); `stopNow()` re-writes
  the current fraction immediately. Both zero the power/velocity
  targets and reset the controllers.

## Typed units: numbers that know what they are

A plain `double` does not say whether it is ticks, degrees, or
revolutions — mixing them up is a classic bug. A **typed value**
carries its unit with it: a `NumericalValue` (the number plus its
unit), where the unit is a `NumericalUnit`. For actuators there are
two ready-made unit types:

- `PositionUnit` — `REVOLUTION`, `RADIAN`, `DEGREE`, `RAW`, plus
  `PositionUnit.ticks(ticksPerRev)` and
  `PositionUnit.servoFraction(travelRevolutions)`.
- `VelocityUnit` — `RPM`, `REVOLUTIONS_PER_SECOND`,
  `RADIANS_PER_SECOND`, `DEGREES_PER_SECOND`, `RAW_PER_SECOND`,
  `POWER`, plus `VelocityUnit.ticksPerSecond(ticksPerRev)`.

Make a value with `.of(...)`, convert with `.convertTo(...)`, and
hand it to any actuator — it converts into that actuator's own
units (`getPositionUnit()` / `getVelocityUnit()`) for you:

{% capture java_code %}
import com.rmsftc.utils.math.units.basic.PositionUnit;
import com.rmsftc.utils.math.units.basic.VelocityUnit;

shooter.setPosition(PositionUnit.REVOLUTION.of(2.0)); // two full turns
shooter.setVelocity(VelocityUnit.RPM.of(150.0));
boolean there = shooter.atTarget(PositionUnit.DEGREE.of(5.0));
double ticks = shooter.getPositionValue()
        .convertTo(PositionUnit.ticks(537.7)).getValue();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.units.basic.PositionUnit
import com.rmsftc.utils.math.units.basic.VelocityUnit

shooter.setPosition(PositionUnit.REVOLUTION.of(2.0)) // two full turns
shooter.setVelocity(VelocityUnit.RPM.of(150.0))
val there = shooter.atTarget(PositionUnit.DEGREE.of(5.0))
val ticks = shooter.getPositionValue()
    .convertTo(PositionUnit.ticks(537.7)).getValue()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Typed limits work too:
`setPositionLimits(PositionUnit.DEGREE.of(-90), PositionUnit.DEGREE.of(90))`.
For a servo sensor, declare its units when you attach it:
`setPositionSensor(sensor, PositionUnit.ticks(537.7))`.

Conversions that do not make sense **throw** instead of guessing:

- RPM into a continuous servo with no sensor (it only understands
  power — `VelocityUnit.POWER` is the one velocity it accepts).
- Degrees or revolutions into a motor whose `ticksPerRev` is
  unknown (set it in `MotorConfig`).
- Velocity or power into a standard servo.

### Compound units: dividing and multiplying units

Units can be combined. Dividing an angle by a time gives a speed;
multiplying a speed by a time gives an angle. The result is a
`CompoundUnit`. `AngleUnit` also gained `REVOLUTION` (one full turn
= 360 degrees = 2π radians) in this version:

{% capture java_code %}
import com.rmsftc.utils.math.units.CompoundUnit;
import com.rmsftc.utils.math.units.NumericalValue;
import com.rmsftc.utils.math.units.basic.AngleUnit;
import com.rmsftc.utils.math.units.basic.TimeUnit;

// 180 degrees in 2 seconds = 15 revolutions per minute.
NumericalValue<CompoundUnit> speed =
        AngleUnit.DEGREE.of(180.0).dividedBy(TimeUnit.SECOND.of(2.0));
double revPerMinute = speed
        .convertTo(AngleUnit.REVOLUTION.divide(TimeUnit.MINUTE))
        .getValue(); // 15.0

// 90 degrees/second for 2 seconds = 180 degrees.
NumericalValue<CompoundUnit> angle =
        AngleUnit.DEGREE.divide(TimeUnit.SECOND).of(90.0)
                .times(TimeUnit.SECOND.of(2.0));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.math.units.basic.AngleUnit
import com.rmsftc.utils.math.units.basic.TimeUnit
import com.rmsftc.utils.math.units.basic.div
import com.rmsftc.utils.math.units.basic.times

// 180 degrees in 2 seconds = 15 revolutions per minute.
val speed = AngleUnit.DEGREE.of(180.0).dividedBy(TimeUnit.SECOND.of(2.0))
val revPerMinute = speed
    .convertTo(AngleUnit.REVOLUTION / TimeUnit.MINUTE).value // 15.0

// 90 degrees/second for 2 seconds = 180 degrees.
val angle = (AngleUnit.DEGREE / TimeUnit.SECOND).of(90.0) *
    TimeUnit.SECOND.of(2.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

In Java the unit methods are `divide(...)` / `multiply(...)` on the
unit and `dividedBy(...)` / `times(...)` on the value; Kotlin also
has `/` and `*` operators for both.

Two typed shortcuts keep you in the actuator unit types instead of
compound units: `PositionUnit.per(TimeUnit)` gives a `VelocityUnit`
(for example `PositionUnit.REVOLUTION.per(TimeUnit.MINUTE)` is
revolutions per minute), and `VelocityUnit.times(TimeUnit)` gives a
`PositionUnit` (for example `VelocityUnit.RPM.times(TimeUnit.MINUTE)`
is revolutions).


## Mecanum drive

`MecanumDrive` runs all four wheels together. Give it the four
motors in order: front-left, front-right, back-left, back-right.
You can pass raw motors plus one shared config — each wheel still
gets its own limiter and cache:

{% capture java_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx;
import com.rmsftc.utils.control.LimiterConfig;
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive;

MecanumDrive drive = new MecanumDrive(
        hardwareMap.get(DcMotorEx.class, "frontLeft"),
        hardwareMap.get(DcMotorEx.class, "frontRight"),
        hardwareMap.get(DcMotorEx.class, "backLeft"),
        hardwareMap.get(DcMotorEx.class, "backRight"),
        new LimiterConfig(c -> c.maxRate.set(4.0)));

// Every loop: forward, strafe, turn.
drive.drive(0.5, 0.0, 0.0);
drive.update(dtSeconds);

// When the OpMode ends:
drive.stopNow();
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.hardware.DcMotorEx
import com.rmsftc.utils.control.LimiterConfig
import com.rmsftc.utils.ftc.hardware.drivetrain.MecanumDrive

val drive = MecanumDrive(
    hardwareMap.get(DcMotorEx::class.java, "frontLeft"),
    hardwareMap.get(DcMotorEx::class.java, "frontRight"),
    hardwareMap.get(DcMotorEx::class.java, "backLeft"),
    hardwareMap.get(DcMotorEx::class.java, "backRight"),
    LimiterConfig { it.maxRate.set(4.0) })

// Every loop: forward, strafe, turn.
drive.drive(0.5, 0.0, 0.0)
drive.update(dtSeconds)

// When the OpMode ends:
drive.stopNow()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

One rule to remember: **one limiter and cache per motor**. Sharing a
`LimiterConfig` (the settings) is fine. Sharing one `MotorEx`
between two physical motors is not — each motor needs its own.

`MecanumDrive` holds four `Actuator` wheels, so you can also build
it from `MotorEx` wheels you already made
(`new MecanumDrive(fl, fr, bl, br)`), and reach each wheel with
`getFrontLeft()` / `getFrontRight()` / `getBackLeft()` /
`getBackRight()` / `getWheels()`. More it can do:

- **Deadband and input shaping:** `setDeadband(0.05)` ignores tiny
  stick inputs; `setInputShaping(x -> x * x * Math.signum(x))`
  reshapes the input (for example, finer control near center).
- **Velocity mode:** `setVelocityMode(true, maxTicksPerSecond)`
  drives the wheels by speed instead of power.
- **Field-centric driving:** the robot drives relative to the field
  instead of itself. Pass the heading each loop with
  `driveFieldCentric(forward, strafe, rotate, headingRadians)`, or
  set it once with `setHeadingSupplier(() -> headingRadians)` and
  call the three-number form.
- **All wheels at once:** `setDirections(...)`,
  `setZeroPowerBehavior(...)`, and `resetEncoders()` fan out to all
  four wheels. `getCurrentAmps()` / `getWheelCurrentAmps()` report
  current draw.
- **Encoder odometry:** after
  `setOdometryGeometry(ticksPerRev, wheelDiameterInches, trackWidthInches, wheelBaseInches)`,
  `getOdometryPose()` estimates where the robot is from wheel
  encoders (`resetOdometry(x, y, heading)` sets the starting pose).

{% capture java_code %}
drive.setDeadband(0.05);
drive.setHeadingSupplier(() -> imuHeadingRadians);
// Every loop:
drive.driveFieldCentric(forward, strafe, rotate);
drive.update(dtSeconds);
{% endcapture %}
{% capture kotlin_code %}
drive.setDeadband(0.05)
drive.setHeadingSupplier { imuHeadingRadians }
// Every loop:
drive.driveFieldCentric(forward, strafe, rotate)
drive.update(dtSeconds)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Swerve drive

A **swerve** drivetrain has four modules, and each module can both
drive (spin its wheel) and steer (turn to face a direction). One
module is a `SwerveModule` (a drive actuator plus a steer actuator);
four modules make a `SwerveDrive`:

{% capture java_code %}
import com.rmsftc.utils.ftc.hardware.drivetrain.SwerveDrive;
import com.rmsftc.utils.ftc.hardware.drivetrain.SwerveModule;

SwerveDrive drive = new SwerveDrive(
        new SwerveModule(flDrive, flSteer),
        new SwerveModule(frDrive, frSteer),
        new SwerveModule(blDrive, blSteer),
        new SwerveModule(brDrive, brSteer));

// Every loop: forward, strafe, turn — same call as mecanum.
drive.drive(0.5, 0.0, 0.0);
drive.update(dtSeconds);

// When the OpMode ends:
drive.stopNow();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.hardware.drivetrain.SwerveDrive
import com.rmsftc.utils.ftc.hardware.drivetrain.SwerveModule

val drive = SwerveDrive(
    SwerveModule(flDrive, flSteer),
    SwerveModule(frDrive, frSteer),
    SwerveModule(blDrive, blSteer),
    SwerveModule(brDrive, brSteer))

// Every loop: forward, strafe, turn — same call as mecanum.
drive.drive(0.5, 0.0, 0.0)
drive.update(dtSeconds)

// When the OpMode ends:
drive.stopNow()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The steer actuator's position is the module angle. If one radian of
steering is not one unit of steer position, say so with
`module.setSteerUnitsPerRadian(units)`, and
`module.setAngleOffsetRadians(offset)` if a module's zero does not
point forward. The four-module constructor above assumes a square
14-by-14-inch robot; pass `trackWidthInches` and `wheelBaseInches`
as two extra numbers if yours differs.

`SwerveDrive` shares the mecanum extras: `setDeadband(...)`,
`setInputShaping(...)`, `setVelocityMode(true, maxTicksPerSecond)`,
and field-centric driving (`driveFieldCentric(...)` with a heading
or a `setHeadingSupplier(...)`). Two swerve-only pieces:

- **Optimization** (on by default, `setOptimize(false)` to disable):
  if a module would have to turn more than a quarter turn, it turns
  the short way and spins its wheel backwards instead.
- **`lock()`** points the modules into an X so the robot resists
  being pushed.

`getModuleAngles()` and `getModuleSpeeds()` report each module's
current angle and speed, for telemetry or debugging.


## Coming from SmartMotor

`MotorEx` is `SmartMotor` renamed and rebuilt. For most code the
migration is just the name: `SmartMotor` still exists as a deprecated
(old, will be removed) subclass for one release, so old code keeps
compiling while you rename. The new parts are the power cache,
`getAppliedPower()`, `flush()`, and `stopNow()`.

## If the motors do nothing

Almost always, `update(dtSeconds)` is missing, or `dtSeconds` is in
milliseconds instead of seconds. `setPower`, `setVelocity`,
`setPosition`, and `drive` only remember the target — `update` is
what sends it. If you get an error instead, check the mode rules
above: a standard servo has no power/velocity mode, and typed
values throw when the conversion does not make sense.

Next, learn about [daemons and timing]({{ '/docs/ftcutils/daemons/' | relative_url }}): small pieces of code that run in the background, and measuring time.
