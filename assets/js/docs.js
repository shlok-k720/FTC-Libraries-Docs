document.querySelectorAll(".highlight").forEach((highlight) => {
  const example = highlight.closest(".code-example");
  let toolbar;

  if (example) {
    toolbar = example.querySelector(".code-title");
    if (!toolbar) {
      toolbar = document.createElement("div");
      toolbar.className = "code-title";
      example.prepend(toolbar);
    }
  } else {
    const frame = document.createElement("div");
    frame.className = "code-frame";
    highlight.before(frame);
    frame.append(highlight);
    toolbar = document.createElement("div");
    toolbar.className = "code-toolbar";
    frame.prepend(toolbar);
  }

  const button = document.createElement("button");
  button.className = "copy-button";
  button.type = "button";
  button.textContent = "Copy";
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(highlight.querySelector("code").textContent);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Copy unavailable";
    }
    window.setTimeout(() => {
      button.textContent = "Copy";
    }, 1800);
  });
  toolbar.append(button);
});
