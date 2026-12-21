---
layout: page
library: behavior-architectures
topic: actors
permalink: /docs/behavior-architectures/actors/
title: Actors
description: Parts of the robot that talk by sending messages.
---

An actor is a part of your robot that only talks by messages. You do not call its methods directly. You send it a message like "spin up to 2800", and it handles messages one at a time, in order.

Use actors when several parts of your code want to control the same thing and you want one place that decides what happens. The actor owns its state, so nothing else can change it behind its back.

## Step 1: Define the messages

Messages are a closed list: every message your actor accepts is written in one place.

{% capture java_code %}
public abstract class ShooterMessage {
    private ShooterMessage() {}

    public static final class SpinUp extends ShooterMessage {
        public final double velocity;
        public SpinUp(double velocity) { this.velocity = velocity; }
    }

    public static final class Stop extends ShooterMessage {}
}
{% endcapture %}
{% capture kotlin_code %}
sealed class ShooterMessage {
    class SpinUp(val velocity: Double) : ShooterMessage()
    class Stop : ShooterMessage()
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 2: Write the actor

{% capture java_code %}
import com.rmsftc.actors.core.Actor;

public class ShooterActor extends Actor<ShooterMessage> {
    private double target;

    public ShooterActor() { super("shooter"); }

    @Override
    protected void receive(ShooterMessage message) {
        if (message instanceof ShooterMessage.SpinUp) {
            target = ((ShooterMessage.SpinUp) message).velocity;
        } else if (message instanceof ShooterMessage.Stop) {
            target = 0;
        }
    }
}
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.actors.core.Actor

class ShooterActor : Actor<ShooterMessage>("shooter") {
    private var target = 0.0

    override fun receive(message: ShooterMessage) {
        when (message) {
            is ShooterMessage.SpinUp -> target = message.velocity
            is ShooterMessage.Stop -> target = 0.0
        }
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Step 3: Send messages

{% capture java_code %}
ActorRef<ShooterMessage> shooter = Actors.spawn(new ShooterActor());
shooter.tell(new ShooterMessage.SpinUp(2800));
{% endcapture %}
{% capture kotlin_code %}
val shooter = Actors.spawn(ShooterActor())
shooter.tell(ShooterMessage.SpinUp(2800.0))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Messages wait in the actor's mailbox until the next tick. An `ArchitecturalOpMode` ticks actors every loop for you. (The shared runtime is `ActorSystem.getInstance()`; replace it before spawning anything with `ActorSystem.setInstance(...)`. Construct an `ActorSystemImpl` directly only for isolation, like tests. An actor's inbox type is `Mailbox`.)

If handling a message throws an error, the actor keeps running and the message goes to the dead-letter list, which you can read with `Actors.deadLetters()` while debugging.

## The short way: a behavior table

No subclass, no instanceof. Handlers per message type, with state switching:

{% capture java_code %}
ActorRef<ShooterMessage> shooter = Actors.spawn("shooter", b -> b
        .on(ShooterMessage.SpinUp.class, (ctx, msg) -> {
            motor.setVelocity(msg.velocity);
            ctx.become(spinning);
        })
        .on(ShooterMessage.Stop.class, (ctx, msg) -> motor.setPower(0))
        .otherwise((ctx, msg) -> ctx.stash(msg)));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.actors.behavior.actor

val shooter = actor<ShooterMessage>("shooter") {
    onMessage<ShooterMessage.SpinUp> { msg ->
        motor.velocity = msg.velocity
        become(spinning)
    }
    onMessage<ShooterMessage.Stop> { motor.power = 0.0 }
    otherwise { stash(it) }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

In Kotlin, name only the message type in `onMessage<...>` — the actor's message type is already known from `actor<ShooterMessage>`. (Older code wrote both types, `onMessage<ShooterMessage, ShooterMessage.SpinUp>`; that still compiles but is deprecated.)

Inside a handler, `ctx` (Kotlin: `this`) gives you `become`/`unbecome` for state machines, `stash`/`unstashAll` to defer messages until ready, timers for self-messages, and `spawnChild` for supervised children.

## Supervisors

A supervisor owns named child actors, routes messages to them, and restarts them when they stop:

{% capture java_code %}
Supervisor<Msg> robot = Supervisor.create("robot");
robot.supervise("shooter", b -> b.on(SpinUp.class, (ctx, msg) -> { }));
robot.supervise("intake", b -> b.on(Run.class, (ctx, msg) -> { }));
Actors.spawn(robot);

robot.tell("shooter", new SpinUp(2800));
robot.broadcast(new StopAll());
{% endcapture %}
{% capture kotlin_code %}
val robot = Supervisor.create<Msg>("robot")
robot.supervise("shooter") { onMessage<SpinUp> { msg -> } }
robot.supervise("intake") { onMessage<Run> { msg -> } }
Actors.spawn(robot)

robot.tell("shooter", SpinUp(2800.0))
robot.broadcast(StopAll())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Next: [GOAP]({{ '/docs/behavior-architectures/goap/' | relative_url }}), for autos that plan their own steps.
