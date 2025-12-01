"""
lda_model.py
============

This module implements a high-quality Latent Dirichlet Allocation (LDA) pipeline for
extracting topics from collections of scientific text (e.g., OpenAlex abstracts).
It combines preprocessing, TF–IDF vectorization, bigram extraction, and optimized
LDA hyperparameters to produce stable, interpretable topic distributions suitable
for visualization and downstream analytics.

Two primary functions are provided:

1. `run_lda()`
    Executes the full LDA modeling pipeline:
        - Text cleaning
        - Stopword filtering
        - TF–IDF vectorization with bigrams
        - LDA modeling with tuned priors
        - Extraction of weighted top words for each topic

2. `evaluate_lda_quality()`
    Computes:
        - Coherence score (c_v)
        - Topic diversity
        - Topic sizes (dominant-topic counts across documents)

All outputs are structured in a JSON-friendly format for integration with the
frontend dashboard.

Key Features
------------
- TF–IDF vectorization with (1–2)-gram support
- Domain-informed stopword expansion
- Tuned LDA hyperparameters (low α/η priors for sharper topics)
- Automatic extraction of top-weighted words
- Clean, typed, modular design matching the BERTopic pipeline

Dependencies
------------
- gensim
- scikit-learn
- nltk stopword corpus
- numpy
- re (regex-based cleaning)

Notes
-----
- This implementation uses TF–IDF as input to LDA, which can sharpen topic-word
  distributions but differs from traditional count-based LDA. This is intentional
  for interpretability in scientific text.
"""

from typing import List, Dict, Tuple, Any
import re
import numpy as np

from gensim.corpora import Dictionary
from gensim.models.coherencemodel import CoherenceModel
from sklearn.decomposition import LatentDirichletAllocation
from sklearn.feature_extraction.text import TfidfVectorizer
from nltk.corpus import stopwords

WordWeight = Dict[str, float]  # {"word": str, "weight": float}
TopicDict = Dict[str, Any]  # {"id": int, "words": List[WordWeight]}
TopicList = List[TopicDict]  # List of topics for the frontend


def clean_text(text: str) -> str:
    """
    Lowercase-cleaner for LDA preprocessing.

    Performs:
    - Lowercasing
    - URL removal
    - Removing non-alphabetic characters
    - Whitespace normalization

    Parameters
    ----------
    text : str
        A raw document string.

    Returns
    -------
    str
        Cleaned document.
    """
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", "", text)
    text = re.sub(r"[^a-zA-Z\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def run_lda(
        docs: List[str],
        num_topics: int = 10,
        max_features: int = 5000,
) -> Tuple[TopicList, LatentDirichletAllocation, Any, TfidfVectorizer]:
    """
    Executes a tuned LDA topic modeling pipeline with TF–IDF vectorization
    and bigram extraction.

    The pipeline includes:
        - Text cleaning (lowercasing, URL removal, regex filtering)
        - NLTK stopword filtering + scientific-text stopword expansion
        - TF–IDF vectorizer with bigrams and pruning
        - Latent Dirichlet Allocation with tuned priors
        - Extraction of weighted top words (10 per topic)

    Parameters
    ----------
    docs : list[str]
        Raw text documents.
    num_topics : int
        Number of LDA topics to extract.
    max_features : int
        Maximum vocabulary size for TF–IDF.

    Returns
    -------
    topics : list[dict]
        Topic list formatted for JSON / frontend visualization.
    lda_model : LatentDirichletAllocation
        The trained LDA model.
    X : sparse matrix
        Document–term TF–IDF matrix.
    vectorizer : TfidfVectorizer
        The fitted TF–IDF vectorizer.
    """

    cleaned_docs: List[str] = [clean_text(d) for d in docs]

    stop_words = set(stopwords.words("english"))
    stop_words.update(
        [
            "study", "paper", "approach", "method", "result",
            "analysis", "data", "new", "using", "use",
        ]
    )

    vectorizer = TfidfVectorizer(
        stop_words=list(stop_words),
        max_features=max_features,
        ngram_range=(1, 2),
        min_df=5,
    )

    X = vectorizer.fit_transform(cleaned_docs)
    feature_names = vectorizer.get_feature_names_out()

    lda_model = LatentDirichletAllocation(
        n_components=num_topics,
        learning_method="online",
        max_iter=20,
        doc_topic_prior=0.1,  # α
        topic_word_prior=0.01,  # η
        random_state=42,
    )
    lda_model.fit(X)

    topics: TopicList = []
    for topic_idx, topic_vec in enumerate(lda_model.components_):
        top_indices = topic_vec.argsort()[-10:][::-1]

        topics.append(
            {
                "id": topic_idx,
                "words": [
                    {
                        "word": feature_names[i],
                        "weight": float(topic_vec[i]),
                    }
                    for i in top_indices
                ],
            }
        )

    return topics, lda_model, X, vectorizer


def evaluate_lda_quality(
        lda_model: LatentDirichletAllocation,
        X: Any,
        docs: List[str],
        vectorizer: TfidfVectorizer,
        num_words: int = 10,
) -> Dict[str, Any]:
    """
    Computes quality metrics for an LDA topic model:

    Metrics:
        - **Coherence (c_v)**: semantic similarity among top words
        - **Topic diversity**: fraction of unique words across topics
        - **Topic sizes**: dominance counts for each topic

    Parameters
    ----------
    lda_model : LatentDirichletAllocation
        The trained LDA model.
    X : sparse matrix
        TF–IDF matrix used to fit the model.
    docs : list[str]
        Text documents (cleaned or raw; tokenized internally).
    vectorizer : TfidfVectorizer
        Vectorizer used to derive `feature_names`.
    num_words : int
        Number of top words used in coherence calculation.

    Returns
    -------
    dict
        {
            "coherence": float,
            "diversity": float,
            "sizes": list[int]
        }
    """

    tokenized_docs: List[List[str]] = [doc.lower().split() for doc in docs]

    dictionary = Dictionary(tokenized_docs)
    corpus = [dictionary.doc2bow(doc) for doc in tokenized_docs]

    feature_names = vectorizer.get_feature_names_out()

    lda_topics: List[List[str]] = []
    for topic in lda_model.components_:
        top_indices = topic.argsort()[-num_words:][::-1]
        lda_topics.append([feature_names[i] for i in top_indices])

    # Coherence
    cm = CoherenceModel(
        topics=lda_topics,
        texts=tokenized_docs,
        dictionary=dictionary,
        corpus=corpus,
        coherence="c_v",
    )
    coherence = float(cm.get_coherence())

    # Diversity
    all_words_flat = sum(lda_topics, [])
    diversity = (
        len(set(all_words_flat)) / len(all_words_flat)
        if all_words_flat else 0.0
    )

    # Topic sizes (dominant topic per document)
    doc_topics = lda_model.transform(X).argmax(axis=1)
    topic_sizes = [
        int(np.sum(doc_topics == k))
        for k in range(lda_model.n_components)
    ]

    return {
        "coherence": coherence,
        "diversity": diversity,
        "sizes": topic_sizes,
    }
