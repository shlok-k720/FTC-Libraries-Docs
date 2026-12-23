---
layout: page
library: ftcutils
topic: dashboard
permalink: /docs/ftcutils/dashboard/
title: Dashboard
description: A web page your robot serves — run OpModes, watch telemetry, tune values, read logs.
---

The dashboard is a web page that runs on your robot. You open it in a
browser on the same network, and from there you can run OpModes,
watch telemetry, change tuning values, see graphs, read logs, and
even drive with your keyboard. It is a pit and practice helper.

One warning first: check the current FTC game manual and event rules
on wireless communication before running a dashboard at a
competition. The safe default is off.

## Start it once, when the robot app starts

Do not start the dashboard from inside an OpMode. Started there, it
is only reachable while that OpMode runs — so the browser cannot be
used to pick, init, and start an OpMode in the first place.

Instead, start it once when the robot controller app starts, before
any OpMode is chosen. The FTC SDK has a hook for exactly that:
`@OnCreateEventLoop`. An annotation is a label you put on a method.
This label tells the SDK: "call this method when the event loop is
created" — the event loop is the part of the robot app that runs
OpModes, and it is created as the app starts.

The SDK only calls a method with this exact shape: `public static`,
returning nothing (`void`), taking two arguments — a `Context`
(Android's handle to the app) and an `FtcEventLoop`. You do not need
either argument to start the dashboard, but they must be there, or
the SDK will not call your method.

Put this in its own file, `DashboardStartup`. This is the smallest
example — it starts the dashboard with its default pages:

{% capture java_code %}
import android.content.Context;

import com.qualcomm.ftccommon.FtcEventLoop;
import com.rmsftc.utils.ftc.dashboard.UtilDashboard;

import org.firstinspires.ftc.ftccommon.external.OnCreateEventLoop;

public class DashboardStartup {

    @OnCreateEventLoop
    public static void startDashboard(Context context,
                                      FtcEventLoop eventLoop) {
        UtilDashboard.create()
                .addDefaultPages()
                .start();
    }
}
{% endcapture %}
{% capture kotlin_code %}
import android.content.Context
import com.qualcomm.ftccommon.FtcEventLoop
import com.rmsftc.utils.ftc.dashboard.UtilDashboard
import org.firstinspires.ftc.ftccommon.external.OnCreateEventLoop

object DashboardStartup {

    // @JvmStatic makes this a real public static method,
    // which is the shape the SDK looks for.
    @JvmStatic
    @OnCreateEventLoop
    fun startDashboard(context: Context, eventLoop: FtcEventLoop) {
        UtilDashboard.create()
            .addDefaultPages()
            .start()
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

That is all the setup there is. The dashboard now starts by itself
every time the robot app starts, and stays up between OpModes. Open
`http://<robot-ip>:20373/` in a browser on the same network — 20373
is the dashboard's port (the number after the colon in the address).

Two optional lines can go in the chain before `.addDefaultPages()`:
`.title("My Team")` sets the name shown on the page, and
`.logDirectory(new File("/sdcard/FIRST/logs"))` (Kotlin:
`.logDirectory(File("/sdcard/FIRST/logs"))`) sets which folder the
Log Files page lists (that line needs `import java.io.File;` in Java, `import java.io.File` in Kotlin).

Because this runs on every app start, it is also how you turn the
dashboard off: remove the `@OnCreateEventLoop` label (or the whole
class) and it never starts. There is no login or password — anyone
on the same network who knows the address can open it — so leave it
off at a competition unless the current game manual and event rules
clearly allow it.

## Use it from an OpMode

Your OpModes never create or start the dashboard. They ask for the
one that is already running with `UtilDashboard.getInstance()` —
"the shared dashboard" — and use it to show the address, add pages,
send telemetry, and register tuning values:

{% capture java_code %}
import com.rmsftc.utils.ftc.dashboard.UtilDashboard;

// in init():
UtilDashboard dashboard = UtilDashboard.getInstance();
telemetry.addData("Dashboard", dashboard.url());
telemetry.update();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.dashboard.UtilDashboard

// in init():
val dashboard = UtilDashboard.getInstance()
telemetry.addData("Dashboard", dashboard.url())
telemetry.update()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The examples below use that `dashboard` variable. Two things not to
do in an OpMode:

- Do not call `UtilDashboard.create()` there. `create()` makes a
  brand-new, empty dashboard and makes it the shared one, throwing
  away the pages and tuning values registered on the running one.
- Do not call `dashboard.stop()` when the OpMode ends, unless you
  want the page to go away until the app restarts. Leaving it
  running is the point: it stays reachable while you pick the next
  OpMode.

Several dashboards can serve at once on different ports. Starting one
on a port that is already taken stops only the dashboard on that
port. `start()` and `stop()` are safe to call from any thread.

## The default pages

`addDefaultPages()` gives you three pages:

- **Home** — links to everything else.
- **DriverStation** — one page of panels (boxes): OpModes, Graph,
  Config, Telemetry, Logcat, and Gamepads.
- **Log Files** — the log files in your log directory. Download them,
  or click one to read it in the page, with search, level and type
  filters, and follow-tail (new lines appear as they are written).

### The DriverStation panels

- **OpModes** — pick an OpMode from the Auto / TeleOp / Utility
  dropdowns, then Init, Start, Stop. Start only works after Init,
  like the real driver station.
- **Telemetry** — lines your code sends to the dashboard (see below).
- **Graph** — numbers your code records, drawn live.
- **Config** — tuning values you register (see below), editable
  while the robot runs.
- **Logcat** — the real Android system log, live, with level and
  text filters. Attach `LogSinks.logcat()` (see
  [Logging]({{ '/docs/ftcutils/logging/' | relative_url }})) and your
  own log messages appear here too.
- **Gamepads** — live view of gamepad 1 and 2, plus optional browser
  control (see the safety note below).

Panels can be dragged between columns and resized by their edges.
The arrangement is remembered per browser. `locked(true)` on the
dashboard or a group stops panels from moving, and Reset puts them
back.

### Pages you add yourself

These pages are not in the defaults; add the ones you use from your OpMode's `init()` with `dashboard.addPage(...)` (the shared dashboard from `getInstance()`, above). Adding a page again under the same name replaces the old one, so each OpMode can register its own:

- **SysId** (`new SysIdPage(runner)`) — run characterization tests, fit kS/kV/kA, copy constants. See [SysId and motion profiling]({{ '/docs/ftcutils/sysid-and-profiling/' | relative_url }}).
- **Health** (`new HealthPage()`) — preflight report, active faults, live monitors. See [Health checks]({{ '/docs/ftcutils/health/' | relative_url }}).
- **Power** (`new PowerPage()`) and **Loop Scheduler** (`new LoopSchedulerPage()`) — brownout state, current allocation, loop timing, task stats. See [Power and loop budget]({{ '/docs/ftcutils/power/' | relative_url }}).
- **Inspector** — BehaviorArchitectures' read-only live view of schedulers, machines, trees, and agents. See [Live inspector]({{ '/docs/behavior-architectures/live-inspector/' | relative_url }}).

## Send telemetry and graph values

Dashboard telemetry works like FTC telemetry: add lines, then
`update()` publishes them all at once.

{% capture java_code %}
dashboard.telemetry().addData("Battery", voltage);
dashboard.telemetry().update();
dashboard.graphs().add("batteryVolts", voltage);
{% endcapture %}
{% capture kotlin_code %}
dashboard.telemetry().addData("Battery", voltage)
dashboard.telemetry().update()
dashboard.graphs().add("batteryVolts", voltage)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Tuning values (Config)

Register a value and it appears in the Config panel, editable while
the OpMode runs. Edits live in memory only — copy tuned values back
into your code when you are happy with them.

{% capture java_code %}
// volatile: the Config panel writes this from a server thread
// while your loop reads it.
private volatile double targetRpm = 3200;

// In init(), on the shared dashboard:
dashboard.config().registerDouble("Shooter", "targetRpm",
        () -> targetRpm, value -> targetRpm = value, 0, 6000);
{% endcapture %}
{% capture kotlin_code %}
// @Volatile: the Config panel writes this from a server thread
// while your loop reads it.
@Volatile private var targetRpm = 3200.0

// In init(), on the shared dashboard:
dashboard.config().registerDouble("Shooter", "targetRpm",
    { targetRpm }, { value -> targetRpm = value }, 0.0, 6000.0)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The last two numbers are the smallest and largest allowed values.
There is also an annotation form for static fields:
`@DashboardConfig` on the field, then `dashboard.config().scan(...)`
on its class.

## Browser gamepad control — read this first

The Gamepads panel can take over from the real gamepads. While
browser control is LIVE, **the physical gamepads are ignored
completely**. Control releases by itself if the browser goes quiet,
the OpMode stops, or you turn it off — but while it is live, the
browser is the driver. Only turn it on when you mean to, with the
robot somewhere safe.

## Camera pages

Two sample pages show a camera feed. They are not part of the
default pages; add the one you need:

{% capture java_code %}
// Limelight feed (proxies http://172.29.0.1:5800/ by default):
dashboard.addPage(new LimelightPage());

// Your own OpenCV pipeline: push JPEG frames to it.
dashboard.addPage(new OpenCvCameraPage().fps(15).resolution(640, 480));
{% endcapture %}
{% capture kotlin_code %}
// Limelight feed (proxies http://172.29.0.1:5800/ by default):
dashboard.addPage(LimelightPage())

// Your own OpenCV pipeline: push JPEG frames to it.
dashboard.addPage(OpenCvCameraPage().fps(15).resolution(640, 480))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Make your own page

A page is a class with an id, a title, some HTML, and code that
answers the page's requests. This small page shows battery voltage,
updating twice a second:

{% capture java_code %}
import com.rmsftc.utils.ftc.dashboard.Json;
import com.rmsftc.utils.ftc.dashboard.Page;
import com.rmsftc.utils.ftc.dashboard.Request;
import com.rmsftc.utils.ftc.dashboard.Response;

static class BatteryPage extends Page {
    @Override public String id() { return "battery"; }
    @Override public String title() { return "Battery"; }

    @Override public String html() {
        return "<section><h1>Battery</h1>"
                + "<p id=\"volts\">…</p>"
                + "<script>setInterval(function(){"
                + "fetch('/api/page/battery/data')"
                + ".then(function(r){return r.json();})"
                + ".then(function(d){"
                + "document.getElementById('volts').textContent="
                + "d.volts.toFixed(2)+' V';});},500);</script></section>";
    }

    @Override public Response onApi(Request request) {
        // Runs on a server thread: read a cached value your loop
        // saved, never hardwareMap directly.
        if (!"/data".equals(request.subPath)) {
            return Response.notFound();
        }
        return Response.json(Json.obj()
                .put("volts", batteryVolts)
                .build());
    }

    @Override public void onMessage(String message) {
        // No client controls on this page.
    }
}
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.dashboard.Json
import com.rmsftc.utils.ftc.dashboard.Page
import com.rmsftc.utils.ftc.dashboard.Request
import com.rmsftc.utils.ftc.dashboard.Response

class BatteryPage : Page() {
    override fun id(): String = "battery"
    override fun title(): String = "Battery"

    override fun html(): String =
        """
        <section><h1>Battery</h1>
        <p id="volts">…</p>
        <script>setInterval(function(){
        fetch('/api/page/battery/data')
        .then(function(r){return r.json();})
        .then(function(d){
        document.getElementById('volts').textContent =
        d.volts.toFixed(2)+' V';});},500);</script></section>
        """.trimIndent()

    override fun onApi(request: Request): Response {
        // Runs on a server thread: read a cached value your loop
        // saved, never hardwareMap directly.
        if (request.subPath != "/data") return Response.notFound()
        return Response.json(
            Json.obj().put("volts", batteryVolts).build()
        )
    }

    override fun onMessage(message: String) {
        // No client controls on this page.
    }
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Add it from your OpMode's `init()` with
`dashboard.addPage(new BatteryPage())` (Java) or
`dashboard.addPage(BatteryPage())` (Kotlin). Each page gets its own
address, `/page/<id>`. Build JSON with `Json.obj()` so values are
escaped for you.

## Group panels on one page

A **page group** puts several pages on one page as panels, with a
layout you pick:

- `SequentialPageGroup` — stacked top to bottom.
- `PanelPageGroup` — columns you can drag panels between (this is
  what DriverStation uses).
- `GridPageGroup` — a uniform grid.
- `TabPageGroup` — one panel at a time, with tabs.
- `SplitPageGroup` — two panels with a draggable divider.
- `AccordionPageGroup` — collapsible sections.

{% capture java_code %}
dashboard.addPage(new TabPageGroup("tuning", "Tuning",
        new TelemetryPage(), new GraphPage())
        .activeTab("graph"));
{% endcapture %}
{% capture kotlin_code %}
dashboard.addPage(TabPageGroup("tuning", "Tuning",
        TelemetryPage(), GraphPage())
        .activeTab("graph"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

## Try it without a robot

The FTCUtils repository has a desktop simulator: it runs the real
dashboard server on your computer with pretend OpModes, telemetry,
config, graphs, logcat, and log files, so you can check the pages
without a robot.

```text
bash tools/dashboard-sim/run.sh [port] [locked]
```

## Limits to know

- There is no field view and no auto-start.
- There is no login or password. Anyone on the same network who
  knows the address can open it — another reason it is a pit helper,
  not a match tool.

Next, learn how to [log messages]({{ '/docs/ftcutils/logging/' | relative_url }}) so you can see what the robot did.
