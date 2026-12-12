---
layout: page
library: behavior-architectures
topic: architecture-manager
permalink: /docs/behavior-architectures/architecture-manager/
title: Run everything together
description: One manager runs everything — trees, machines, commands, streams, actors, dataflow, and GOAP.
---

So far, each tool needed its own call every loop: `update()` for a state machine, `execute()` for commands, `tick()` for a tree. The manager does all of that for you. You build your routines on the manager, start it once, and call one method every loop.

Use the manager if you use more than one tool, or if you do not want to keep track of the loop calls yourself.

## Step 1: Make the manager

Add this where you set up your OpMode:

{% capture java_code %}
ArchitectureManager manager = new ArchitectureManager();
{% endcapture %}
{% capture kotlin_code %}
val manager = ArchitectureManager()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Build your routines on it

For example, a short routine made of commands:

{% capture java_code %}
manager.commands(b -> b
        .runOnce(() -> intake.start(), "intake")
        .waitMs(500)
        .runOnce(() -> shooter.fire(), "shooter"));
{% endcapture %}
{% capture kotlin_code %}
manager.commands {
    runOnce({ intake.start() }, "intake")
    waitMs(500L)
    runOnce({ shooter.fire() }, "shooter")
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This starts the intake, waits half a second, then fires. The commands are scheduled right away and start running on the first loop after the OpMode starts.

You can also schedule a command you already made:

{% capture java_code %}
manager.schedule(Commands.runOnce(() -> shooter.fire(), "shooter"));
{% endcapture %}
{% capture kotlin_code %}
manager.schedule(Commands.runOnce({ shooter.fire() }, "shooter"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

State machines and behavior trees are built on the manager the same way, with `manager.stateMachine(...)` and `manager.tree(...)`. The manager runs them for you.

## Streams, actors, dataflow, and GOAP

The newer tools plug into the same manager:

{% capture java_code %}
// Streams: schedule an action stream.
manager.scheduleStream(Streams.sequence(
        Streams.waitUntil(() -> shooter.atSpeed()),
        Streams.runOnce(() -> feeder.feed())));

// GOAP: register an agent; the manager ticks it every loop.
manager.agent(agent);

// Logging: send stream/actor/dataflow/GOAP logs into the FTCUtils logger.
manager.wireLogging();
{% endcapture %}
{% capture kotlin_code %}
// Streams: schedule an action stream.
manager.scheduleStream(Streams.sequence(
    Streams.waitUntil { shooter.atSpeed() },
    Streams.runOnce { feeder.feed() }))

// GOAP: register an agent; the manager ticks it every loop.
manager.agent(agent)

// Logging: send stream/actor/dataflow/GOAP logs into the FTCUtils logger.
manager.wireLogging()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Actors and dataflow need no registration: spawn actors with `Actors.spawn(...)` and build dataflow nodes as usual. `tickAll()` ticks actors and the dataflow clock for you, and `invalidateAll()` / `resetAll()` clean them up between OpModes.

## Step 3: Start it once, then call it every loop

When your OpMode starts:

{% capture java_code %}
manager.startAll();
{% endcapture %}
{% capture kotlin_code %}
manager.startAll()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Then, once per loop:

{% capture java_code %}
manager.tickAll();
{% endcapture %}
{% capture kotlin_code %}
manager.tickAll()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

That one call runs every tree, every state machine, every command, the stream scheduler, actors, the dataflow clock, and every GOAP agent. Do not also update them yourself, or they will run twice per loop.

State machines do not start by themselves. If you forget `startAll()`, your machine does nothing and looks finished right away. Trees start on their own the first time `tickAll()` runs.

## Share values between routines

Routines built on the same manager share one blackboard: a shared place to store values by name. One routine stores a value, another reads it:

{% capture java_code %}
manager.blackboard().set("target", "backdrop");
String target = manager.blackboard().get("target", String.class);
{% endcapture %}
{% capture kotlin_code %}
manager.blackboard().set("target", "backdrop")
val target: String = manager.blackboard().get("target", String::class.java)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Agree on one name and one type for each value, and let only one routine write each value. If two routines write the same name, they will overwrite each other.

## Stop everything

{% capture java_code %}
manager.cancelAllCommands();
{% endcapture %}
{% capture kotlin_code %}
manager.cancelAllCommands()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This cancels every command scheduled through the manager. Their cleanup code runs, so motors get stopped.

## The shortcut OpMode

If you want the loop wiring done for you, extend `ArchitecturalOpMode` instead of `LinearOpMode`. Put your hardware setup in `onInit()`, build your routines in `build(manager)`, and the base class starts the manager and calls `tickAll()` every loop for you.

There are six places you can put code. They run in this order:

- `onInit()` — once, for hardware setup.
- `build(manager)` — once, to build your routines.
- `onInitLoop()` — over and over while you wait to press start. Good for showing sensor readings or a settings menu. Your routines do not run yet.
- `onStart()` — once, right after you press start, before the first loop.
- `onLoop()` — once per loop, after your routines run.
- `onStop()` — once, when the OpMode stops, for cleanup.

You only write the ones you need. The rest do nothing.

Here is a complete OpMode. `intake` and `shooter` are your own objects — use your real ones:

{% capture java_code %}
import com.qualcomm.robotcore.eventloop.opmode.Autonomous;
import com.rmsftc.bttree.NodeStatus;
import com.rmsftc.ftc.ArchitectureManager;
import com.rmsftc.ftc.ArchitecturalOpMode;

@Autonomous
public class MyAuto extends ArchitecturalOpMode {
    @Override
    protected void onInit() {
        // Hardware setup goes here: motors, servos, sensors.
    }

    @Override
    protected void build(ArchitectureManager manager) {
        manager.tree(b -> b.action("score", () -> NodeStatus.SUCCESS));
        manager.commands(b -> b
                .runOnce(() -> intake.start(), "intake")
                .waitMs(500)
                .runOnce(() -> shooter.fire(), "shooter"));
    }
}
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.eventloop.opmode.Autonomous
import com.rmsftc.bttree.NodeStatus
import com.rmsftc.ftc.ArchitectureManager
import com.rmsftc.ftc.ArchitecturalOpMode

@Autonomous
class MyAuto : ArchitecturalOpMode() {
    override fun onInit() {
        // Hardware setup goes here: motors, servos, sensors.
    }

    override fun build(manager: ArchitectureManager) {
        manager.tree { action("score", tick = { NodeStatus.SUCCESS }) }
        manager.commands {
            runOnce({ intake.start() }, "intake")
            waitMs(500L)
            runOnce({ shooter.fire() }, "shooter")
        }
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

That is all you write. The library starts everything when the OpMode starts, runs it every loop, and stops it when the OpMode ends. Stopping is automatic: your routines are stopped for you before `onStop()` runs, so your `onStop()` only needs your own cleanup.

One rule if you use it:

- Do not call `tickAll()` yourself. It already runs once per loop.

If you would rather keep your own OpMode as it is, use the manager directly, as shown above. Both ways work.

## Common mistake

Routines running twice as fast as expected, or a wait lasting half as long, means something is being run in two places: `tickAll()` in your loop plus your own `update()` or `execute()` call, or `tickAll()` inside `ArchitecturalOpMode`, which already calls it. Pick one place and remove the other.

Next, if something still does not work, check the common problems: [Troubleshooting]({{ '/docs/behavior-architectures/troubleshooting/' | relative_url }}).
