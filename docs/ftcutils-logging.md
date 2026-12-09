---
layout: page
library: ftcutils
topic: logging
permalink: /docs/ftcutils/logging/
title: Logging
description: Print messages so you can see what the robot did.
---

Logging means writing down messages while the robot runs, so you can read them later and work out what happened. For example: "shooter target 20.0, measured 19.8."

There are two kinds of logging here. Use the first one unless you have a reason not to.

## Log events from anywhere

Any part of your code can log a message with a short label:

```java
import com.rmsftc.utils.logger.Logger;

Logger.log("shooter", "target 20.0, measured 19.8");
```

The first part is the label. The second part is the message.

On its own, this does nothing. You also need to attach somewhere for the messages to go. Do this once, where you set up your OpMode:

```java
import com.rmsftc.utils.logger.LogSystem;

Logger.attachLogger((caption, data, timestampMs) ->
        System.out.println(timestampMs + " [" + caption + "] " + data));
```

Now every `Logger.log(...)` call prints a line with the time, the label, and the message.

Because logging does nothing until you attach somewhere for it to go, it is safe to leave log calls in your code all the time. They cost nothing when nothing is attached.

To stop logging, detach everything:

```java
Logger.reset();
```

## Show messages on telemetry

Telemetry is the text shown on the driver station and on FTC Dashboard. `TelemetryLogger` sends log messages there:

```java
import com.rmsftc.utils.ftc.telemetry.TelemetryLogger;
import com.rmsftc.utils.telemetry.Logger;

Logger logger = new TelemetryLogger(FtcDashboard.getInstance().getTelemetry());
logger.log("Ready");
```

FTCUtils does not include FTC Dashboard. If you use this, your project needs the Dashboard added separately. You still need to call `telemetry.update()` once per loop, the same as always. `TelemetryLogger` only adds the lines.

Watch out: there are two classes both called `Logger`. The one above, `com.rmsftc.utils.telemetry.Logger`, is for telemetry text. The first one on this page, `com.rmsftc.utils.logger.Logger`, is for log events. If you use both in one file, write out the full name for one of them so Android Studio knows which you mean.

Next, learn how to [ask the driver questions before autonomous]({{ '/docs/ftcutils/selection-menus/' | relative_url }}).
