---
layout: page
library: behavior-architectures
topic: stream-groups
permalink: /docs/behavior-architectures/stream-groups/
title: Stream groups
description: Run stream actions one after another, at the same time, or stop them together.
---

One stream action does one small job. Most routines need several jobs together: drive while intaking, wait for the shooter and then feed, stop everything after two seconds. A group combines actions into one bigger action, which you schedule the same way as a single action.

There are four kinds of group. They differ only in when the group finishes:

- **Sequence** — one at a time, in order. Finishes when the last one finishes.
- **Parallel** — all at the same time. Finishes when every one finishes.
- **Race** — all at the same time. Finishes when the *first* one finishes, and stops the rest.
- **Deadline** — all at the same time. One action is the deadline (the main job). The group finishes when the deadline finishes, and stops the rest.

This page assumes you can already make a stream action. If not, start with [Streams]({{ '/docs/behavior-architectures/streams/' | relative_url }}).

## Step 1: Combine actions with Streams

The `Streams` class has one method per group. This sequence waits for the shooter, feeds one ball, then waits half a second:

{% capture java_code %}
import com.rmsftc.cmd2.frp.Stream;
import com.rmsftc.cmd2.frp.Streams;

Stream<Boolean> score = Streams.sequence(
        Streams.waitUntil(() -> shooter.atSpeed()),
        Streams.runOnce(() -> feeder.feed()),
        Streams.waitMs(500));
score.schedule();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.frp.Streams

val score = Streams.sequence(
    Streams.waitUntil { shooter.atSpeed() },
    Streams.runOnce { feeder.feed() },
    Streams.waitMs(500L)
)
score.schedule()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The other three work the same way:

- `Streams.parallel(a, b)` — run `a` and `b` together, finish when both finish. For example, spin up the shooter while driving to the shooting spot.
- `Streams.race(a, b)` — run both, stop when the first finishes. `Streams.race(Streams.run(() -> intake.run()), Streams.waitMs(2000))` runs the intake for at most two seconds.
- `Streams.deadline(main, other)` — the first argument is the deadline. The others stop when it finishes. For example, drive to a spot (the deadline) while the intake runs alongside.

Each method also takes a list, for when you build the steps in code: `Streams.sequence(stepList)`, and the same for `parallel`, `race`, and `deadline(deadline, otherList)`.

## Step 2: Or combine from the action itself

Every action also has methods that combine it with others. These read left to right, like a sentence:

{% capture java_code %}
Stream<Boolean> routine = Streams
        .waitUntil(() -> shooter.atSpeed())
        .andThen(Streams.runOnce(() -> feeder.feed()))
        .andThen(Streams.waitMs(500));
routine.schedule();
{% endcapture %}
{% capture kotlin_code %}
val routine = Streams
    .waitUntil { shooter.atSpeed() }
    .andThen(Streams.runOnce { feeder.feed() })
    .andThen(Streams.waitMs(500L))
routine.schedule()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

- `a.andThen(b)` — sequence: `a`, then `b`.
- `a.alongWith(b)` — parallel: `a` and `b` together, finish when both finish.
- `a.raceWith(b)` — race: finish when the first one finishes.
- `a.withDeadline(b)` — deadline: `a` is the main job; `b` stops when `a` finishes.

Use whichever form reads better. They build the same groups.

## The group classes

Underneath, each group is a class in `com.rmsftc.cmd2.frp.group`:

- `SequentialStreamGroup`
- `ParallelStreamGroup`
- `ParallelRaceStreamGroup`
- `ParallelDeadlineStreamGroup` (the deadline action is the first argument)

You rarely need them directly, because `Streams.sequence(...)` and friends build them for you. They are there if you want to name the type or build a group from a list yourself:

{% capture java_code %}
import com.rmsftc.cmd2.frp.Stream;
import com.rmsftc.cmd2.frp.Streams;
import com.rmsftc.cmd2.frp.group.SequentialStreamGroup;

Stream<Boolean> score = new SequentialStreamGroup(
        Streams.waitUntil(() -> shooter.atSpeed()),
        Streams.runOnce(() -> feeder.feed()));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.frp.Streams
import com.rmsftc.cmd2.frp.group.SequentialStreamGroup

val score = SequentialStreamGroup(
    Streams.waitUntil { shooter.atSpeed() },
    Streams.runOnce { feeder.feed() }
)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Two rules

- **Configure before you combine.** A group copies each child's requirements (which mechanisms it claims) when the group is built. Call `requiring(...)` on a child *before* putting it in a group, or call it on the group itself. Changing the child afterwards does not change the group.
- **Build a fresh group each time.** Once an action is inside a group, you cannot also schedule that same action by itself. If you need the same action in two places, make it twice.

Also, do not put two actions that use the same mechanism in one parallel, race, or deadline group. Inside a group they are not checked against each other, so both would run at once and fight.

## Common mistake

A sequence that stops halfway is usually waiting on an action that never finishes: a `Streams.run(...)` (which runs forever), or a `waitUntil` whose condition never becomes true. Print a message between steps to find where it stops.

Next: [Subsystems]({{ '/docs/behavior-architectures/subsystems/' | relative_url }}), for claiming a mechanism so two actions never fight over it.
