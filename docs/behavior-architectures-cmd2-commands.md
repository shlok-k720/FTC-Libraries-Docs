---
layout: page
library: behavior-architectures
topic: cmd2-commands
permalink: /docs/behavior-architectures/cmd2-commands/
title: Making a command in cmd2
description: Streams first, plain commands as the fallback.
---

cmd2 is different from cmd1. In cmd1 you subclass `CommandBase` and write `start` / `loop` / `isRunning` / `end`. In cmd2, **streams are the main way to make actions**, and plain commands are the fallback for when a stream does not fit.

There are four ways, from most to least common:

## 1. Build it from Streams (the normal way)

{% capture java_code %}
import com.rmsftc.cmd2.frp.Stream;
import com.rmsftc.cmd2.frp.Streams;

Stream<Boolean> score = Streams.sequence(
        Streams.waitUntil(() -> shooter.atSpeed()),
        Streams.runOnce(() -> feeder.feed()),
        Streams.waitMs(500)).requiring(shooter);
score.schedule();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.frp.Streams

val score = Streams.sequence(
    Streams.waitUntil { shooter.atSpeed() },
    Streams.runOnce { feeder.feed() },
    Streams.waitMs(500L)).requiring(shooter)
score.schedule()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

See [Streams]({{ '/docs/behavior-architectures/streams/' | relative_url }}) for the full list of ready-made actions and operators.

## 2. A lambda

A command is just "run this every loop, return true when finished":

{% capture java_code %}
Command spinUp = () -> {
    shooter.setTargetSpeed(2800);
    return shooter.atSpeed();
};
spinUp.schedule();
{% endcapture %}
{% capture kotlin_code %}
val spinUp = Command {
    shooter.setTargetSpeed(2800.0)
    shooter.atSpeed()
}
spinUp.schedule()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A lambda claims no subsystem. If it needs one, use a stream or the builder below.

## 3. The builder

For a command with a name, requirements, and start/end code, without writing a class:

{% capture java_code %}
CommandBase intake = Command.builder()
        .setName("intake")
        .requiring(intakeSubsystem)
        .onInit(() -> intake.setPower(1.0))
        .onStop(condition -> intake.setPower(0))
        .isDone(() -> intake.hasBall())
        .build();
{% endcapture %}
{% capture kotlin_code %}
val intake = Command.builder()
    .setName("intake")
    .requiring(intakeSubsystem)
    .onInit { intake.setPower(1.0) }
    .onStop { intake.setPower(0.0) }
    .isDone { intake.hasBall() }
    .build()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## 4. Subclass CommandBase (the fallback)

When the logic is a real lifecycle — setup, loop, cleanup — subclass:

{% capture java_code %}
public class DriveToDistance extends CommandBase {
    private final Robot robot;
    private final double inches;

    public DriveToDistance(Robot robot, double inches) {
        super("driveToDistance");
        this.robot = robot;
        this.inches = inches;
        addRequirements(driveSubsystem);
    }

    @Override public void initialize() { robot.resetEncoders(); }
    @Override protected void loop() { robot.drive(0.5, 0, 0); }
    @Override public boolean done() { return robot.distanceDriven() >= inches; }
    @Override public void end(EndCondition condition) { robot.stopDrive(); }
}
{% endcapture %}
{% capture kotlin_code %}
class DriveToDistance(private val robot: Robot, private val inches: Double) :
    CommandBase("driveToDistance") {

    init { addRequirements(driveSubsystem) }

    override fun initialize() { robot.resetEncoders() }
    override fun loop() { robot.drive(0.5, 0.0, 0.0) }
    override fun done() = robot.distanceDriven() >= inches
    override fun end(condition: EndCondition) { robot.stopDrive() }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Note the differences from cmd1: `initialize` instead of `start`, `done()` returning `true` when finished instead of `isRunning()` returning `false`, and requirements are subsystems/tokens you pass to `addRequirements`.

Two rules that save debugging time:

- **Configure before you combine.** When you put actions into a group or add an operator like `andThen`, the group copies each child's requirements (which mechanisms it claims) at that moment. So call `requiring(...)` on a child *before* combining it, or call it on the combined result. Adding a requirement to the child afterwards does nothing to the group.
- **Something must tick.** Streams and commands only move when the scheduler runs once per loop. If you use `ArchitecturalOpMode`, its loop does this. Without it, call `Streams.tick()` once per loop yourself. Between OpModes, reset (`resetAll()` / `invalidateAll()`) so old actions, state, and blackboard values do not leak into the next run.

Next: [Stream groups]({{ '/docs/behavior-architectures/stream-groups/' | relative_url }}), for running several stream actions together.
