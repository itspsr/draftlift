const hooks = {
  story: { direct: "Here’s what happened.", warm: "I wanted to share a bit of the story behind this.", reflective: "Looking back, these are the details that stand out." },
  lesson: { direct: "Here are the main takeaways.", warm: "A few takeaways you might find useful:", reflective: "Here’s what I’m taking away from it:" },
  launch: { direct: "A quick project update:", warm: "I wanted to share what I’ve been working on:", reflective: "Here’s where the project stands today:" },
};

function buildDraft({ topic, notes, format, tone, question }) {
  const points = notes.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const body = format === "lesson" ? points.map(point => "• " + point).join("\n") : points.join("\n\n");
  return [topic.trim(), hooks[format][tone], body, question.trim()].filter(Boolean).join("\n\n");
}

if (typeof module !== "undefined") module.exports = { buildDraft };

if (typeof document !== "undefined") {
  const byId = id => document.getElementById(id);
  const form = byId("brief");
  const draft = byId("draft");
  const status = byId("status");
  const fields = ["topic", "notes", "format", "tone", "question"];

  function refreshEditor() {
    byId("count").textContent = draft.value.length.toLocaleString() + " characters";
    byId("copy").disabled = byId("download").disabled = !draft.value.trim();
  }

  for (const id of ["topic", "notes"]) {
    const field = byId(id);
    field.addEventListener("input", () => field.setCustomValidity(""));
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    for (const id of ["topic", "notes"]) {
      const field = byId(id);
      if (!field.value.trim()) {
        field.setCustomValidity("Enter text to generate a draft.");
        field.reportValidity();
        return;
      }
    }
    if (draft.value.trim() && !window.confirm("Replace the current draft?")) return;
    draft.value = buildDraft(Object.fromEntries(fields.map(id => [id, byId(id).value])));
    refreshEditor();
    status.textContent = "Draft ready to edit.";
    draft.focus();
  });

  byId("example").addEventListener("click", () => {
    if (fields.some(id => ["topic", "notes", "question"].includes(id) && byId(id).value.trim()) &&
        !window.confirm("Replace the current writing brief with an example?")) return;
    const example = {
      topic: "What a pricing case taught me about assumptions",
      notes: "Our group started with a single forecast for demand.\nWe compared three scenarios and found that small changes in demand affected the conclusion.\nI now write down the assumption that would change my decision before opening a spreadsheet.",
      format: "lesson",
      tone: "reflective",
      question: "How do you decide which assumption to test first?",
    };
    for (const id of fields) {
      byId(id).value = example[id];
      byId(id).setCustomValidity("");
    }
    byId("topic").focus();
  });

  draft.addEventListener("input", () => {
    refreshEditor();
    status.textContent = "";
  });

  byId("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = "Copied to clipboard.";
    } catch {
      draft.focus();
      draft.select();
      status.textContent = "Draft selected. Use your device’s Copy command.";
    }
  });

  byId("download").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([draft.value], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "linkedin-draft.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  refreshEditor();
}
