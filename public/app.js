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
  const MODEL = "Horizon-Labs/multilingual-sentiment-small";
  let classifierPromise;

  function getClassifier() {
    if (!classifierPromise) {
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      classifierPromise = pipeline("text-classification", MODEL, { dtype: "q8" });
    }
    return classifierPromise;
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
  function sentimentMeta(label) {
    if (label.includes("positive")) return { title: "Positive", icon: "☺", color: "#62e4d2" };
    if (label.includes("negative")) return { title: "Negative", icon: "☹", color: "#ff8c9b" };
    if (label.includes("neutral")) return { title: "Neutral", icon: "◉", color: "#a8b8d0" };
    return { title: label, icon: "✳", color: "#62e4d2" };
  }
  function render(output) {
    const scores = (Array.isArray(output) ? output : [output]).map(item => ({
      label: String(item.label || "unknown").toLowerCase(),
      score: Math.max(0, Math.min(1, Number(item.score) || 0))
    })).sort((a, b) => b.score - a.score);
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
})();