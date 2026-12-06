---
layout: page
library: ftcutils
topic: geometry
permalink: /docs/ftcutils/geometry/
title: Pedro-compatible geometry
description: Work with mutable poses and vectors alongside Pedro Pathing.
---

FTCUtils `Pose` and `Vector` extend Pedro's corresponding types; its `Vector2D` wraps Pedro's and provides `toPedro()` and `fromPedro()` conversions. FTCUtils instances are mutable. Make a snapshot before handing a pose to code that needs the coordinates to stay fixed.

The `v0.1.3` code compiles against Pedro core `3.0.2` without bundling it. Supply compatible Pedro core using your project's Pedro dependency and repository setup; do not add a second, mismatched Pedro version just to satisfy an import. Pedro core is a `compileOnly` dependency of `core` (and of the `ftc` module) — the geometry types compile against it, but the consumer's robot app provides it at runtime.

## `Pose` — `com.rmsftc.utils.math.Pose`

Extends `com.pedropathing.math.Pose`, so it passes anywhere Pedro expects a pose. Unlike Pedro's immutable pose, it keeps its own mutable `x` / `y` / `heading` fields (the superclass fields are set once by the constructor) and can be changed in place.

| Operation | Behavior |
| --- | --- |
| `new Pose(x, y, heading)` / `new Pose(x, y)` | Constructor; heading defaults to `0`. Heading is normalized like the constructor does. |
| `Pose.zero()` / `Pose.fromPedro(pedroPose)` | Factories. |
| `x()` / `y()` / `heading()` | Accessors. |
| `setX(x)` / `setY(y)` / `setHeading(heading)` / `set(x, y, heading)` | Mutate in place. |
| `withX(x)` / `withY(y)` / `withHeading(heading)` | Return a new pose with one component changed; the original is untouched. |
| `headingDegrees()` / `withHeadingDegrees(degrees)` | Heading in degrees. |
| `Pose.interpolate(lower, upper, ratio)` | Linear interpolation of position with shortest-path heading interpolation. |
| `toVector2D()` / `toMatrix()` | The `(x, y)` as a Pedro `Vector2D`; the pose as a 3×1 matrix. |
| `exp(velocity, time)` / `exp(velocity)` | Advance the pose by a velocity (`vx`, `vy` in the robot frame, plus heading rate) for `time` seconds. |
| `exp(twist, time)` / `exp(twist)` | Advance by a `Twist` (SE(2) exponential map). |
| `compose(other)` / `plus(other)` / `minus(other)` | Pose composition / component-wise add / subtract. |
| `times(scalar)` / `div(scalar)` | Component-wise scaling. |
| `distance(other)` / `distanceSquared(other)` | Euclidean distance to another pose (position only). |
| `invert()` / `log()` | Inverse pose; the `Twist` that maps the origin to this pose. |
| `headingTo(other)` | Heading toward another pose. |

## `Vector` — `com.rmsftc.utils.math.Vector`

Extends `com.pedropathing.math.Vector` and overrides every vector-returning method, so operations return FTCUtils `Vector`s. Pedro's `elements` array is public, so in-place writes are visible to every holder of the same vector.

| Operation | Behavior |
| --- | --- |
| `new Vector(elements...)` | Constructor. |
| `set(i, value)` / `setAll(values...)` | Mutate in place (`setAll` requires matching sizes). |
| `Vector.fromPedro(vector)` / `Vector.e(i, dim)` / `Vector.zero(dim)` / `Vector.gramSchmidt(vectors...)` | Factories. |
| `normalized()` / `times(scalar)` / `div(scalar)` / `plus(other)` / `minus(other)` | Return new vectors. |
| `hadamard(other)` | Element-wise product. |
| `transform(Matrix m)` | Matrix product. |
| `abs()` / `projectOnto(other)` / `cross(other)` | Element-wise absolute value; projection; cross product. |

## `Vector2D` — `com.rmsftc.utils.math.Vector2D`

Pedro's `Vector2D` has a private constructor, so it cannot be extended — this class wraps one instead. It mirrors Pedro's API (`cartesian`, `polar`, `unit`, `zero`, `iHat`, `jHat`, `magnitude`, `plus`, `minus`, `times`, `div`, `normalized`) and adds `toPedro()` / `fromPedro()` conversions. Unlike Pedro's immutable type it is mutable: `setX(x)`, `setY(y)`, and `set(x, y)` replace the wrapped vector in place.

## `DriveVector` — `com.rmsftc.utils.DriveVector`

A mutable drive command — `(forward, strafe, turn)` — extending Pedro's `DrivePowers`, so it can be handed to Pedro drivetrains and to `MecanumDrive` alike. Conventions: forward is positive forward, strafe is positive to the robot's right, turn is positive counter-clockwise.

| Operation | Behavior |
| --- | --- |
| `new DriveVector(forward, strafe, turn)` / `new DriveVector(powers)` / `new DriveVector()` / `new DriveVector(turn)` | Constructors; the no-arg form is the zero command. |
| `new DriveVector(forward, strafe, turn, headingRadians)` | Field-centric command: `forward`/`strafe` are in the field frame and are rotated into the robot frame using the robot's field heading. |
| `forward()` / `strafe()` / `turn()` and setters `forward(v)` / `strafe(v)` / `turn(v)` | Read or mutate one component in place. |
| `fieldCentric(headingRadians)` | Rotates this command from field frame into robot frame (by −heading, matching Pedro's `ManualDrive.fieldCentric`). Mutates and returns `this`. |
| `fieldCentric(headingRadians, allianceColor)` | Same, but first offsets the heading by the alliance's field-centric offset (0° red, 180° blue), so driver inputs stay field-relative on either alliance. |
| `doubleUnaryOperator(op)` | Applies `op` to every component in place; returns `this`. |
| `scale(v)` | Multiplies every component by `v` in place. |
| `copy()` | A new, independent `DriveVector` with the same components. |

**Pitfall: `DriveVector.ZERO` is mutable.** It is a public static zero command, and like every `DriveVector` it can be edited in place — mutating it changes the shared zero for everyone. Copy it (`DriveVector.ZERO.copy()`) before editing.
