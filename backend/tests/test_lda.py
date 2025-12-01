from ml.lda_model import clean_text, run_lda, evaluate_lda_quality
from sklearn.feature_extraction.text import TfidfVectorizer


def test_clean_text_removes_urls_and_punctuation():
    raw = "Hello, World! Visit https://example.com now!!!"
    cleaned = clean_text(raw)
    assert "http" not in cleaned
    assert cleaned == "hello world visit now"


def test_run_lda_basic_output(sample_docs, monkeypatch):
    # Patch vectorizer to avoid min_df=5 pruning
    monkeypatch.setattr(
        "ml.lda_model.TfidfVectorizer",
        lambda **kwargs: TfidfVectorizer(
            stop_words=None, min_df=1, ngram_range=(1, 2), max_features=500
        ),
    )

    topics, lda_model, X, vectorizer = run_lda(
        sample_docs, num_topics=3, max_features=500
    )

    assert len(topics) == 3
    assert X.shape[0] == len(sample_docs)


def test_evaluate_lda_quality_returns_metrics(sample_docs, monkeypatch):
    monkeypatch.setattr(
        "ml.lda_model.TfidfVectorizer",
        lambda **kwargs: TfidfVectorizer(
            stop_words=None, min_df=1, ngram_range=(1, 2), max_features=500
        ),
    )

    topics, lda_model, X, vectorizer = run_lda(
        sample_docs, num_topics=3, max_features=500
    )

    metrics = evaluate_lda_quality(lda_model, X, sample_docs, vectorizer)
    assert "coherence" in metrics
    assert "diversity" in metrics
    assert "sizes" in metrics
