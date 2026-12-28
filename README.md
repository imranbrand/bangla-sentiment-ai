# BanglaSentiment AI

A browser-based multilingual sentiment analysis demo for Bengali and English text, powered by a pretrained transformer model.

**Live app:** https://banglasentiment-ai.hatchable.site  
**Developer:** [Imran Hasan Badhon](https://github.com/imranbrand)  
**Portfolio:** https://imran-hasan-badhon-portfolio.onrender.com

## Features

- Analyze Bengali and multilingual text.
- Predict positive, negative, or neutral sentiment (depending on the model output).
- Display confidence and class probability scores.
- Run inference in the user's browser with [Transformers.js](https://huggingface.co/docs/transformers.js).
- Responsive interface with example inputs.
- Text is processed locally in the browser after the model is downloaded; it is not sent to an application server by this app.

## Model

This project uses `Horizon-Labs/multilingual-sentiment-small` through Transformers.js.

The model card does not publish a Bengali-specific benchmark. Bengali predictions should therefore be treated as experimental and may be inaccurate. Model confidence is not a guarantee of correctness.

## Run locally

Because the app uses browser ES modules, serve the project with a local static HTTP server rather than opening the HTML file directly.

For example, with Python:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

The static app files are in `public/`. If serving this repository from its root, open `/public/` or configure your static host to use `public` as its publish directory.

## Project structure

```text
.
├── README.md
└── public
    ├── app.js
    ├── index.html
    └── style.css
```

## Privacy

Inference runs client-side after the model has downloaded. The entered text is not submitted to this project's server. The browser downloads the model and its runtime from their configured CDN/model sources.

## Disclaimer

For research and educational use. Predictions may be imperfect, especially for Bengali text where a language-specific benchmark is not published.

## Author

**Imran Hasan Badhon**  
[GitHub](https://github.com/imranbrand) · [Portfolio](https://imran-hasan-badhon-portfolio.onrender.com) · [LinkedIn](https://www.linkedin.com/in/imran-hasan-b4a4921a7/)
