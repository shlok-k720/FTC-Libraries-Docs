---
layout: page
library: ftcutils
topic: pose-estimator
permalink: /docs/ftcutils/pose-estimator/
title: Pose estimator
description: Fuse odometry with camera fixes so your robot pose stops drifting.
---

Your **pose** is where the robot is on the field: x, y, and heading. **Odometry** (Pinpoint, dead wheels) reports it every loop, but small errors add up and the pose slowly **drifts** away from the truth. A camera fix from an AprilTag or Limelight knows the true pose, but only when a tag is visible. The pose estimator **fuses** the two: odometry for smooth motion, camera fixes to pull the drift back.

## Words first

- A **vision fix** is one camera pose, with the time the picture was taken (the capture time — not when your code got around to processing it).
- **Standard deviation** (std dev) says how much you trust a number. Small means "trust it a lot"; large means "it is noisy, move only a little toward it."
- The **gate** rejects fixes that disagree with the estimate by far more than the std devs allow — those are usually a misread tag, not a teleporting robot.
- The **correction clamp** caps how far one fix may move the estimate, so even an accepted fix cannot make the pose jump.

## Step 1: Make the estimator

All poses share one field frame: Pedro inches from the field corner, heading in radians counter-clockwise from +x. If your tag pose is measured from the field center, convert it before feeding it in — mixing frames is the most common way to make this worse instead of better.

{% capture java_code %}
import com.rmsftc.utils.estimation.KalmanPoseEstimator;
import com.rmsftc.utils.estimation.PoseEstimatorConfig;
import com.rmsftc.utils.estimation.PoseStdDevs;
import com.rmsftc.utils.math.Pose;

KalmanPoseEstimator estimator = new KalmanPoseEstimator(
        PoseEstimatorConfig.builder()
                .visionStdDevs(PoseStdDevs.inchesAndDegrees(0.75, 2.0))
                .gateThreshold(3.0)
                .maxCorrectionInches(4.0)
                .build(),
        new Pose(72, 72, 0)); // starting pose
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.estimation.PoseStdDevs
import com.rmsftc.utils.estimation.estimatedPose
import com.rmsftc.utils.estimation.kalmanPoseEstimator
import com.rmsftc.utils.math.Pose

val estimator = kalmanPoseEstimator(Pose(72.0, 72.0, 0.0)) {
    visionStdDevs(PoseStdDevs.inchesAndDegrees(0.75, 2.0))
    gateThreshold(3.0)
    maxCorrectionInches(4.0)
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Feed odometry every loop, fixes when you have them

{% capture java_code %}
// every loop:
estimator.updateOdometry(pinpointPose);
Pose pose = estimator.getEstimatedPose(); // drive with this

// whenever a tag fix arrives, with its capture time:
VisionResult result = estimator.addVisionMeasurement(
        VisionMeasurement.builder(tagPose, captureTimeNanos)
                .stdDevs(PoseStdDevs.inchesAndDegrees(0.75, 2.0))
                .source(VisionSource.APRIL_TAG)
                .build());
if (!result.isAccepted()) {
    telemetry.addData("vision fix ignored", result);
}
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.estimation.VisionMeasurement
import com.rmsftc.utils.estimation.VisionSource
import com.rmsftc.utils.estimation.plusAssign

// every loop:
estimator.updateOdometry(pinpointPose)
val pose = estimator.estimatedPose // drive with this

// whenever a tag fix arrives, with its capture time:
estimator += VisionMeasurement.builder(tagPose, captureTimeNanos)
    .stdDevs(PoseStdDevs.inchesAndDegrees(0.75, 2.0))
    .source(VisionSource.APRIL_TAG)
    .build()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A delayed fix is applied at its capture time, then odometry is replayed forward to now — so use the real capture timestamp, on the same clock as everything else. Farther tags are noisier: give those fixes bigger std devs (for example `0.5 + tagDistanceInches * 0.02` inches) so they move the pose less. An axis you did not measure can be `NaN`, and it is ignored.

## Step 3: Or wrap your Pedro localizer

If you drive with Pedro Pathing, `FusedLocalizer` wraps your existing localizer so the follower drives on the fused pose with no other changes. You still hand it vision fixes the same way.

{% capture java_code %}
import com.rmsftc.utils.ftc.localization.FusedLocalizer;

FusedLocalizer localizer = new FusedLocalizer(pinpointLocalizer);
// give localizer to your follower as usual, then:
localizer.addVisionMeasurement(tagPose, captureTimeNanos);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.estimation.PoseStdDevs
import com.rmsftc.utils.ftc.localization.fused

val localizer = pinpointLocalizer.fused {
    visionStdDevs(PoseStdDevs.inchesAndDegrees(0.75, 2.0))
}
// give localizer to your follower as usual, then:
localizer.addVisionMeasurement(tagPose, captureTimeNanos)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## When things go wrong

- **Vision misbehaves mid-match:** `estimator.setEnabled(false)` (or `localizer.setFusionEnabled(false)`) switches to pure odometry passthrough. Fixes are refused until you turn it back on.
- **You know where you are:** `estimator.resetPose(knownPose)` snaps the estimate there, bypassing the gate and clamp on purpose. `resetToVision(...)` does the same from a fix you trust completely.
- **Tuning:** `estimator.getStats()` counts accepted and rejected fixes and shows the last disagreement, so you can tell whether the gate is too strict or the std devs are too trusting. Tune on the real robot — these numbers depend on your camera and tags.
