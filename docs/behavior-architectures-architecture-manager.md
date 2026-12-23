---
layout: page
library: behavior-architectures
topic: architecture-manager
permalink: /docs/behavior-architectures/architecture-manager/
title: Run everything together
description: One OpMode runs everything — trees, machines, commands, streams, actors, dataflow, and GOAP.
---

So far, each tool needed its own call every loop: `update()` for a
state machine, `execute()` for commands, `tick()` for a tree.
`ArchitecturalOpMode` does all of that for you. You extend it
instead of `LinearOpMode`, build your routines in `build()` by
calling methods directly on the OpMode — these are called
**delegate methods**, because the OpMode passes each call to the
shared runtime behind it — and the base class starts everything and
calls it once per loop.

Use it if you use more than one tool, or if you do not want to keep
track of the loop calls yourself.

> **Coming from `ArchitectureManager`?** In version `v1.3.0` the
> manager is **deprecated** (marked as on its way out). Do not hold
> one or pass one around: `build(ArchitectureManager)` and the
> `manager` field still work, but they are now just a stateless view
> of the same runtime the OpMode delegates use, so the two entry
> points cannot disagree. New code calls the delegates directly, as
> below: `manager.tree(...)` becomes `tree(...)`,
> `manager.commands(...)` becomes `commands(...)`, and so on.

## Step 1: Extend ArchitecturalOpMode

There are six places you can put code. They run in this order:

- `onInit()` — once, for hardware setup.
- `build()` — once, to build your routines with the delegate
  methods.
- `onInitLoop()` — over and over while you wait to press start.
  Good for showing sensor readings or a settings menu. Your
  routines do not run yet.
- `onStart()` — once, right after you press start, before the
  first loop.
- `onLoop()` — once per loop, after your routines run.
- `onStop()` — once, when the OpMode stops, for cleanup.

You only write the ones you need. The rest do nothing.

Here is a complete OpMode. `intake` and `shooter` are your own
objects — use your real ones:

{% capture java_code %}
import com.qualcomm.robotcore.eventloop.opmode.Autonomous;
import com.rmsftc.bttree.NodeStatus;
import com.rmsftc.ftc.ArchitecturalOpMode;

@Autonomous
public class MyAuto extends ArchitecturalOpMode {
    @Override
    protected void onInit() {
        // Hardware setup goes here: motors, servos, sensors.
    }

    @Override
    protected void build() {
        tree(b -> b.action("score", () -> NodeStatus.SUCCESS));
        commands(b -> b
                .runOnce(() -> intake.start(), "intake")
                .waitMs(500)
                .runOnce(() -> shooter.fire(), "shooter"));
    }
}
{% endcapture %}
{% capture kotlin_code %}
import com.qualcomm.robotcore.eventloop.opmode.Autonomous
import com.rmsftc.bttree.NodeStatus
import com.rmsftc.ftc.ArchitecturalOpMode

@Autonomous
class MyAuto : ArchitecturalOpMode() {
    override fun onInit() {
        // Hardware setup goes here: motors, servos, sensors.
    }

    override fun build() {
        // Kotlin names for the tree/commands delegates:
        kDSLTree { it.action("score", tick = { NodeStatus.SUCCESS }) }
        commandsDsl {
            it.runOnce({ intake.start() }, "intake")
            it.waitMs(500L)
            it.runOnce({ shooter.fire() }, "shooter")
        }
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

That is all you write. The library starts everything when the
OpMode starts, runs it every loop, and stops it when the OpMode
ends. Stopping is automatic: your routines are stopped for you
before `onStop()` runs, so your `onStop()` only needs your own
cleanup. Commands built with `commands(...)` are scheduled right
away and start running on the first loop after the OpMode starts.

## Step 2: Build your routines with the delegates

The example above starts the intake, waits half a second, then
fires. You can also schedule a command you already made:

{% capture java_code %}
schedule(Commands.runOnce(() -> shooter.fire(), "shooter"));
{% endcapture %}
{% capture kotlin_code %}
schedule(Commands.runOnce({ shooter.fire() }, "shooter"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

State machines and behavior trees are built the same way, with
`stateMachine(...)` and `tree(...)` (in Kotlin, the DSL forms are
`kDSLStateMachine { ... }` and `kDSLTree { ... }`, and commands
are `commandsDsl { ... }`). The OpMode runs them for you.

## Streams, actors, dataflow, and GOAP

The newer tools plug into the same OpMode:

{% capture java_code %}
// Streams: schedule an action stream.
scheduleStream(Streams.sequence(
        Streams.waitUntil(() -> shooter.atSpeed()),
        Streams.runOnce(() -> feeder.feed())));

// GOAP: register an agent; it is ticked every loop for you.
agent(agent);

// Logging: send stream/actor/dataflow/GOAP logs into the FTCUtils logger.
wireLogging();
{% endcapture %}
{% capture kotlin_code %}
// Streams: schedule an action stream.
scheduleStream(Streams.sequence(
    Streams.waitUntil { shooter.atSpeed() },
    Streams.runOnce { feeder.feed() }))

// GOAP: register an agent; it is ticked every loop for you.
agent(agent)

// Logging: send stream/actor/dataflow/GOAP logs into the FTCUtils logger.
wireLogging()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Actors and dataflow need no registration: spawn actors with
`Actors.spawn(...)` and build dataflow nodes as usual. The OpMode
ticks actors and the dataflow clock for you, and cleans them up
between OpModes.

## What runs every loop — and the double-tick rule

Each loop, one `tickAll()` call runs every tree, every state
machine, every command, the stream scheduler, actors, the dataflow
clock, and every GOAP agent. `ArchitecturalOpMode` calls it for
you. **Do not call `tickAll()`, `executeScheduler()`, or the shared
schedulers yourself** — not in `onLoop()`, not anywhere.

This is enforced, not just advised: only one OpMode (or deprecated
manager) may tick the shared runtimes at a time. A second
`tickAll()` before the first is invalidated or reset — or a nested
one from inside a tree action, a state-machine case, or a command —
throws `IllegalStateException` instead of silently running
everything twice. If you see that error, something is ticking in
two places; remove one.

State machines do not start by themselves, but the OpMode calls
`startAll()` for you when the OpMode starts. Trees start on their
own the first time they are ticked.

## Share values between routines

Routines in the same OpMode share one blackboard: a shared place to
store values by name. One routine stores a value, another reads it:

{% capture java_code %}
blackboard().set("target", "backdrop");
String target = blackboard().get("target", String.class);
{% endcapture %}
{% capture kotlin_code %}
blackboard().set("target", "backdrop")
val target: String = blackboard().get("target", String::class.java)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Agree on one name and one type for each value, and let only one
routine write each value. If two routines write the same name, they
will overwrite each other.

**The blackboard is cleared on every reset.** `invalidateAll()`,
`resetAll()`, and `resetAndInitialize()` clear its values and
callbacks, and `ArchitecturalOpMode` resets everything before
`onInit()` on every run. So board values do **not** persist across
OpModes or resets — if you need a value later (for example, which
alliance autonomous picked, for TeleOp), copy it out to your own
field or storage before the OpMode stops.

## The scheduler, if you need it

`scheduler()` returns the shared cmd1 scheduler as the `Scheduler`
interface (since `v1.3.1` — it returned `SchedulerImpl` in `v1.3.0`),
because the installed shared instance may not be a `SchedulerImpl`
at all. For impl-only methods like `blackboard()`,
`runningCommands()`, and `clock()`, cast the result to
`SchedulerImpl` first. Code that used the result as the `Scheduler`
interface keeps working; recompile against `v1.3.1`.

The runtime always uses the shared scheduler instance — there is no
opt-out (the old use-shared-scheduler switch, `usesSharedScheduler`,
was deleted in `v1.3.1`). To run a custom scheduler, install it as
the shared instance before building or scheduling anything:
`Scheduler.setInstance(...)` in Java, `Scheduler.instance = ...` in
Kotlin — for example a `QueueScheduler`, or a `SchedulerImpl` built
with your own clock / active supplier.

## Stop everything

{% capture java_code %}
cancelAllCommands();
{% endcapture %}
{% capture kotlin_code %}
cancelAllCommands()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This cancels every scheduled command. Their cleanup code runs, so
motors get stopped.

## Common mistake

Routines running twice as fast as expected, a wait lasting half as
long, or an `IllegalStateException` about ticking means something
is being run in two places: your own `update()` / `execute()` /
`tickAll()` call on top of the OpMode's. Pick one place — the
OpMode — and remove the other.

To watch all of this live while the robot runs, start the dashboard
once when the robot app starts (an `@OnCreateEventLoop` method — see
the [Dashboard page]({{ '/docs/ftcutils/dashboard/' | relative_url }})),
add the inspector page from your OpMode's `init()`, and open the
[live inspector]({{ '/docs/behavior-architectures/live-inspector/' | relative_url }})
— a read-only browser page showing schedulers, machines, trees, and
agents.

Next, learn how to [turn logging on]({{ '/docs/behavior-architectures/logging/' | relative_url }})
so each part of the library can tell you what it did.
