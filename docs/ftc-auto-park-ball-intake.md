---
layout: page
library: ftc-auto-park
topic: ball-intake
permalink: /docs/ftc-auto-park/ball-intake/
title: Balls your camera sees
description: Estimate where balls are from camera reports, then plan one route through several of them.
---

Sometimes your camera can see balls, but you do not know where they are on the field. This part of the library estimates each ball's place from what the camera reports, picks a good set of balls, and plans one route through them, so the intake can collect several balls without stopping at each one.

Read this first: **the library only plans the route.** It does not run your intake, deploy a ramp, or check that a ball was picked up. Driving over a ball is not the same as collecting it. And **do not trust the route until you measure your robot** — the camera numbers below are examples, not measurements. The calibration steps are at the end of this page.

This page uses `robotWaypoint` for where your robot is now, as a waypoint (see [Core types]({{ '/docs/ftc-auto-park/core-types/' | relative_url }})). If your position is a Pedro pose, convert it with `PoseConversions.toWaypoint(pose)`, shown on [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

## Step 1: Turn each camera report into a `BallDetection`

A **detection** is one ball your camera thinks it sees. Most ball cameras (a Limelight, for example) report four numbers per ball. Put them in a `BallDetection`, exactly as reported:

{% capture java_code %}
import com.rmsftc.autopark.follow.BallDetection;

BallDetection ball = new BallDetection(
        92.0,  // confidencePercent: how sure the camera is, 0 to 100
        1.8,   // targetAreaPercent: how much of the picture the ball fills, 0 to 100
        -4.0,  // targetXDegrees: degrees left (-) or right (+) of straight ahead
        6.0);  // targetYDegrees: degrees below (-) or above (+) straight ahead
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.follow.BallDetection

val ball = BallDetection(
        92.0,  // confidencePercent: how sure the camera is, 0 to 100
        1.8,   // targetAreaPercent: how much of the picture the ball fills, 0 to 100
        -4.0,  // targetXDegrees: degrees left (-) or right (+) of straight ahead
        6.0)   // targetYDegrees: degrees below (-) or above (+) straight ahead
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The four fields keep the same names — `ball.confidencePercent`, `ball.targetAreaPercent`, `ball.targetXDegrees`, `ball.targetYDegrees` — and cannot be changed after you make the detection. Make a new one for each camera look.

If your detector also reports a class name (a **label**, like `"pollen"` or `"nectar"`), pass it as a fifth argument. Without it, the label is `null`, meaning "no label":

{% capture java_code %}
BallDetection labelled = new BallDetection(92.0, 1.8, -4.0, 6.0, "pollen");
String label = labelled.label; // "pollen"
{% endcapture %}
{% capture kotlin_code %}
val labelled = BallDetection(92.0, 1.8, -4.0, 6.0, "pollen")
val label = labelled.label // "pollen"
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Units trap: confidence and area here are **percents**, 0 to 100, as the camera reports them. Two settings in `Tunables` below (`minConfidence`, `minTargetArea`) are **fractions**, 0 to 1. The library converts for you. Do not convert before making a `BallDetection`.

Two detections with the same numbers and label count as equal (`equals` and `hashCode` compare all five fields), and `toString()` prints them for debugging. You rarely need either.

Collect one `BallDetection` per ball into a list, `detections`. A list with no balls in it is fine — you get an empty route back, not an error.

## Step 2: Describe your camera with `CameraMount`

The library needs to know where the camera lens sits and where it points, to turn "ball up and to the left in the picture" into "ball at this place on the field". That description is a `CameraMount`. **Measure these on your robot.** The numbers below are placeholders.

{% capture java_code %}
import com.rmsftc.autopark.follow.IntakeBallPath;

IntakeBallPath.CameraMount mount = new IntakeBallPath.CameraMount(
        6.0,   // lensHeightInches: lens height above the floor
        35.0,  // pitchDownDegrees: tilt down toward the floor, positive = down
        0.0,   // lensForwardInches: lens ahead of robot centre (+ = forward)
        0.0);  // lensLateralInches: lens sideways from centre (+ = robot's left)
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.follow.IntakeBallPath

val mount = IntakeBallPath.CameraMount(
        6.0,   // lensHeightInches: lens height above the floor
        35.0,  // pitchDownDegrees: tilt down toward the floor, positive = down
        0.0,   // lensForwardInches: lens ahead of robot centre (+ = forward)
        0.0)   // lensLateralInches: lens sideways from centre (+ = robot's left)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The four fields keep the same names (`mount.lensHeightInches`, and so on) and cannot be changed. If you move the camera, make a new `CameraMount`.

Signs matter here:

- `pitchDownDegrees` is **positive when the camera tilts down**. A camera tilted down 35 degrees uses `35.0`. Entering it the other way makes every ball disappear from the route.
- `lensForwardInches` and `lensLateralInches` are measured from the robot's centre. A camera at the front intake has a positive forward number. `0, 0` means the lens is over the centre.

## Step 3: Plan the route

The smallest example. `3` is the most balls to visit in one route:

{% capture java_code %}
import com.rmsftc.autopark.util.PathResult;
import com.rmsftc.autopark.util.Waypoint;
import java.util.List;

PathResult balls = IntakeBallPath.generateIntakePath(
        robotWaypoint, detections, mount, 3, new IntakeBallPath.Tunables());
List<Waypoint> route = balls.getPath();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.util.PathResult

val balls = IntakeBallPath.generateIntakePath(
        robotWaypoint, detections, mount, 3, IntakeBallPath.Tunables())
val route = balls.getPath()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`Tunables` is the settings object, explained in Step 5. A fresh one uses the default settings.

The route starts at your robot's place, then visits one waypoint per chosen ball, in order. Each ball waypoint's heading points along the direction the robot arrives from.

What the planner does with your detections, in order:

1. Throws out detections it cannot use: not confident enough, too small, too far away, too far sideways, above where the camera can see the floor, or with broken numbers (like `NaN`, "not a number").
2. Estimates each remaining ball's place on the field from the camera numbers and the mount.
3. Merges detections that land on nearly the same ball, so one ball seen twice is visited once.
4. Picks the best sequence of up to the number of balls you asked for. Balls are visited in forward order — the route does not double back — and the choice balances how sure the camera is, how big each ball looks, how far sideways it is, and how much turning and gap each extra ball adds. If fewer balls than you asked for can be chained, you get the longest chain that works, not just one ball.
5. Keeps every waypoint inside the field, so a noisy detection cannot send the robot into a wall.

If nothing is usable — no detections, all filtered out, or you asked for 0 balls — you get an **empty route**, never `null` and never an error. Always check `route.isEmpty()` before driving. Passing `null` for the robot place, detections, mount, or tunables also gives an empty route, plus a warning in the log (see [Logging]({{ '/docs/ftc-auto-park/logging/' | relative_url }})), because that is a bug in your code, not an empty field. Your `detections` list is never changed.

The route is planned from **one camera look**. If balls move, or after you drive part of it, plan again from a fresh look. A ball that was not really there (a false detection) still gets a route — the planner cannot tell.

## Step 4: Keep balls behind obstacles out (autonomous)

In autonomous, a ball inside a hive base, or across the middle line, must not be visited. Pass the field's obstacles as a sixth argument:

{% capture java_code %}
import com.rmsftc.autopark.sample.BiobuzzField;

PathResult autoBalls = IntakeBallPath.generateIntakePath(
        robotWaypoint, detections, mount, 3, new IntakeBallPath.Tunables(),
        BiobuzzField.allObstacles(true)); // true = autonomous, include the middle line
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.autopark.sample.BiobuzzField

val autoBalls = IntakeBallPath.generateIntakePath(
        robotWaypoint, detections, mount, 3, IntakeBallPath.Tunables(),
        BiobuzzField.allObstacles(true)) // true = autonomous, include the middle line
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A ball estimated inside an obstacle (grown by 1 inch, to allow for estimation error), or with an obstacle on the straight line from the robot to it, is dropped. That second check is a shortcut: a ball hidden behind a hive base from where you are now is skipped this look, and can appear in the next plan as the robot moves. In teleop, use `BiobuzzField.allObstacles(false)` so balls across the middle line still count. See [Field and robot size]({{ '/docs/ftc-auto-park/biobuzz-field/' | relative_url }}).

## Step 5: Tune the settings (`Tunables`)

Every number that changes how balls are filtered, estimated, and chosen lives in `IntakeBallPath.Tunables`. Make one, change the fields you need, and pass it in. Fields you do not touch keep their defaults.

{% capture java_code %}
import java.util.Collections;

IntakeBallPath.Tunables tunables = new IntakeBallPath.Tunables();
tunables.minConfidence = 0.5;                       // stricter: 50% sure or better
tunables.acceptLabels = Collections.singleton("pollen"); // pollen only
tunables.intakeOffsetInches = 8.0;                  // centre stops 8 in short of each ball
{% endcapture %}
{% capture kotlin_code %}
val tunables = IntakeBallPath.Tunables()
tunables.minConfidence = 0.5               // stricter: 50% sure or better
tunables.acceptLabels = setOf("pollen")    // pollen only
tunables.intakeOffsetInches = 8.0          // centre stops 8 in short of each ball
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Every field, with its default:

| Field | Default | What it means |
|---|---|---|
| `areaDistanceScale` | `3.1` | Backup distance estimate from ball size: distance ≈ scale ÷ √area-fraction. **Must be calibrated** on your camera (see below). |
| `minConfidence` | `0.35` | Detections below this confidence are ignored. A fraction: `0.35` means 35%. |
| `minTargetArea` | `0.005` | Detections smaller than this share of the picture are ignored. A fraction: `0.005` means 0.5%. |
| `minForwardDistanceInches` | `1.0` | Balls estimated closer than this, in front of the robot, are ignored. |
| `maxForwardDistanceInches` | `48.0` | Balls estimated farther than this, in front of the robot, are ignored. |
| `maxLateralOffsetInches` | `10.0` | Balls estimated farther than this to either side are ignored. |
| `mergeDistanceInches` | `2.5` | Detections landing this close together count as one ball. |
| `adaptiveHandleFraction` | `1/3` | Curve shape for the smooth Pedro path (Step 6): how long each curve handle is, as a share of the leg. |
| `curveThroughMaxTurnRadians` | 70° in radians | Smooth-curve choice: if the route turns more than this at any ball, the safer curve builder is used. |
| `curveThroughMaxSpacingRatio` | `1.8` | Smooth-curve choice: if the longest ball-to-ball gap is more than this many times the shortest, the safer builder is used. |
| `scoreConfidenceWeight` | `0.45` | How much camera confidence counts when choosing balls. Bigger = matters more. |
| `scoreAreaWeight` | `0.35` | How much ball size in the picture counts when choosing. |
| `scoreLateralWeight` | `0.20` | How much sideways offset counts **against** a ball when choosing. |
| `scoreTurnWeight` | `0.90` | How much extra turning counts against adding a ball. |
| `scoreGapWeight` | `0.01` | How much a long gap to the next ball counts against adding it, per inch. |
| `ballRadiusInches` | `1.4` | Ball radius. Pollen is 2.8 inches across. Change it only for a different ball. |
| `intakeOffsetInches` | `0.0` | Distance from robot centre to intake mouth. With it set, the centre stops that far short, so the mouth passes over the ball. `0` drives the centre over the ball. |
| `fieldMarginInches` | `9.0` | Keep waypoints at least this far inside the field walls. `0` turns the clamp off. |
| `acceptLabels` | `null` | Labels to accept, like `{"pollen"}`. `null` accepts everything, including unlabelled detections. With a set, unlabelled detections are rejected too. |

The five `score...Weight` fields only matter relative to each other. Leave them alone until the basic route works; then change one at a time and test.

Set `acceptLabels` if your detector reports classes. Otherwise a bigger nectar ball can out-score pollen and be estimated with the wrong ball radius.

## Step 6: Turn the route into a Pedro path

The route above is waypoints. To drive it with Pedro Pathing, convert it to poses, then build the smooth intake path. Smooth matters here: straight legs cut corners, so the robot swings wide of a ball sitting at a corner instead of passing over it.

{% capture java_code %}
import com.pedropathing.math.Pose;
import com.pedropathing.paths.Path;
import com.rmsftc.autopark.ftc.IntakeBallPedroPath;
import com.rmsftc.autopark.ftc.PoseConversions;
import java.util.List;

List<Pose> ballPoses = PoseConversions.toPedro(balls.getPath());
Path intakePath = IntakeBallPedroPath.toPedroPath(ballPoses);
follower.follow(intakePath);
{% endcapture %}
{% capture kotlin_code %}
import com.pedropathing.paths.Path
import com.rmsftc.autopark.ftc.IntakeBallPedroPath
import com.rmsftc.autopark.ftc.PoseConversions

val ballPoses = PoseConversions.toPedro(balls.getPath())
val intakePath: Path = IntakeBallPedroPath.toPedroPath(ballPoses)
follower.follow(intakePath)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`IntakeBallPedroPath.toPedroPath(poses)` picks between two smooth curve builders for you: one curve through every pose when the turns are gentle and the ball spacing is even, and a safer joined curve when a turn is sharp or the spacing is uneven, so the robot does not overshoot a ball after a sharp turn. Either way it is one Pedro path, so the robot brakes once, at the end, and faces its direction of travel throughout. The heading stored on each pose is not used for facing — travel direction wins.

The longer form, `IntakeBallPedroPath.toPedroPath(ballPoses, tunables)`, uses your `Tunables` for the curve choice and shape (`adaptiveHandleFraction`, `curveThroughMaxTurnRadians`, `curveThroughMaxSpacingRatio`). Use the same tunables object you planned with.

Both forms throw an error if the list has fewer than 2 poses — which is what an empty route gives you. Check `balls.getPath().isEmpty()` first, as in Step 3.

If you already use the `AutoPark` planner from the [quick start]({{ '/docs/ftc-auto-park/quick-start/' | relative_url }}), `park.intakePath(ballPoses)` and `park.intakePath(ballPoses, tunables)` do this same conversion. Note there is no version that takes detections directly: estimation (Steps 1–5) is always yours to call, then conversion is one call. See [Use with Pedro Pathing]({{ '/docs/ftc-auto-park/autopark-facade/' | relative_url }}).

## Before you trust it: calibration

Do these in order, on the real robot:

1. **Measure the camera mount.** Lens height above the floor, tilt down in degrees, and forward/sideways offset from the robot centre. Put the real numbers in `CameraMount`.
2. **Check distances with a tape measure.** Put a ball at known distances in front of the robot. Compare where the route says the ball is. If estimates are off, adjust `areaDistanceScale` until they match. The default `3.1` is worked out from an assumed camera view, not measured on your camera.
3. **Measure the intake mouth.** Set `intakeOffsetInches` to the distance from the robot centre to the front edge of the intake, so the mouth — not the centre — passes over each ball.
4. **Run it with the intake on.** Check each ball is actually collected, not just driven over.

Known limits, so they do not surprise you:

- Distance estimates get shaky when the camera is low and the ball is far: a small error in the reported up/down angle moves the estimate a lot. Trust close balls more than far ones.
- One look, one plan. There is no memory between looks and no re-planning while driving. Plan again from a fresh look if the field changes.
- Balls are visited in forward order only. A ball behind the robot, or far to the side, is ignored by design — this is for a camera looking ahead at the intake.

Next, see [Follow targets]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}) for routes through places you already know, or the [API reference]({{ '/docs/ftc-auto-park/api-reference/' | relative_url }}) for every method on this page in one list.
