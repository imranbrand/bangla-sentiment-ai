# BanglaSentiment AI

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20App-14b8a6?style=for-the-badge)](https://banglasentiment-ai.hatchable.site)
[![GitHub](https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github)](https://github.com/imranbrand/bangla-sentiment-ai)

**BanglaSentiment AI** is a browser-based multilingual sentiment analysis demo designed to explore sentiment in Bengali and English text. It uses a pretrained transformer model and presents a sentiment prediction with confidence and class-probability information.

> **Try it now:** [banglasentiment-ai.hatchable.site](https://banglasentiment-ai.hatchable.site)

## Highlights

- **Bengali and English input** — experiment with short text in either language.
- **Three sentiment classes** — positive, negative, and neutral, according to the model output.
- **Confidence information** — view the predicted class and available class-probability scores.
- **In-browser inference** — analysis runs in the browser after the model and runtime have loaded.
- **Responsive UI** — a dark interface designed for desktop and mobile screens.
- **Example inputs** — try sample text to explore the interface.
- **Bulk comment analysis** — analyze up to 30 newline-separated comments in one batch.
- **Sentiment summary** — compare Positive, Negative, and Neutral/Other totals and percentages.
- **CSV export** — download per-comment predictions and model scores for further review.

## Tech stack

- HTML5
- CSS3
- JavaScript (ES modules)
- [Transformers.js](https://huggingface.co/docs/transformers.js)
- Pretrained model: `Horizon-Labs/multilingual-sentiment-small`

## How it works

1. Open the live application.
2. Enter Bengali or English text, or choose an example.
3. Wait for the model to load on the first visit.
4. For one text, run the single-text analysis. For multiple comments, paste one comment per line in **Bulk comment analyzer** (up to 30 at a time).
5. Review the sentiment totals, percentages, and individual predictions. Export the batch as CSV if needed.

**First-load note:** The browser may need to download the model and runtime the first time you use the app. This can take time depending on your connection and device.

## Manual smoke test

A five-comment Bengali batch was run in the live interface to check that batch inference and result rendering work. The observed output was:

| Metric | Observed result |
|---|---:|
| Total comments | 5 |
| Positive | 3 (60%) |
| Negative | 2 (40%) |
| Neutral / Other | 0 (0%) |

The interface also displayed an individual prediction and score for each comment. These are **observed model outputs from one small manual test**, not ground-truth labels or an accuracy evaluation. In particular, a neutral-sounding delivery-status sentence was classified as Positive, illustrating why predictions should be reviewed.

## Run locally

The project is a static browser app. Because it uses JavaScript ES modules, serve it over HTTP instead of opening the HTML file directly.

From the repository root, run:

```bash
python -m http.server 8000
```

Then open:

[`http://localhost:8000/public/`](http://localhost:8000/public/)

## Project structure

```text
.
├── README.md
└── public/
    ├── app.js
    ├── index.html
    └── style.css
```

## Privacy

The app performs inference in the user's browser after the model has been downloaded. Text entered for analysis is not sent to this project's application server. The browser does retrieve the model and runtime from their configured hosting sources.

## Important limitations

This is an experimental learning and demonstration project, not a validated Bengali sentiment benchmark. The model card does not publish a Bengali-specific evaluation benchmark, so Bengali predictions may be inaccurate. A confidence score is not a guarantee that a prediction is correct.

## Project links

- **Live demo:** https://banglasentiment-ai.hatchable.site
- **Source code:** https://github.com/imranbrand/bangla-sentiment-ai
- **Developer portfolio:** https://imran-hasan-badhon-portfolio.onrender.com
- **LinkedIn:** https://www.linkedin.com/in/imran-hasan-b4a4921a7/

## Author

**Imran Hasan Badhon**

[GitHub](https://github.com/imranbrand) · [Portfolio](https://imran-hasan-badhon-portfolio.onrender.com) · [LinkedIn](https://www.linkedin.com/in/imran-hasan-b4a4921a7/)

---

If you find this project useful, consider giving the repository a ⭐ on GitHub.
