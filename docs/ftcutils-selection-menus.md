---
layout: page
library: ftcutils
topic: selection-menus
permalink: /docs/ftcutils/selection-menus/
title: Selection menus
description: Collect driver choices before autonomous begins.
---

The selection system (`com.rmsftc.utils.telemetry.selection`) is a question-and-answer menu: build questions and choices in the `telemetry` module, then give the questions to a `Prompter`. Highlighting an answer is not the same as confirming it. Read the collected answers after confirmation and define a default if the driver starts without completing the menu.

## Building a menu

```java
import com.rmsftc.utils.telemetry.SystemLogger;
import com.rmsftc.utils.telemetry.selection.Prompter;
import com.rmsftc.utils.telemetry.selection.Select;

import static com.rmsftc.utils.telemetry.selection.Select.a;
import static com.rmsftc.utils.telemetry.selection.Select.q;

Prompter prompter = Select.p(new SystemLogger())
        .prompt(q("Alliance", a("Red"), a("Blue")))
        .prompt(q("Start position", a("Garden"), a("Loading")));

// Answering programmatically (e.g. in a test):
prompter.highlight(1);          // move the highlight to "Blue", no answer yet
prompter.confirm();             // answer with the highlighted choice
prompter.select(0);             // answer the next question with choice 0
prompter.getAnswers();          // [Blue, Garden]
```

`Select` has short factories: `a(name)` makes an `AnswerChoice`, `q(name, defaultChoice, choices...)` makes a `Question`, `c(choice, others...)` makes a `Choices`, `p(logger)` makes a `Prompter`, and `prompt(logger, question)` makes a `Prompter` with one question already queued.

| Type | Behavior |
| --- | --- |
| `AnswerChoice` | One choice, with a public final `name`. |
| `Choices` | An ordered array of choices plus the current highlight index. `select(i)` moves the highlight (no bounds check — keep `i` in range); `getSelected()` returns the highlighted choice; `size()` returns the count; `getCurrentSelection()` returns the highlight index. |
| `Question` | A `name` plus its `Choices`. `new Question(name, defaultChoice, choices...)` starts the highlight at index `0` (the first choice is the default); `new Question(name, choices)` takes a prebuilt `Choices`. `getString()` renders the question and its choices as text. |
| `EnumChoices` | Builds choices from an enum class: one `AnswerChoice` per constant, in declaration order, highlight starting at `0`. `new EnumChoices(AllianceColor.class)` gives Red / Blue / Unknown. |

## `Prompter` — running the queue

`Prompter` runs a queue of `Question`s one at a time. Rendering is just `getString()` — the current question as text — and answering is programmatic.

| Method | Behavior |
| --- | --- |
| `new Prompter(logger, questions...)` / `prompt(question)` | Creates a prompter (optionally preloaded) / queues another question. `prompt` returns `this`, so calls chain. |
| `current()` | The question waiting for an answer, or `null` when finished. |
| `isFinished()` | True when every question has been answered. |
| `highlight(i)` | Moves the current question's selection highlight. No answer yet. |
| `select(i)` | Answers the current question with choice `i`, records the answer, and advances to the next question. Returns the chosen answer, or `null` if there was no question left. |
| `confirm()` | Answers the current question with its highlighted choice. Returns the answer, or `null` when finished. |
| `getAnswers()` | Answers given so far, in question order (an unmodifiable copy). |
| `getString()` | The current question rendered as text, or `""` when finished. |
| `log()` | Logs the current question through this prompter's logger; does nothing when finished. |
| `getDisplayFormat()` / `setDisplayFormat(format)` | The rendering format (default `DisplayFormat.instance`). |

`DisplayFormat` (`com.rmsftc.utils.telemetry.DisplayFormat`) controls how questions render to text: the strings placed before and after the question, between the question and its choices, and around each choice. `DisplayFormat.instance` is the plain-text format — the current choice is marked `"> "`, the choices are separated by a row of dashes. `DisplayFormat.HTML` renders the same structure as HTML (line breaks, a rule under the question, bold selection) for FTC Dashboard. Implement the interface for a custom format.

## `GamepadMenu` — driving the menu from a gamepad

`GamepadMenu` (`com.rmsftc.utils.ftc.telemetry.GamepadMenu`) integrates the prompter with the FTC gamepad. Test navigation and confirmation in initialization without running any mechanism.

```java
import com.rmsftc.utils.ftc.telemetry.GamepadMenu;

GamepadMenu menu = new GamepadMenu(prompter, gamepad1);
// once per loop during init:
menu.update();
if (menu.isFinished()) {
    List<AnswerChoice> answers = menu.getAnswers();
    // ... start autonomous with the picks
}
```

- **dpad up / down** move the selection highlight (wrapping around at the ends); **a** confirms the highlighted choice. Inputs are edge-detected, so holding a button moves once.
- `update()` renders the current question through the prompter's logger each loop — build the prompter with a `TelemetryLogger` to show the menu on the driver station / dashboard — and returns early (without re-rendering) once the menu is finished.
- `isFinished()` reports whether every question is answered; `getAnswers()` returns the picks.

**Pitfall: there is no built-in default answer.** If the driver starts autonomous without completing the menu, the unanswered questions simply have no answers — `getAnswers()` only holds what was confirmed. Decide your fallback (for example, the first choice of each question, which is where the highlight starts) before reading the answers.
