---
layout: page
title: Writing documentation
description: Add pages, sections, and readable code examples.
eyebrow: Maintainers
permalink: /docs/authoring/
toc:
  - title: Pages and navigation
    anchor: pages-and-navigation
  - title: Code blocks
    anchor: code-blocks
  - title: Highlighting examples
    anchor: highlighting-examples
previous:
  title: Create an FTC library
  url: /docs/create-a-library/
---

## Pages and navigation

Write content in `docs/` using Markdown and the `page` layout. Give each page a stable `permalink` and a `toc` list in its front matter. The homepage cards, grouped sidebar, and library section links come from `_data/navigation.yml`; add or update those entries when adding a library.

Use ordinary Markdown `##` and `###` headings for sections and subsections. GitHub-flavored Markdown generates anchors from headings; make each heading match the corresponding table-of-contents `anchor`. For custom sections, capture Markdown content and include it:

{% raw %}
```liquid
{% capture section_content %}
Markdown **works** inside this section.
{% endcapture %}
{% include section.html title="Getting started" id="getting-started" content=section_content %}
{% include section.html title="Details" id="details" level=3 content=section_content %}
```
{% endraw %}

IDs must be unique on a page. Supply `id` explicitly for stable links; `level=3` creates a subsection, otherwise the component creates a level-two section.

## Code blocks

Use fenced Markdown for normal examples. Jekyll's Rouge highlighter renders them at build time, without JavaScript or a third-party CDN. Use `java`, `kotlin`, `groovy` for Groovy Gradle, `kotlin` for Kotlin Gradle, `toml` for `libs.versions.toml`, and `properties` for `gradle.properties`.

To add a filename or label, use the reusable code component:

{% raw %}
```liquid
{% capture example %}
public class Robot {
    public void start() {
        System.out.println("Ready");
    }
}
{% endcapture %}
{% include code.html title="Robot.java" language="java" code=example %}
```
{% endraw %}

The component accepts the same language names as fenced blocks. Keep examples short, runnable where practical, and specific about placeholders and the version they target.

On rendered pages, code blocks show a **Copy** button. Keep code in standard fenced Markdown or the `code.html` include so it receives syntax highlighting and copy support.

### Highlighting examples

These are illustrative syntax samples, not library installation instructions.

{% capture java_example %}public class Robot {
    public void start() {
        System.out.println("Ready");
    }
}{% endcapture %}
{% include code.html title="Robot.java" language="java" code=java_example %}

{% capture kotlin_example %}class Robot {
    fun start() {
        println("Ready")
    }
}{% endcapture %}
{% include code.html title="Robot.kt" language="kotlin" code=kotlin_example %}

Groovy Gradle:

```groovy
dependencies {
    implementation 'example.group:example-artifact:1.0'
}
```

Kotlin Gradle:

```kotlin
dependencies {
    implementation("example.group:example-artifact:1.0")
}
```

`libs.versions.toml`:

```toml
[versions]
example = "1.0"
```

`gradle.properties`:

```properties
org.gradle.parallel=true
```

{% capture section_example %}Use a stable ID when linking to a section from another page.{% endcapture %}
{% include section.html title="Reusable subsection example" id="reusable-subsection-example" level=3 content=section_example %}
