# 📊 Topic Modeling Dashboard

## Interactive Exploration of Scientific Topics using LDA and BERTopic

This project provides a **full-stack interactive environment** for exploring scientific literature using **Topic Modeling**.  
It integrates **FastAPI**, **React**, **TailwindCSS**, and advanced NLP models (LDA, BERTopic) to retrieve, analyze, and visualize topics extracted from **OpenAlex**.

---

## 🚀 Features

- **OpenAlex-based document retrieval** (query-driven search)
- **Two topic modeling pipelines**
  - LDA (scikit-learn + gensim)
  - BERTopic (UMAP + HDBSCAN + sentence transformers)
- **Interactive visualization suite**
  - Top-word bar charts
  - Word clouds
  - Topic quality metrics
  - Interactive Plotly heatmaps
  - BERTopic visualizations (UMAP, hierarchy, intertopic map)
- **Modern frontend**
  - React + Vite
  - TailwindCSS
  - Responsive layout
  - Tab-based navigation

---

## 📂 Project Structure

```text
project/
│
├── backend/
│   ├── main.py                      # FastAPI server
│   ├── static/                      # Generated word clouds and HTML visualizations
│   └── ml/
│       ├── lda_model.py             # LDA modeling + metrics
│       ├── bertopic_model.py        # BERTopic modeling + metrics
│       ├── interactive_heatmap.py   # Plotly heatmap generator
│       └── ...
│
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api/apiClient.js
    │   ├── components/
    │   │   ├── SettingsPanel.jsx
    │   │   ├── ResultsPanel.jsx
    │   │   ├── Tabs.jsx
    │   │   └── visualizations/
    │   │       ├── WordClouds.jsx
    │   │       ├── TopWordsChart.jsx
    │   │       ├── TopicQuality.jsx
    │   │       ├── IntertopicMap.jsx
    │   │       ├── UmapScatter.jsx
    │   │       ├── HierarchyTree.jsx
    │   │       └── InteractiveHeatmap.jsx
    │   └── index.css
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Installation

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Ensure NLTK stopwords are available:

```python
import nltk
nltk.download("stopwords")
```

Run the backend:

```bash
uvicorn main:app --reload
```

Backend will be available at:

```
http://127.0.0.1:8000
```

---

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at:

```
http://localhost:5173
```

---

## 🧠 Topic Modeling Pipelines

### LDA Pipeline
- TF–IDF vectorizer with bigrams  
- Configurable number of topics  
- Coherence measured using gensim  
- Topic diversity  
- Topic size counts  

### BERTopic Pipeline
- SentenceTransformer: `all-mpnet-base-v2`  
- Tuned UMAP dimensionality reduction  
- Tuned HDBSCAN clustering  
- Automatic topic reduction (nr_topics="auto")  
- Embedding coherence metric  
- Built-in BERTopic visualizations:
  - Intertopic distance map  
  - UMAP document projection  
  - Hierarchical clustering tree  

---

## 🖥 Visualizations

The dashboard generates the following views:

| Visualization | Description |
|--------------|-------------|
| **Top Words Chart** | Bar chart showing highest-weight terms per topic. |
| **Word Clouds** | PNG images created using Python's WordCloud library. |
| **Topic Quality** | Coherence, diversity, topic sizes, embedding coherence. |
| **Interactive Heatmap** | Topic–word weight matrix using Plotly. |
| **Intertopic Map** | BERTopic global topic distance view (HTML). |
| **UMAP Projection** | 2D projection of document embeddings. |
| **Hierarchy Tree** | Taxonomy-like structure of topic relationships. |

---

## 🔌 API Usage

### `POST /run-model`

```json
{
  "numTopics": 10,
  "algorithm": "lda",
  "maxDocs": 500,
  "searchQuery": "climate change"
}
```

Returns:

- topics with word weights  
- topic_sizes  
- coherence  
- diversity  
- embedding_coherence (when applicable)  
- URLs for PNG and HTML visualizations  

Example frontend usage:

```js
const response = await runModel({
  numTopics,
  algorithm,
  maxDocs,
  searchQuery
});
```

---

## 📚 References

### Topic Modeling
- Blei, Ng & Jordan — Latent Dirichlet Allocation (2003)  
- Grootendorst — BERTopic: Neural topic modeling with class-based TF–IDF (2022)  
- Reimers & Gurevych — Sentence-BERT (2019)  
- McInnes et al. — UMAP (2018), HDBSCAN (2017)  

### Data Source
- Priem, P. et al. — OpenAlex: A fully open index of scholarly papers  
