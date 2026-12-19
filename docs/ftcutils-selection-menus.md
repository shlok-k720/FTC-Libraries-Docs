---
layout: page
library: ftcutils
topic: selection-menus
permalink: /docs/ftcutils/selection-menus/
title: Selection menus
description: Ask the driver questions before autonomous starts.
---

A selection menu asks the driver questions before autonomous starts. For example: "Which alliance?" and "Where does the robot start?" The driver answers with the gamepad, and your code reads the answers.

## Step 1: Build the questions

Put this where you set up your OpMode:

{% capture java_code %}
import com.rmsftc.utils.telemetry.SystemTelemetryLogger;
import com.rmsftc.utils.telemetry.selection.Prompter;
import com.rmsftc.utils.telemetry.selection.Select;

import static com.rmsftc.utils.telemetry.selection.Select.a;
import static com.rmsftc.utils.telemetry.selection.Select.q;

Prompter prompter = Select.p(new SystemTelemetryLogger())
        .prompt(q("Alliance", a("Red"), a("Blue")))
        .prompt(q("Start position", a("Garden"), a("Loading")));
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.telemetry.SystemTelemetryLogger
import com.rmsftc.utils.telemetry.selection.Prompter
import com.rmsftc.utils.telemetry.selection.Select
import com.rmsftc.utils.telemetry.selection.Select.a
import com.rmsftc.utils.telemetry.selection.Select.q

val prompter = Select.p(SystemTelemetryLogger())
        .prompt(q("Alliance", a("Red"), a("Blue")))
        .prompt(q("Start position", a("Garden"), a("Loading")))
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`q(...)` makes a question. The first part is the question, the rest are the answers the driver can pick. `a(...)` makes one answer. The first answer in each question is highlighted to start with.

The logger is where the questions are shown. `SystemTelemetryLogger` prints them as plain text. To show the menu on the driver station or FTC Dashboard instead, build the prompter with an `FtcTelemetryLogger`. See [Telemetry logger]({{ '/docs/ftcutils/telemetry-logger/' | relative_url }}).

## Step 2: Let the driver answer

Connect the menu to the gamepad, then update it once per loop while the OpMode is in init — that is, after you press Init but before you press Start:

{% capture java_code %}
import com.rmsftc.utils.ftc.telemetry.GamepadMenu;

GamepadMenu menu = new GamepadMenu(prompter, gamepad1);

// once per loop during init:
menu.update();
{% endcapture %}
{% capture kotlin_code %}
import com.rmsftc.utils.ftc.telemetry.GamepadMenu

val menu = GamepadMenu(prompter, gamepad1)

// once per loop during init:
menu.update()
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

The driver uses **dpad up** and **dpad down** to move the highlight, and **a** to confirm the highlighted answer. Holding a button down only moves once, so the driver can tap through the choices.

## Step 3: Read the answers

{% capture java_code %}
if (menu.isFinished()) {
    List<AnswerChoice> answers = menu.getAnswers();
    // answers are in question order: [Alliance, Start position]
}
{% endcapture %}
{% capture kotlin_code %}
if (menu.isFinished()) {
    val answers: List<AnswerChoice> = menu.getAnswers()
    // answers are in question order: [Alliance, Start position]
}
{% endcapture %}
{% include code-tabs.html java=java_code kotlin=kotlin_code %}

`isFinished()` is true once every question has been answered. `getAnswers()` gives you the picks in the order you asked the questions.

## Common mistake

There is no built-in default answer. If the driver presses Start without answering, those questions simply have no answers, and `getAnswers()` will be shorter than you expect.

Decide what to do in that case before you read the answers. A common choice is to fall back to the first answer of each question, since that is the one highlighted at the start.

Next, learn how to [test your code without a robot]({{ '/docs/ftcutils/test-utils/' | relative_url }}).
