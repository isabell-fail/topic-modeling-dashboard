"""
bertopic_model.py
=================

This module provides a high-quality, production-ready BERTopic pipeline for extracting,
evaluating, and analyzing latent topics from scientific text collections (e.g., OpenAlex
abstracts). It integrates transformer embeddings, dimensionality reduction, probabilistic
clustering, and coherence-based evaluation metrics into a streamlined workflow suitable
for visualization, analytics dashboards, and downstream research applications.

The primary entry point is `run_bertopic()`, which orchestrates:
    1. SentenceTransformer embeddings ("all-mpnet-base-v2")
    2. UMAP dimensionality reduction with tuned hyperparameters
    3. HDBSCAN clustering for stable topic discovery
    4. Topic representation using an enhanced CountVectorizer configuration
    5. Conversion of BERTopic topics into a JSON-friendly format

The companion function `evaluate_bertopic_quality()` computes a suite of topic quality
metrics including text coherence, topic diversity, topic sizes, and embedding-based
coherence measured via cosine similarity between word embeddings.

Key Features
------------
- Transformer-based semantic embeddings (all-mpnet-base-v2)
- Tuned UMAP + HDBSCAN pipeline for robust topic formation
- Automatic bigram extraction, stopword removal, and vocabulary pruning
- Unified JSON output of topics for frontend visualization
- Multiple evaluation metrics (c_v coherence, diversity, embedding coherence)
- Consistent embedding model usage for both training and evaluation

Dependencies
------------
- BERTopic
- sentence-transformers
- UMAP-learn
- HDBSCAN
- scikit-learn (CountVectorizer)
- gensim (coherence model)
- numpy

Main Functions
--------------
- `run_bertopic(docs)`
    → Executes the full BERTopic pipeline and returns topics in a frontend-friendly format.
- `evaluate_bertopic_quality(topic_model, docs, doc_topics, embed_model)`
    → Computes coherence, diversity, topic sizes, and embedding-based coherence.

Notes
-----
- Outlier topics (`Topic == -1`) are automatically excluded from the returned topic list.
- The same embedding model used by BERTopic is re-used for word-level embedding coherence.
"""

from typing import List, Dict, Tuple, Any

import numpy as np
from bertopic import BERTopic
from gensim.corpora import Dictionary
from gensim.models.coherencemodel import CoherenceModel
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim
from sklearn.feature_extraction.text import CountVectorizer
from umap import UMAP
import hdbscan

WordWeight = Dict[str, float]  # {"word": str, "weight": float}
TopicDict = Dict[str, Any]  # {"id": int, "words": List[WordWeight]}
TopicList = List[TopicDict]  # List of topics for the frontend
DocTopics = List[int]  # Topic assignment per document


def run_bertopic(docs: List[str]) -> Tuple[TopicList, BERTopic, DocTopics, SentenceTransformer]:
    """
    Executes a full BERTopic modeling pipeline with optimized components, including
    transformer embeddings, UMAP reduction, HDBSCAN clustering, and bigram-enhanced
    vectorization.

    Parameters
    ----------
    docs : list[str]
        List of raw text documents (e.g., OpenAlex abstracts or titles).

    Returns
    -------
    result_topics : list[dict]
        A list of topic dictionaries in frontend-friendly JSON format.
    topic_model : BERTopic
        The trained BERTopic model instance.
    doc_topics : list[int]
        Topic assignment for each document.
    embedding_model : SentenceTransformer
        The embedding model used during training.
    """

    embedding_model: SentenceTransformer = SentenceTransformer(
        "all-mpnet-base-v2",
        device="cpu",
    )

    umap_model: UMAP = UMAP(
        n_neighbors=15,
        n_components=5,
        min_dist=0.0,
        metric="cosine",
        random_state=42,
        low_memory=False,
    )

    hdbscan_model: hdbscan.HDBSCAN = hdbscan.HDBSCAN(
        min_cluster_size=10,
        min_samples=5,
        metric="euclidean",
        cluster_selection_epsilon=0.0,
        cluster_selection_method="eom",
        prediction_data=True,
    )

    vectorizer_model: CountVectorizer = CountVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        min_df=5,
        max_df=0.8,
    )

    topic_model: BERTopic = BERTopic(
        embedding_model=embedding_model,
        umap_model=umap_model,
        hdbscan_model=hdbscan_model,
        vectorizer_model=vectorizer_model,
        calculate_probabilities=False,
        nr_topics="auto",
        low_memory=False,
    )

    doc_topics, _ = topic_model.fit_transform(docs)

    topic_info = topic_model.get_topic_info()

    result_topics: TopicList = []
    for topic_id in topic_info["Topic"].tolist():
        if topic_id == -1:
            continue

        words_weights: List[WordWeight] = [
            {"word": w, "weight": float(s)}
            for w, s in topic_model.get_topic(topic_id)
        ]

        result_topics.append(
            {
                "id": int(topic_id),
                "words": words_weights,
            }
        )

    return result_topics, topic_model, list(doc_topics), embedding_model


def evaluate_bertopic_quality(
        topic_model: BERTopic,
        docs: List[str],
        doc_topics: DocTopics,
        embed_model: SentenceTransformer,
        num_words: int = 10,
) -> Dict[str, Any]:
    """
    Computes a suite of topic quality metrics for a fitted BERTopic model.

    Parameters
    ----------
    topic_model : BERTopic
        The trained BERTopic model.
    docs : list[str]
        Raw text documents used during model training.
    doc_topics : list[int]
        Topic assignment for each document.
    embed_model : SentenceTransformer
        The same model used inside BERTopic.
    num_words : int
        Number of top words to consider for coherence and similarity.

    Returns
    -------
    dict
        {
            "coherence": float,
            "diversity": float,
            "topic_sizes": list[int],
            "embedding_coherence": float
        }
    """

    # Tokenize
    tokenized_docs: List[List[str]] = [doc.lower().split() for doc in docs]

    dictionary: Dictionary = Dictionary(tokenized_docs)
    corpus = [dictionary.doc2bow(doc) for doc in tokenized_docs]

    topic_info = topic_model.get_topic_info()
    valid_topics: List[int] = topic_info[topic_info["Topic"] != -1]["Topic"].tolist()

    topic_words: List[List[str]] = []
    for topic_id in valid_topics:
        words = [w for w, _ in topic_model.get_topic(topic_id)[:num_words]]
        topic_words.append(words)

    # Coherence (c_v)
    cm = CoherenceModel(
        topics=topic_words,
        texts=tokenized_docs,
        dictionary=dictionary,
        corpus=corpus,
        coherence="c_v",
    )
    coherence: float = float(cm.get_coherence())

    # Diversity
    all_words = sum(topic_words, [])
    diversity: float = len(set(all_words)) / len(all_words) if all_words else 0.0

    # Topic sizes
    doc_topics_arr = np.array(doc_topics)
    topic_sizes: List[int] = [
        int(np.sum(doc_topics_arr == tid))
        for tid in valid_topics
    ]

    # Embedding coherence
    topic_emb_coherences: List[float] = []

    for words in topic_words:
        if len(words) < 2:
            continue

        word_embs = embed_model.encode(words, convert_to_tensor=True)
        sim_matrix = cos_sim(word_embs, word_embs).cpu().numpy()

        upper = sim_matrix[np.triu_indices(len(words), k=1)]
        if upper.size > 0:
            topic_emb_coherences.append(float(upper.mean()))

    embedding_coherence: float = (
        float(np.mean(topic_emb_coherences))
        if topic_emb_coherences else
        0.0
    )

    return {
        "coherence": coherence,
        "diversity": diversity,
        "topic_sizes": topic_sizes,
        "embedding_coherence": embedding_coherence,
    }
