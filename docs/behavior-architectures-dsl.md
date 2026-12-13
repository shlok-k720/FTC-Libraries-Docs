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

{% capture java_code %}
manager.scheduleStream(AutoScript.script(script -> script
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
manager.scheduleStream(autoScript {
    timeout(2000) {
        parallel {
            step(Streams.run({ robot.drive(0.5, 0.0, 0.0) }))
            step(Streams.startEnd({ robot.setIntakePower(1.0) }, { robot.setIntakePower(0.0) }))
        }
    }
    runOnce { robot.stopAll() }
    runOnce { robot.openClaw() }
    waitMs(500)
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

## Your own verbs

The registry is where your robot's actions get names. Register each action once, as a method that takes the text arguments and returns a stream:

{% capture java_code %}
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

## Text scripts you can edit in the pit

You can also write the auto as plain text and change it without recompiling. Register your verbs once:

{% capture java_code %}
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

One step per line. Lines starting with `#` are comments. `parallel { }` and `repeat 3 { }` blocks work in text too.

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

**Check scripts in tests:** run the checker over every `.auto` file in a unit test, so a typo fails the build instead of the match. (Checker and file parsing arrive in the next release.)

Next: [GOAP]({{ '/docs/behavior-architectures/goap/' | relative_url }}) if you want the auto to plan its own steps instead.
