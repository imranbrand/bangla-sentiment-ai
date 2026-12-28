import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2";
(() => {
  const input = document.getElementById("text-input");
  const count = document.getElementById("char-count");
  const analyze = document.getElementById("analyze-btn");
  const clear = document.getElementById("clear-btn");
  const empty = document.getElementById("empty-state");
  const loading = document.getElementById("loading-state");
  const error = document.getElementById("error-state");
  const result = document.getElementById("result-content");
  const status = document.getElementById("status");
  const labelEl = document.getElementById("sentiment-label");
  const icon = document.getElementById("sentiment-icon");
  const confidence = document.getElementById("confidence-value");
  const bar = document.getElementById("confidence-bar");
  const probabilities = document.getElementById("probabilities");
  const foot = document.getElementById("result-foot");
  const bulkInput = document.getElementById("bulk-input");
  const bulkAnalyze = document.getElementById("bulk-analyze");
  const bulkClear = document.getElementById("bulk-clear");
  const bulkCount = document.getElementById("bulk-count");
  const bulkProgress = document.getElementById("bulk-progress");
  const bulkProgressText = document.getElementById("bulk-progress-text");
  const bulkError = document.getElementById("bulk-error");
  const bulkResults = document.getElementById("bulk-results");
  const exportCsv = document.getElementById("export-csv");
  const MODEL = "Horizon-Labs/multilingual-sentiment-small";
  const MAX_BULK_COMMENTS = 30;
  let classifierPromise;
  let latestBulkResults = [];

  function getClassifier() {
    if (!classifierPromise) {
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      classifierPromise = pipeline("text-classification", MODEL, { dtype: "q8" });
    }
    return classifierPromise;
  }
  function getScores(output) {
    return (Array.isArray(output) ? output : [output]).map(item => ({
      label: String(item.label || "unknown").toLowerCase(),
      score: Math.max(0, Math.min(1, Number(item.score) || 0))
    })).sort((a, b) => b.score - a.score);
  }
  function sentimentMeta(label) {
    if (label.includes("positive")) return { title: "Positive", icon: "☺", color: "#62e4d2", key: "positive" };
    if (label.includes("negative")) return { title: "Negative", icon: "☹", color: "#ff8c9b", key: "negative" };
    if (label.includes("neutral")) return { title: "Neutral", icon: "◉", color: "#a8b8d0", key: "neutral" };
    return { title: label, icon: "✳", color: "#a8b8d0", key: "other" };
  }
  input.addEventListener("input", () => count.textContent = input.value.length + " / 1200");
  document.querySelectorAll(".example").forEach(button => button.addEventListener("click", () => {
    input.value = button.dataset.text || "";
    input.dispatchEvent(new Event("input"));
    input.focus();
  }));
  clear.addEventListener("click", () => {
    input.value = "";
    input.dispatchEvent(new Event("input"));
    reset();
  });
  function reset() {
    empty.hidden = false;
    loading.hidden = true;
    error.hidden = true;
    result.hidden = true;
    status.textContent = "WAITING";
  }
  function showError(message) {
    empty.hidden = true;
    loading.hidden = true;
    result.hidden = true;
    error.hidden = false;
    error.textContent = message;
    status.textContent = "ERROR";
  }
  function render(output) {
    const scores = getScores(output);
    if (!scores.length) throw new Error("The model returned no prediction.");
    const meta = sentimentMeta(scores[0].label);
    const pct = Math.round(scores[0].score * 100);
    empty.hidden = true;
    loading.hidden = true;
    error.hidden = true;
    result.hidden = false;
    status.textContent = "COMPLETE";
    labelEl.textContent = meta.title;
    labelEl.style.color = meta.color;
    icon.textContent = meta.icon;
    icon.style.color = meta.color;
    icon.style.background = meta.color + "20";
    confidence.textContent = pct + "%";
    bar.style.width = pct + "%";
    probabilities.innerHTML = "";
    scores.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "prob-row" + (index === 0 ? " top" : "");
      const name = document.createElement("span");
      name.textContent = item.label;
      const track = document.createElement("div");
      track.className = "prob-track";
      const fill = document.createElement("span");
      fill.style.width = Math.round(item.score * 100) + "%";
      track.appendChild(fill);
      const value = document.createElement("b");
      value.textContent = Math.round(item.score * 100) + "%";
      row.append(name, track, value);
      probabilities.appendChild(row);
    });
    foot.textContent = MODEL + " · Runs locally in your browser after model download. Predictions may be imperfect.";
  }

  analyze.addEventListener("click", async () => {
    const text = input.value.trim();
    if (!text) { input.focus(); showError("Please enter a sentence or choose one of the examples first."); return; }
    analyze.disabled = true;
    analyze.querySelector("span").textContent = "Loading model…";
    empty.hidden = true;
    result.hidden = true;
    error.hidden = true;
    loading.hidden = false;
    status.textContent = "LOADING";
    const loadingText = loading.querySelector("p");
    loadingText.textContent = "Downloading the multilingual model on first use. It may take a few minutes; later runs use browser cache.";
    try {
      const classifier = await getClassifier();
      status.textContent = "RUNNING";
      analyze.querySelector("span").textContent = "Analyzing…";
      loadingText.textContent = "Running transformer inference locally in your browser…";
      const output = await classifier(text, { top_k: null });
      render(output);
    } catch (err) {
      showError("Could not load or run the ML model. Check your connection and try again. " + (err?.message || ""));
    } finally {
      analyze.disabled = false;
      analyze.querySelector("span").textContent = "Analyze sentiment";
    }
  });

  function updateBulkCount() {
    const lines = bulkInput.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    bulkCount.textContent = lines.length + " comments · " + bulkInput.value.length.toLocaleString() + " / 12,000 characters · max " + MAX_BULK_COMMENTS;
  }
  bulkInput.addEventListener("input", updateBulkCount);
  bulkClear.addEventListener("click", () => {
    bulkInput.value = "";
    updateBulkCount();
    latestBulkResults = [];
    bulkResults.hidden = true;
    bulkError.hidden = true;
    exportCsv.disabled = true;
  });
  function showBulkError(message) {
    bulkError.textContent = message;
    bulkError.hidden = false;
  }
  function percent(n, total) {
    return total ? Math.round(n / total * 100) : 0;
  }
  function renderBulk(rows) {
    latestBulkResults = rows;
    const total = rows.length;
    const counts = { positive: 0, negative: 0, neutral: 0 };
    rows.forEach(row => {
      const key = sentimentMeta(row.label).key;
      if (key === "positive" || key === "negative" || key === "neutral") counts[key]++;
    });
    const other = total - counts.positive - counts.negative - counts.neutral;
    document.getElementById("bulk-total").textContent = total;
    document.getElementById("bulk-positive").textContent = counts.positive + " · " + percent(counts.positive, total) + "%";
    document.getElementById("bulk-negative").textContent = counts.negative + " · " + percent(counts.negative, total) + "%";
    document.getElementById("bulk-neutral").textContent = (counts.neutral + other) + " · " + percent(counts.neutral + other, total) + "%";
    document.getElementById("bulk-positive-bar").style.width = percent(counts.positive, total) + "%";
    document.getElementById("bulk-negative-bar").style.width = percent(counts.negative, total) + "%";
    document.getElementById("bulk-neutral-bar").style.width = percent(counts.neutral + other, total) + "%";
    const tbody = document.getElementById("bulk-rows");
    tbody.innerHTML = "";
    rows.forEach(row => {
      const tr = document.createElement("tr");
      const comment = document.createElement("td");
      comment.className = "comment-cell";
      comment.textContent = row.text;
      const prediction = document.createElement("td");
      const meta = sentimentMeta(row.label);
      const pill = document.createElement("span");
      pill.className = "sentiment-pill " + meta.key;
      pill.textContent = meta.title;
      prediction.appendChild(pill);
      const score = document.createElement("td");
      score.textContent = Math.round(row.score * 100) + "%";
      tr.append(comment, prediction, score);
      tbody.appendChild(tr);
    });
    bulkResults.hidden = false;
    exportCsv.disabled = false;
  }
  bulkAnalyze.addEventListener("click", async () => {
    const comments = bulkInput.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!comments.length) { showBulkError("প্রথমে প্রতি লাইনে একটি করে কমেন্ট লিখুন।"); return; }
    if (comments.length > MAX_BULK_COMMENTS) { showBulkError("একবারে সর্বোচ্চ " + MAX_BULK_COMMENTS + "টি কমেন্ট বিশ্লেষণ করা যাবে।"); return; }
    bulkError.hidden = true;
    bulkResults.hidden = true;
    bulkProgress.hidden = false;
    bulkAnalyze.disabled = true;
    exportCsv.disabled = true;
    bulkAnalyze.querySelector("span").textContent = "Analyzing…";
    try {
      bulkProgressText.textContent = "Loading multilingual model…";
      const classifier = await getClassifier();
      const rows = [];
      for (let i = 0; i < comments.length; i++) {
        bulkProgressText.textContent = "Analyzing comment " + (i + 1) + " of " + comments.length + "…";
        const output = await classifier(comments[i], { top_k: null });
        const scores = getScores(output);
        if (!scores.length) throw new Error("No prediction returned for comment " + (i + 1));
        rows.push({ text: comments[i], label: scores[0].label, score: scores[0].score });
        if (i % 3 === 2) await new Promise(resolve => setTimeout(resolve, 0));
      }
      renderBulk(rows);
    } catch (err) {
      showBulkError("Could not complete batch analysis. Check your connection and try again. " + (err?.message || ""));
    } finally {
      bulkProgress.hidden = true;
      bulkAnalyze.disabled = false;
      bulkAnalyze.querySelector("span").textContent = "Analyze all comments";
    }
  });
  function csvCell(value) {
    return '"' + String(value).replace(/"/g, '""') + '"';
  }
  exportCsv.addEventListener("click", () => {
    if (!latestBulkResults.length) return;
    const lines = [["Comment", "Predicted sentiment", "Model score (%)"].map(csvCell).join(",")];
    latestBulkResults.forEach(row => lines.push([
      csvCell(row.text), csvCell(sentimentMeta(row.label).title), csvCell((row.score * 100).toFixed(1))
    ].join(",")));
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "banglasentiment-results.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
  updateBulkCount();
})();