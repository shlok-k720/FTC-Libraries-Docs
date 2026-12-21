---
layout: page
library: behavior-architectures
topic: dsl
permalink: /docs/behavior-architectures/dsl/
title: Auto scripts (DSL)
description: Write an autonomous routine as a readable script.
---

A script is an auto written top to bottom, like a list of instructions: do this, wait, do that. Blocks group steps together — run these at the same time, repeat these, give these a time limit. The whole script builds into one stream you schedule like any other.

## Step 1: Write the script

In an `ArchitecturalOpMode`, write and schedule it in `build()`:

{% capture java_code %}
scheduleStream(AutoScript.script(script -> script
        .timeout(2000, block -> block.parallel(inner -> inner
                .step(Streams.run(() -> robot.drive(0.5, 0, 0)))
                .step(Streams.startEnd(
                        () -> robot.setIntakePower(1.0),
                        () -> robot.setIntakePower(0)))))
        .runOnce(() -> robot.stopAll())
        .runOnce(() -> robot.openClaw())
        .waitMs(500)
        .runOnce(() -> robot.closeClaw())));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.dsl.autoScript
import com.rmsftc.cmd2.dsl.parallelBlock
import com.rmsftc.cmd2.dsl.timeoutBlock
import com.rmsftc.cmd2.frp.Streams

scheduleStream(autoScript {
    timeoutBlock(2000L) {
        parallelBlock {
            step(Streams.run({ robot.drive(0.5, 0.0, 0.0) }))
            step(Streams.startEnd({ robot.setIntakePower(1.0) }, { robot.setIntakePower(0.0) }))
        }
    }
    runOnce { robot.stopAll() }
    runOnce { robot.openClaw() }
    waitMs(500L)
    runOnce { robot.closeClaw() }
})
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

This drives forward while intaking for at most 2 seconds, stops, then scores.

## The blocks

- `step(stream)` — run one stream and wait for it to finish.
- `runOnce(() -> ...)` — do something once.
- `waitMs(500)` / `waitUntil(() -> ...)` — wait.
- `parallel { ... }` — run the block's steps at the same time.
- `race { ... }` — run together, stop when the first finishes.
- `timeout(2000) { ... }` — give the block a time limit.
- `repeatTimes(3) { ... }` / `repeatUntil(() -> done) { ... }` — repeat.
- `either(() -> condition, { ... }, { ... })` — pick a block by condition.

In Kotlin, the block forms have `Block` in their names: `parallelBlock { ... }`, `raceBlock { ... }`, `timeoutBlock(2000L) { ... }`, `deadlineBlock(...) { ... }`, `repeatUntilBlock({ ... }) { ... }`, and `eitherBlock({ ... }, { ... }, { ... })`. Use those, not the Java names — the Java forms put the steps in the wrong block when written with a Kotlin lambda.

## Your own verbs

The registry is where your robot's actions get names. Register each action once, as a method that takes the text arguments and returns a stream:

{% capture java_code %}
import com.rmsftc.cmd2.dsl.VerbRegistry;
import com.rmsftc.cmd2.frp.Stream;
import com.rmsftc.cmd2.frp.Streams;

private Stream<Boolean> driveFor(long millis, double power) {
    return Streams.run(() -> robot.drive(power, 0, 0))
            .withTimeout(millis)
            .andThen(Streams.runOnce(() -> robot.stopDrive()));
}

VerbRegistry verbs = new VerbRegistry()
        .register("drive", args -> driveFor(Long.parseLong(args[0]), 0.5))
        .register("score", args -> score());
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.dsl.VerbRegistry
import com.rmsftc.cmd2.frp.Stream
import com.rmsftc.cmd2.frp.Streams

fun driveFor(millis: Long, power: Double): Stream<Boolean> =
    Streams.run({ robot.drive(power, 0.0, 0.0) })
        .withTimeout(millis)
        .andThen(Streams.runOnce({ robot.stopDrive() }))

val verbs = VerbRegistry()
    .register("drive") { args -> driveFor(args[0].toLong(), 0.5) }
    .register("score") { score() }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Now `drive 2000` and `score` mean your actions, in text scripts and anywhere else verbs are used.

### Typed verbs: say what the argument is

The plain `register` above hands your code the raw text, so a typo like `drive fast` is only found when the script runs. If a verb takes one value, register it with its type instead:

{% capture java_code %}
VerbRegistry verbs = new VerbRegistry()
        .registerLong("drive", millis -> driveFor(millis, 0.5))
        .registerInt("spinup", rpm -> shooter.spinUpTo(rpm))
        .registerString("collect", where -> intake.collect(where))
        .registerNoArgs("score", () -> score());
{% endcapture %}
{% capture kotlin_code %}
val verbs = VerbRegistry()
    .registerLong("drive") { millis -> driveFor(millis, 0.5) }
    .registerInt("spinup") { rpm -> shooter.spinUpTo(rpm) }
    .registerString("collect") { where -> intake.collect(where) }
    .registerNoArgs("score") { score() }
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The choices are `registerInt` (whole number), `registerLong` (big whole number, like milliseconds), `registerDouble` (decimal number), `registerBoolean` (`true` or `false`), `registerString` (one word), and `registerNoArgs` (no argument). The checker below uses the type: `spinup fast` is reported as an error with its line number, before the script ever runs.

## Text scripts you can edit in the pit

You can also write the auto as plain text and change it without recompiling. Register your verbs once:

{% capture java_code %}
import com.rmsftc.cmd2.dsl.TextScript;
import com.rmsftc.cmd2.dsl.VerbRegistry;
import com.rmsftc.cmd2.frp.Stream;
import com.rmsftc.cmd2.frp.Streams;

VerbRegistry verbs = new VerbRegistry()
        .register("drive", args -> Streams.run(() -> robot.drive(0.5, 0, 0))
                .withTimeout(Long.parseLong(args[0])))
        .register("score", args -> Streams.runOnce(() -> robot.openClaw()));

Stream<Boolean> auto = TextScript.parse(verbs,
        "drive 2000\n" +
        "score\n" +
        "wait 500\n");
{% endcapture %}
{% capture kotlin_code %}
val verbs = VerbRegistry()
    .register("drive") { args -> Streams.run({ robot.drive(0.5, 0.0, 0.0) })
        .withTimeout(args[0].toLong()) }
    .register("score") { Streams.runOnce({ robot.openClaw() }) }

val auto = TextScript.parse(verbs, """
    drive 2000
    score
    wait 500
""".trimIndent())
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

One step per line. Lines starting with `#` are comments, and `'''` starts and ends a multiline comment (a comment over several lines, like Python). `parallel { }` and `repeat 3 { }` blocks work in text too, and `wait 500` waits 500 milliseconds.

Two things to know about text scripts:

- **Your verb code runs when the script is parsed, not when the step runs.** Parsing means turning the text into actions. Each verb is called once per step the script builds — a `repeat 3` block calls its verbs three times, building three copies. So a verb should only *build* the action (like `Streams.run(...)` above). Do not start a motor inside a verb; put that inside the stream it returns.
- **Text has fewer blocks than code.** There is no `race` and no `timeout` in text scripts, and no choosing by condition. If you need those, write that part in code with `autoScript` / `AutoScript` (Step 1 above), or make it a verb that returns a stream with a timeout already in it.

## Script files and editor setup

Save text autos as `.auto` files. One step per line, `#` line comments, `'''` multiline comments (like Python), `parallel { }`, `repeat N { }`, `wait <ms>`, and your verbs.

**VS Code:** the extension lives in the BehaviorArchitectures repository under `tools/vscode-auto/`. Copy that folder to `~/.vscode/extensions/behavior-architectures-auto`, reload VS Code, and `.auto` files get syntax highlighting, bracket matching, and snippets for `parallel`, `repeat`, and `wait`.

**IntelliJ / Android Studio:** exact steps:

1. Open Settings (Cmd+, on Mac, Ctrl+Alt+S on Windows/Linux) → **Editor** → **File Types**.

![Editor, File Types settings]({{ '/assets/img/file-types-list.png' | relative_url }})

2. Click **+** to add a file type. A "New File Type" dialog opens.

![New File Type dialog]({{ '/assets/img/new-file-type.png' | relative_url }})
3. **Name:** `BA Auto`. **Description:** anything, or leave it blank.
4. **Line comment:** `#`. Leave "Only at line start" unchecked, so a comment can follow a step on the same line.
5. Leave block comment, hex prefix, and number postfixes blank. Plain numbers highlight on their own; only fill number postfixes if your scripts use suffixes like `500ms` (then enter `ms`).
6. Check **Support paired braces** — blocks use `{ }`, and this gives you brace matching and auto-close. Leave paired brackets, paired parens, and string escapes unchecked.
7. **Keywords tab 1** (the built-in words), one per line: `parallel`, `repeat`, `wait`.
8. **Keywords tab 2** (optional): your own verb names, one per line — `drive`, `intake`, `score`, whatever your registry has. They get a different color from the built-ins.
9. Leave **Ignore case** unchecked, then click **OK**.
10. Back in the File Types list, select **BA Auto**, click **+** under "File name patterns", and add `*.auto`.

![File name pattern *.auto]({{ '/assets/img/auto-pattern.png' | relative_url }})

Now `.auto` files open with highlighting, comment toggling (Cmd+/), and brace matching. If a `.auto` file was already open, close and reopen it.

![A .auto file with highlighting]({{ '/assets/img/auto-highlighting.png' | relative_url }})

**Browser editor:** the [Auto Script Editor]({{ '/tools/script-editor.html' | relative_url }}) on this site has syntax highlighting, tab/auto-indent, brace auto-close, and verb completion (Ctrl+Space), checks your script as you type, and downloads it as a `.auto` file. Edit the verb list at the top to match your robot.

## Check a script without running it

`TextScript.check(verbs, text)` reads a script and returns a list of problems — unknown verbs, wrong argument types (`spinup fast` for a whole-number verb), missing numbers, unclosed blocks. Each problem names its line number. An empty list means the script is good. Nothing is built and no verb code runs.

{% capture java_code %}
import com.rmsftc.cmd2.dsl.TextScript;

for (String problem : TextScript.check(verbs, scriptText)) {
    telemetry.addLine(problem);
}
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.dsl.TextScript

for (problem in TextScript.check(verbs, scriptText)) {
    telemetry.addLine(problem)
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Run the checker over every `.auto` file in a unit test, so a typo fails the build instead of the match. `TextScript.parse` checks with the same rules first and throws an error naming the bad line, so a bad script never half-builds.

## Load a script from a file

`TextScript.parseFile(verbs, file)` reads a `.auto` file (UTF-8 text) and parses it, in one call:

{% capture java_code %}
import com.rmsftc.cmd2.dsl.TextScript;
import java.io.File;

Stream<Boolean> auto = TextScript.parseFile(verbs,
        new File("/sdcard/FIRST/auto.auto"));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.dsl.TextScript
import java.io.File

val auto = TextScript.parseFile(verbs, File("/sdcard/FIRST/auto.auto"))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

A file on the robot can be edited in the pit without recompiling. That is the point of text scripts.

## Load a script from assets

Assets are files packed inside your app. Put `auto.auto` in the `assets` folder of TeamCode, then read it like this. This works on API 24 (the oldest Android version FTC uses) — do not use `StandardCharsets` or `Files.readAllBytes`, which need a newer Android and crash on the robot.

{% capture java_code %}
import com.rmsftc.cmd2.dsl.TextScript;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

String scriptText;
try (InputStream in = hardwareMap.appContext.getAssets().open("auto.auto")) {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    byte[] buffer = new byte[4096];
    int read;
    while ((read = in.read(buffer)) != -1) {
        out.write(buffer, 0, read);
    }
    scriptText = out.toString("UTF-8");
}
Stream<Boolean> auto = TextScript.parse(verbs, scriptText);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.dsl.TextScript

val scriptText = hardwareMap.appContext.assets.open("auto.auto")
    .bufferedReader(Charsets.UTF_8).readText()
val auto = TextScript.parse(verbs, scriptText)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Step by step: open the asset as a stream of bytes, read all of it, turn the bytes into text using UTF-8, then parse the text. The Kotlin version does the same in two lines.

## Change the script language

If you do not like `#` comments or the word `parallel`, `ScriptSyntax.builder()` changes the characters and keywords:

{% capture java_code %}
import com.rmsftc.cmd2.dsl.ScriptSyntax;
import com.rmsftc.cmd2.dsl.TextScript;

ScriptSyntax syntax = ScriptSyntax.builder()
        .comment("//")
        .parallelKeyword("together")
        .repeatKeyword("again")
        .waitKeyword("pause")
        .build();
Stream<Boolean> auto = TextScript.parse(verbs, syntax, scriptText);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.dsl.ScriptSyntax
import com.rmsftc.cmd2.dsl.TextScript

val syntax = ScriptSyntax.builder()
    .comment("//")
    .parallelKeyword("together")
    .repeatKeyword("again")
    .waitKeyword("pause")
    .build()
val auto = TextScript.parse(verbs, syntax, scriptText)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`check` and `parseFile` take the same extra `syntax` argument. Most teams should keep the defaults, so scripts look the same everywhere.

## Make an editor page for your verbs

`ScriptEditor.html(verbs, scriptText)` builds one standalone HTML page — an editor with your verb names built in, highlighting, and the same checks as `check()` running as you type. Save the result as a file (for example `ScriptEditor.html`), open it in any browser, and it works with no server and no internet. Copy the finished script back into your code or `.auto` file.

{% capture java_code %}
import com.rmsftc.cmd2.dsl.ScriptEditor;

String html = ScriptEditor.html(verbs, currentScript);
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.cmd2.dsl.ScriptEditor

val html = ScriptEditor.html(verbs, currentScript)
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

Next: [Dataflow]({{ '/docs/behavior-architectures/dataflow/' | relative_url }}), for wiring sensor values through math and filters.
