"""
backend.py
==========

This module implements the FastAPI backend for the topic modeling dashboard.
It provides a REST API that retrieves documents from OpenAlex, runs LDA or
BERTopic models, computes topic quality metrics, generates visualizations
(heatmaps, word clouds, interactive BERTopic figures), and exposes them to
the React frontend.

Main Features
-------------
- Fetch documents from OpenAlex using pyalex.
- Run LDA or BERTopic with high-quality preprocessing and tuned parameters.
- Compute coherence, diversity, topic sizes, and embedding coherence (BERTopic).
- Generate and serve word clouds and interactive Plotly heatmaps.
- Export BERTopic UMAP, topic map, and hierarchy visualizations.
- Serve all generated files through FastAPI's static directory.

The primary entry point is the `/run-model` endpoint, which orchestrates:
    1. Data retrieval from OpenAlex.
    2. Topic modeling (LDA or BERTopic).
    3. Quality metric computation.
    4. Visualization generation.
    5. Response formatting for the frontend.

Dependencies
------------
- FastAPI for API structure
- pyalex for OpenAlex API access
- BERTopic, gensim, scikit-learn for modeling
- Plotly and wordcloud for visualizations
"""

from typing import Any, Dict, List, Optional
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from pyalex import Works
from wordcloud import WordCloud
import pyalex

from ml.interactive_heatmap import generate_interactive_heatmap
from ml.lda_model import run_lda, evaluate_lda_quality
from ml.bertopic_model import run_bertopic, evaluate_bertopic_quality

pyalex.config.email = "your-email@example.com"

STATIC_DIR = Path(__file__).parent / "static"
STATIC_DIR.mkdir(exist_ok=True)

app = FastAPI()

# Serve static visualization files to frontend
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Allow React frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root() -> Dict[str, str]:
    """Return a simple status message confirming that the backend is running."""
    return {"message": "FastAPI backend is running!"}


@app.post("/run-model")
def run_model(params: Dict[str, Any]) -> Dict[str, Any]:
    """
    Main modeling endpoint.

    This endpoint performs the complete modeling pipeline:
        - Fetch documents from OpenAlex
        - Run LDA or BERTopic
        - Compute topic quality metrics
        - Generate word clouds and heatmaps
        - Produce BERTopic HTML visualizations (if applicable)

    Parameters
    ----------
    params : dict
        Input configuration from the frontend, including:
        - numTopics : int
        - maxDocs : int
        - searchQuery : str
        - algorithm : {"lda", "bertopic"}

    Returns
    -------
    dict
        Structured model output containing topics, metrics, visualization URLs,
        and metadata for the frontend dashboard.
    """

    num_topics: int = params["numTopics"]
    max_docs: int = params["maxDocs"]
    search_query: str = params["searchQuery"]
    algorithm: str = params["algorithm"]

    # Fetch documents from OpenAlex
    works = Works().search(search_query).paginate(per_page=200)

    docs: List[str] = []
    for page in works:
        for item in page:
            abstract: Optional[str] = item.get("abstract") or item.get("title", "")
            docs.append(abstract)

        if len(docs) >= max_docs:
            docs = docs[:max_docs]
            break

    docs = docs[:max_docs]

    # Run modeling pipeline
    if algorithm == "bertopic":
        topics, topic_model, doc_topics, embedding_model = run_bertopic(docs)

        metrics = evaluate_bertopic_quality(
            topic_model=topic_model,
            docs=docs,
            doc_topics=doc_topics,
            embed_model=embedding_model,
        )

        wordcloud_urls = generate_wordclouds_for_topics(topics, prefix="bertopic")
        heatmap_url = generate_interactive_heatmap(topics, prefix="bertopic")
        viz_urls = generate_bertopic_html_visualizations(topic_model, docs)

    else:  # LDA
        topics, topic_model, X, vectorizer = run_lda(docs, num_topics=num_topics)

        metrics = evaluate_lda_quality(
            lda_model=topic_model,
            X=X,
            docs=docs,
            vectorizer=vectorizer,
        )

        wordcloud_urls = generate_wordclouds_for_topics(topics, prefix="lda")
        heatmap_url = generate_interactive_heatmap(topics, prefix="lda")

        viz_urls = {
            "intertopic_map_url": None,
            "umap_url": None,
            "hierarchy_url": None,
        }

    return {
        "status": "ok",
        "algorithm": algorithm,
        "topics": topics,
        "topic_sizes": metrics.get("topic_sizes") or metrics.get("sizes"),
        "coherence": metrics["coherence"],
        "diversity": metrics["diversity"],
        "embedding_coherence": metrics.get("embedding_coherence"),
        "wordcloud_urls": wordcloud_urls,
        "heatmap_url": heatmap_url,
        **viz_urls,
    }


def generate_wordclouds_for_topics(
        topics: List[Dict[str, Any]],
        prefix: str,
) -> List[str]:
    """
    Generate static word cloud PNG images for each topic.

    Parameters
    ----------
    topics : list of dict
        Each topic has fields {"id": int, "words": [{"word": ..., "weight": ...}]}.
    prefix : str
        Label used to differentiate LDA vs BERTopic outputs.

    Returns
    -------
    list of str
        URLs pointing to the saved word cloud images.
    """

    urls: List[str] = []

    for topic in topics:
        topic_id: int = topic["id"]
        weighted_words = topic["words"]
        if not weighted_words:
            continue

        frequencies = {
            item["word"]: float(item.get("weight", 1.0))
            for item in weighted_words
        }

        wc = WordCloud(width=800, height=600, background_color="white")
        wc.generate_from_frequencies(frequencies)

        filename = f"{prefix}_topic_{topic_id}.png"
        filepath = STATIC_DIR / filename
        wc.to_file(filepath)

        urls.append(f"http://127.0.0.1:8000/static/{filename}")

    return urls


def generate_bertopic_html_visualizations(
        topic_model: Any,
        docs: List[str],
) -> Dict[str, Optional[str]]:
    """
    Generate BERTopic's built-in interactive HTML visualizations:
        - Intertopic distance map
        - UMAP document embedding visualization
        - Topic hierarchy graph

    Parameters
    ----------
    topic_model : BERTopic
        Fitted BERTopic model.
    docs : list of str
        Original documents.

    Returns
    -------
    dict
        Keys:
            intertopic_map_url
            umap_url
            hierarchy_url
        Each value is a static-file URL or None if unavailable.
    """

    topic_info = topic_model.get_topic_info()
    num_topics = (topic_info["Topic"] != -1).sum()

    # Not enough data to justify visualizations
    if num_topics < 2 or len(docs) < 5:
        return {
            "intertopic_map_url": None,
            "umap_url": None,
            "hierarchy_url": None,
        }

    intertopic_path = STATIC_DIR / "bertopic_intertopic_map.html"
    umap_path = STATIC_DIR / "bertopic_umap.html"
    hierarchy_path = STATIC_DIR / "bertopic_hierarchy.html"

    viz = {
        "intertopic_map_url": None,
        "umap_url": None,
        "hierarchy_url": None,
    }

    try:
        topic_model.visualize_topics().write_html(intertopic_path)
        viz["intertopic_map_url"] = (
            "http://127.0.0.1:8000/static/bertopic_intertopic_map.html"
        )
    except Exception as e:
        print("ERROR generating intertopic map:", e)

    try:
        topic_model.visualize_documents(docs).write_html(umap_path)
        viz["umap_url"] = "http://127.0.0.1:8000/static/bertopic_umap.html"
    except Exception as e:
        print("ERROR generating UMAP scatter:", e)

    try:
        topic_model.visualize_hierarchy().write_html(hierarchy_path)
        viz["hierarchy_url"] = "http://127.0.0.1:8000/static/bertopic_hierarchy.html"
    except Exception as e:
        print("ERROR generating hierarchy:", e)

    return viz
