document.querySelectorAll(".documentation-switcher").forEach((select) => {
  select.addEventListener("change", () => {
    window.location.assign(select.value);
  });
});

const searchForm = document.querySelector(".site-search");
if (searchForm) {
  const input = searchForm.querySelector("input");
  const results = searchForm.querySelector(".search-results");
  const status = results.querySelector(".search-status");
  const matches = results.querySelector(".search-matches");
  let index;
  let timer;
  let revision = 0;

  function closeSearch() {
    revision++;
    clearTimeout(timer);
    results.hidden = true;
    input.setAttribute("aria-expanded", "false");
  }

  async function updateSearch() {
    const query = input.value.trim().toLowerCase();
    const request = ++revision;
    matches.replaceChildren();
    if (!query) {
      closeSearch();
      return;
    }
    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
    status.textContent = "Searching...";

    try {
      if (!index) {
        index = fetch(searchForm.dataset.indexUrl)
          .then((response) => {
            if (!response.ok) throw new Error("Search index unavailable");
            return response.json();
          })
          .then((entries) => entries.map((entry) => ({
            ...entry,
            searchTitle: entry.title.toLowerCase(),
            searchLibrary: entry.library.toLowerCase(),
            searchText: `${entry.title} ${entry.library} ${entry.description} ${entry.content}`.toLowerCase(),
          })))
          .catch((error) => {
            index = undefined;
            throw error;
          });
      }
      const entries = await index;
      if (request !== revision) return;
      const words = query.split(/\s+/);
      const found = entries.filter((entry) => words.every((word) => entry.searchText.includes(word)))
        .map((entry) => ({
          ...entry,
          score: (entry.searchTitle === query ? 100 : 0)
            + words.reduce((sum, word) => sum
              + (entry.searchTitle.includes(word) ? 10 : 0)
              + (entry.searchLibrary.includes(word) ? 3 : 0), 0),
        }))
        .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

      found.slice(0, 12).forEach((entry) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = entry.url;
        const title = document.createElement("strong");
        title.textContent = entry.title;
        const detail = document.createElement("span");
        detail.textContent = `${entry.library} — ${entry.description}`;
        link.append(title, detail);
        item.append(link);
        matches.append(item);
      });
      status.textContent = found.length
        ? `${found.length} result${found.length === 1 ? "" : "s"}${found.length > 12 ? " (showing 12)" : ""}`
        : "No matching pages.";
    } catch {
      if (request === revision) status.textContent = "Search unavailable. Please try again.";
    }
  }

  input.addEventListener("input", () => {
    revision++;
    clearTimeout(timer);
    matches.replaceChildren();
    if (!input.value.trim()) {
      closeSearch();
      return;
    }
    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
    status.textContent = "Searching...";
    timer = window.setTimeout(updateSearch, 150);
  });
  input.addEventListener("focus", () => {
    if (input.value.trim()) updateSearch();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && !results.hidden) {
      event.preventDefault();
      matches.querySelector("a")?.focus();
    }
  });
  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearTimeout(timer);
    await updateSearch();
    matches.querySelector("a")?.click();
  });
  searchForm.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      input.focus();
      closeSearch();
    }
  });
  searchForm.addEventListener("focusout", (event) => {
    if (!searchForm.contains(event.relatedTarget)) closeSearch();
  });
  document.addEventListener("click", (event) => {
    if (!searchForm.contains(event.target)) closeSearch();
  });
}

document.querySelectorAll("pre.highlight > code").forEach((code) => {
  const highlight = code.closest("div.highlight") || code.parentElement;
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
      await navigator.clipboard.writeText(code.textContent);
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

// Synced Java/Kotlin code tabs: switching one tab box switches every
// tab box on the page, and the choice is remembered across pages.
(() => {
  const groups = document.querySelectorAll(".code-tabs");
  if (!groups.length) return;
  const storageKey = "docs-code-lang";
  let saved = null;
  try {
    saved = window.localStorage.getItem(storageKey);
  } catch {
    saved = null;
  }
  const apply = (lang) => {
    groups.forEach((group) => {
      group.querySelectorAll(".code-tab").forEach((tab) => {
        const active = tab.dataset.codeLang === lang;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      group.querySelectorAll(".code-tab-panel").forEach((panel) => {
        panel.hidden = panel.dataset.codeLang !== lang;
      });
    });
  };
  apply(saved === "kotlin" ? "kotlin" : "java");
  groups.forEach((group) => {
    group.querySelectorAll(".code-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const lang = tab.dataset.codeLang;
        apply(lang);
        try {
          window.localStorage.setItem(storageKey, lang);
        } catch {
          // Storage unavailable; tabs still switch for this page.
        }
      });
    });
  });
})();
