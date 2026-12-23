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

## Start it

The smallest example starts the dashboard with its default pages:

{% capture java_code %}
import com.rmsftc.utils.ftc.dashboard.UtilDashboard;

import java.io.File;

UtilDashboard dashboard = UtilDashboard.create()
        .title("My Team")
        .logDirectory(new File("/sdcard/FIRST/logs"))
        .addDefaultPages()
        .start();

telemetry.addData("Dashboard", dashboard.url());
telemetry.update();

// ... when you are done:
dashboard.stop();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.dashboard.UtilDashboard
import java.io.File

val dashboard = UtilDashboard.create()
    .title("My Team")
    .logDirectory(File("/sdcard/FIRST/logs"))
    .addDefaultPages()
    .start()

telemetry.addData("Dashboard", dashboard.url())
telemetry.update()

// ... when you are done:
dashboard.stop()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Open the address it prints (it looks like `http://<robot-ip>:20373/`)
in a browser on the same network.

Where you start it matters:

- Started inside one OpMode, it is only reachable while that OpMode
  runs, and tuning edits reset on the next run.
- To init and start OpModes from the browser, start it once outside
  any single OpMode and leave it running.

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

These pages are not in the defaults; add the ones you use with `dashboard.addPage(...)`:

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

// In setup, after starting the dashboard:
dashboard.config().registerDouble("Shooter", "targetRpm",
        () -> targetRpm, value -> targetRpm = value, 0, 6000);
{% endcapture %}
{% capture kotlin_code %}
// @Volatile: the Config panel writes this from a server thread
// while your loop reads it.
@Volatile private var targetRpm = 3200.0

// In setup, after starting the dashboard:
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
.addPage(new LimelightPage())

// Your own OpenCV pipeline: push JPEG frames to it.
.addPage(new OpenCvCameraPage().fps(15).resolution(640, 480))
{% endcapture %}
{% capture kotlin_code %}
// Limelight feed (proxies http://172.29.0.1:5800/ by default):
.addPage(LimelightPage())

// Your own OpenCV pipeline: push JPEG frames to it.
.addPage(OpenCvCameraPage().fps(15).resolution(640, 480))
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

Add it next to the default pages with `.addPage(new BatteryPage())`
(Java) or `.addPage(BatteryPage())` (Kotlin). Each page gets its own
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
.addPage(new TabPageGroup("tuning", "Tuning",
        new TelemetryPage(), new GraphPage())
        .activeTab("graph"))
{% endcapture %}
{% capture kotlin_code %}
.addPage(TabPageGroup("tuning", "Tuning",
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
