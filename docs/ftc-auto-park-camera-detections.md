---
layout: page
library: ftc-auto-park
topic: camera-detections
permalink: /docs/ftc-auto-park/camera-detections/
title: Routing from camera detections
description: Calibrate target estimates before treating detections as field positions.
---

`IntakeBallPath` (`com.rmsftc.autopark.follow.IntakeBallPath`) plans an intake route from balls a camera sees right now, at unknown positions: detections in, ordered ball waypoints out. Use it for camera input; use [known-target routing]({{ '/docs/ftc-auto-park/target-routing/' | relative_url }}) when a different system already supplies field coordinates.

```java
IntakeBallPath.CameraMount mount = new IntakeBallPath.CameraMount(6.0, 35.0, 0.0, 0.0);
PathResult balls = IntakeBallPath.generateIntakePath(
        robotPose, detections, mount, 3, new IntakeBallPath.Tunables(),
        BiobuzzField.allObstacles(true));
Path ballPath = IntakeBallPedroPath.toPedroPath(
        PoseConversions.toPedro(balls.getPath()));
follower.follow(ballPath);
```

## Detections

`BallDetection` is deliberately camera-agnostic — it holds only the four numbers any Limelight-style detector reports, so the same type works for a Limelight, a Limelight-at-the-intake-base mount, or an ArduCam detector:

```java
public BallDetection(double confidencePercent, double targetAreaPercent,
                     double targetXDegrees, double targetYDegrees) // label defaults to null
public BallDetection(double confidencePercent, double targetAreaPercent,
                     double targetXDegrees, double targetYDegrees, String label)
```

Units: confidence and target area are percentages (0–100) as reported by the detector; `targetX`/`targetY` are degrees from the camera boresight (positive X = to the camera's right, positive Y = above the boresight — the Limelight convention). The optional label is the detector's class name (e.g. `"pollen"`); a colour pipeline reports no class, so it is null, and the planner accepts unlabeled detections unless the tunables name a label set.

## Camera mount and tunables

```java
public CameraMount(double lensHeightInches, double pitchDownDegrees,
                   double lensForwardInches, double lensLateralInches)
```

`pitchDownDegrees` is positive = tilted down (a camera pitched down 35° uses 35). The lens offset is the lens position relative to the robot centre in the robot frame: forward (ahead of the centre) and lateral (positive = left). The mount in the example above — 6 in up, pitched down 35°, centred — is the placeholder used in the tests, not a measurement.

`Tunables` is the calibration surface (19 fields, all used). The ones that matter first:

| Field | Default | Meaning |
| --- | --- | --- |
| `areaDistanceScale` | 3.1 | Area-fallback scale: distance ≈ scale / √area fraction. Derived from a 2.8 in ball and an assumed ~60×45° FOV — **must be calibrated** from measured (area, distance) pairs. |
| `minConfidence` | 0.35 | Minimum detector confidence. |
| `minTargetArea` | 0.005 | Minimum detector area (fraction of the frame). Was 0.15 in v1, which rejected every real ball. |
| `maxForwardDistanceInches` | 48.0 | Balls farther ahead than this are dropped. |
| `maxLateralOffsetInches` | 10.0 | Balls farther sideways than this are dropped. |
| `intakeOffsetInches` | 0.0 | Capture-point offset: centre-to-intake-mouth distance along the direction of travel. 0 = centre over ball. |
| `fieldMarginInches` | 9.0 | Waypoints are clamped this far inside the field (half the 17 in footprint is 8.5 in). 0 disables the clamp. |
| `ballRadiusInches` | 1.4 | Pollen ball radius (2.8 in diameter). |
| `acceptLabels` | null | Detector labels to accept; null accepts everything. Set it when the detector reports classes, so a bigger nectar ball (3.6 in) cannot out-score pollen and be projected with the wrong radius. |

## How estimation works

The estimator works directly in the field frame: the ball's robot-frame (forward, lateral) offset is rotated by the robot heading and added to the robot pose. The lateral sign is set from first principles and pinned by a test — Limelight tx is positive to the camera's right, and positive lateral in the robot frame is left, so `lateral = −forward × tan(tx)`. Distance comes from the pitch trig — `(lensHeight − ballRadius) / tan(pitchDown − ty)` — with the area scale as the fallback; a target at or above the boresight's horizontal (no floor intersection) is rejected outright instead of falling through to the area scale.

The sequencer is a forward-ordered dynamic program: it picks the best-scoring sequence of up to `numBalls` balls, falling back to the longest achievable length when the wanted length is unreachable. The returned waypoints start at the robot pose, then one waypoint per ball in sequence order (capture-point shifted per `intakeOffsetInches`, headings = approach direction of the leg arriving at that waypoint).

The `Obstacle[]` overload additionally drops balls estimated inside an obstacle (grown by 1.0 in) or across one from the robot — so a ball inside a hive base, or across the midline in autonomous, never makes the route. Pass the field's obstacles, e.g. `BiobuzzField.allObstacles(auto)`. The 9 in field clamp still guards the perimeter.

## Calibration TODOs

Do all of these before trusting this on the robot (carried from the upstream redesign notes):

1. Measure the real intake-base mount: lens height, pitch-down, and lens forward/lateral offset from the robot centre.
2. Calibrate the area scale from measured (area, distance) pairs for the real camera + detector; the 3.1 default is derived from an assumed ~60×45° FOV.
3. Measure centre-to-ramp-leading-edge and set `intakeOffsetInches` (currently 0.0 = centre over ball).
4. Run the sim test, then a real-robot run with the intake running, checking each ball is actually collected (not just driven over).

## Known limits

- The trig estimator is ill-conditioned at a low mount: a ±1° ty error swings a 24 in estimate by ±30% when the lens is only ~1.6 in above the ball centre. Calibrate the area estimator for close-in work and fuse rather than hard-switch.
- Detections are single-frame, with no persistence, freshness check, or replanning — a phantom detection plans a full route. Call it again on fresh detections when the scene changes.
- The route aims the intake mouth via `intakeOffsetInches`, but nothing here deploys the ramp, runs the roller, or confirms a collection — arrival is not intake.
- Sharp reversals (~180°) still degenerate in the adaptive Bézier builder (zero handle).
- `generateIntakePath` never returns null and never mutates the caller's detection list: null inputs and empty results return an empty `PathResult`. NaN detector fields are rejected up front.

See the upstream [planner notes](https://github.com/shlok-k720/FtcAutoPark/tree/main/core/src/main/java/com/rmsftc/autopark/follow) for the full v1-vs-redesign correction list and the remaining calibration work.
