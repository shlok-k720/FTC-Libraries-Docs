---
layout: page
library: behavior-architectures
topic: logging
permalink: /docs/behavior-architectures/logging/
title: Logging
description: See what the library did — rejections, dead letters, no-plan — without telemetry noise.
---

BehaviorArchitectures logs what it does: a command that was
rejected, a message nobody received, a GOAP plan that could not be
found. Each message has a **type** saying which part of the library
it came from, and by default those messages stay off your telemetry.
Warnings and errors always show. (Types and levels are explained on
the FTCUtils [Logging]({{ '/docs/ftcutils/logging/' | relative_url }})
page.)

## Turn it on

The smallest example is one line in `build()`, in an `ArchitecturalOpMode` (the delegate methods are explained in [Run everything together]({{ '/docs/behavior-architectures/architecture-manager/' | relative_url }})):

{% capture java_code %}
// Quiet: warnings and errors from every module, plus your own
// untagged messages. No library chatter.
enableLogging(telemetry);
{% endcapture %}
{% capture kotlin_code %}
// Quiet: warnings and errors from every module, plus your own
// untagged messages. No library chatter.
enableLogging(telemetry)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

One change to know about: `enableLogging` is now quiet. In older
versions everything showed. If you relied on that, opt the modules
you want back in (next section).

Logging is never turned on for you. `ArchitecturalOpMode` does not
enable it — you opt in with the line above.

## Opt a module in

Name a type to also see that module's everyday messages. Debugging
behavior trees? Turn trees on and leave the rest quiet:

{% capture java_code %}
import com.rmsftc.ftc.BAType;

enableLogging(telemetry, BAType.TREES);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.ftc.BAType

enableLogging(telemetry, BAType.TREES)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The types, one per part of the library:

| Type | Part of the library |
| --- | --- |
| `BAType.CMD1` | Commands |
| `BAType.CMD2` | Streams |
| `BAType.FSM` | State machines |
| `BAType.TREES` | Behavior trees |
| `BAType.DATAFLOW` | Dataflow |
| `BAType.ACTORS` | Actors |
| `BAType.GOAP` | GOAP |
| `BAType.DSL` | Auto scripts (DSL) |
| `BAType.FTC` | The FTC glue (OpModes) |

`wireLogging()` (also a delegate, called in `build()`) is the loud version: it connects every
module with all types on, and adds no telemetry sink of its own.
Use it while debugging, not in a match.

## Faults: problems on one line

Problems the library hits are also recorded as **faults** — named,
counted, and shown on one telemetry line, like
`Faults: GOAP_NO_PLAN x2`. Faults cover rejected commands, actor
dead letters (messages nobody received), GOAP finding no plan, loop
overruns, and crashes. See the faults section of the FTCUtils
[Logging]({{ '/docs/ftcutils/logging/' | relative_url }}) page for
how faults work, and read the library's own with `Faults`:

{% capture java_code %}
import com.rmsftc.ftc.BAFault;
import com.rmsftc.ftc.Faults;

telemetry.addData("BA faults", Faults.telemetryLine());
telemetry.addData("Loop overruns", Faults.count(BAFault.LOOP_OVERRUN));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.ftc.BAFault
import com.rmsftc.ftc.Faults

telemetry.addData("BA faults", Faults.telemetryLine())
telemetry.addData("Loop overruns", Faults.count(BAFault.LOOP_OVERRUN))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Slow loops are logged

If one `tickAll()` takes too long (50 ms by default), that is
logged as a loop overrun — throttled, so a slow robot does not flood
the log with the same message. A loop that overruns every iteration
usually means something in it is doing heavy work each time: move
that work out, or do it less often.

There is no per-tick spam: normal running logs nothing at the
default settings. If your telemetry fills up, a type is opted in
that you do not need — turn it back off.

Next, if something still does not work, check the common problems: [Troubleshooting]({{ '/docs/behavior-architectures/troubleshooting/' | relative_url }}).
