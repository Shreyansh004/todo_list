(function () {
  "use strict";

  /** @typedef {{ id: string, text: string, done: boolean, entryNo: number }} Entry */

  /** @type {Entry[]} */
  let entries = [];
  let nextEntryNo = 1;
  let currentFilter = "all"; // all | open | done

  const form = document.getElementById("entry-form");
  const input = document.getElementById("entry-input");
  const nextNoLabel = document.getElementById("next-no");
  const list = document.getElementById("entries");
  const emptyState = document.getElementById("empty-state");
  const countOpen = document.getElementById("count-open");
  const countDone = document.getElementById("count-done");
  const clearDoneBtn = document.getElementById("clear-done");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const todayLabel = document.getElementById("today");

  function pad(n) {
    return String(n).padStart(3, "0");
  }

  function setToday() {
    const now = new Date();
    const opts = { weekday: "short", year: "numeric", month: "short", day: "2-digit" };
    todayLabel.textContent = now.toLocaleDateString(undefined, opts);
  }

  function updateNextNoLabel() {
    nextNoLabel.textContent = pad(nextEntryNo);
  }

  function makeId() {
    return "e" + Math.random().toString(36).slice(2, 10);
  }

  function addEntry(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    entries.push({
      id: makeId(),
      text: trimmed,
      done: false,
      entryNo: nextEntryNo,
    });

    nextEntryNo += 1;
    updateNextNoLabel();
    render();
  }

  function toggleEntry(id) {
    const entry = entries.find((e) => e.id === id);
    if (entry) entry.done = !entry.done;
    render();
  }

  function deleteEntry(id) {
    entries = entries.filter((e) => e.id !== id);
    render();
  }

  function clearDone() {
    entries = entries.filter((e) => !e.done);
    render();
  }

  function visibleEntries() {
    if (currentFilter === "open") return entries.filter((e) => !e.done);
    if (currentFilter === "done") return entries.filter((e) => e.done);
    return entries;
  }

  function render() {
    // tallies
    const openCount = entries.filter((e) => !e.done).length;
    const doneCount = entries.length - openCount;
    countOpen.textContent = openCount;
    countDone.textContent = doneCount;

    // list
    const rows = visibleEntries();
    list.innerHTML = "";

    if (entries.length === 0) {
      emptyState.classList.add("is-visible");
      emptyState.textContent = "The ledger is empty. Every account starts with a first entry.";
    } else if (rows.length === 0) {
      emptyState.classList.add("is-visible");
      emptyState.textContent =
        currentFilter === "open"
          ? "Nothing open — the books are balanced."
          : "Nothing settled yet.";
    } else {
      emptyState.classList.remove("is-visible");
    }

    const frag = document.createDocumentFragment();
    rows.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "entry-row" + (entry.done ? " is-done" : "");
      li.dataset.id = entry.id;

      li.innerHTML = `
        <span class="entry-row__no">${pad(entry.entryNo)}</span>
        <input
          type="checkbox"
          class="entry-row__stamp"
          ${entry.done ? "checked" : ""}
          aria-label="Mark '${escapeHtml(entry.text)}' as ${entry.done ? "open" : "settled"}"
        >
        <span class="entry-row__text">${escapeHtml(entry.text)}</span>
        <span class="entry-row__badge">Settled</span>
        <button class="entry-row__delete" aria-label="Delete '${escapeHtml(entry.text)}'">&times;</button>
      `;

      frag.appendChild(li);
    });
    list.appendChild(frag);
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // event delegation for row actions
  list.addEventListener("click", (e) => {
    const row = e.target.closest(".entry-row");
    if (!row) return;
    const id = row.dataset.id;

    if (e.target.matches(".entry-row__stamp")) {
      toggleEntry(id);
    } else if (e.target.matches(".entry-row__delete")) {
      deleteEntry(id);
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addEntry(input.value);
    input.value = "";
    input.focus();
  });

  clearDoneBtn.addEventListener("click", clearDone);

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  // seed with a few example entries so the ledger doesn't open empty
  function seed() {
    addEntry("Draft the weekly summary");
    addEntry("Reply to outstanding messages");
    entries[1].done = true;
  }

  setToday();
  seed();
  updateNextNoLabel();
  render();
})();
