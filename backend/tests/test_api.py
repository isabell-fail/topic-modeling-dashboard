# tests/test_api.py

import types

import pytest

import main


class DummyPaginator:
    """Paginator mock that behaves like OpenAlex .paginate()."""

    def __init__(self, pages):
        self.pages = pages

    def __iter__(self):
        return iter(self.pages)

    def paginate(self, per_page=200):
        """Return self so chain: Works().search().paginate() works."""
        return self


class DummyWorks:
    """Fake Works class so tests do not call real OpenAlex."""
    def __init__(self, docs):
        self._docs = docs

    def search(self, query):
        # search() returns a paginator
        return DummyPaginator([self._docs])



@pytest.fixture
def fake_docs():
    return [
        {"abstract": "Deep learning for images."},
        {"title": "Fallback title when abstract missing."},
        {"abstract": "Topic modeling with LDA and BERTopic."},
    ]


def test_run_model_lda_path(monkeypatch, client, fake_docs):
    # Patch Works to return fake docs
    monkeypatch.setattr(main, "Works", lambda: DummyWorks(fake_docs))

    # Patch run_lda so we don't run heavy ML in this test
    def fake_run_lda(docs, num_topics=10, max_features=5000):
        topics = [
            {
                "id": 0,
                "words": [
                    {"word": "topic", "weight": 0.5},
                    {"word": "modeling", "weight": 0.3},
                ],
            }
        ]
        return topics, object(), None, None

    monkeypatch.setattr(main, "run_lda", fake_run_lda)

    # Patch evaluate_lda_quality to return deterministic metrics
    monkeypatch.setattr(
        main,
        "evaluate_lda_quality",
        lambda *args, **kwargs: {
            "coherence": 0.42,
            "diversity": 0.75,
            "sizes": [len(fake_docs)],
        },
    )

    payload = {
        "numTopics": 5,
        "maxDocs": 100,
        "searchQuery": "test query",
        "algorithm": "lda",
    }

    resp = client.post("/run-model", json=payload)
    assert resp.status_code == 200

    data = resp.json()
    assert data["status"] == "ok"
    assert data["algorithm"] == "lda"
    assert "topics" in data
    assert data["coherence"] == 0.42
    assert data["diversity"] == 0.75
    assert data["topic_sizes"] == [len(fake_docs)]


def test_run_model_bertopic_path(monkeypatch, client, fake_docs):
    monkeypatch.setattr(main, "Works", lambda: DummyWorks(fake_docs))

    # Fake BERTopic return values
    def fake_run_bertopic(docs):
        topics = [
            {
                "id": 0,
                "words": [
                    {"word": "bertopic", "weight": 0.6},
                    {"word": "topic", "weight": 0.4},
                ],
            }
        ]
        topic_model = object()
        doc_topics = [0 for _ in docs]
        embed_model = types.SimpleNamespace(encode=lambda x, **kwargs: x)
        return topics, topic_model, doc_topics, embed_model

    monkeypatch.setattr(main, "run_bertopic", fake_run_bertopic)

    # Fake metrics
    monkeypatch.setattr(
        main,
        "evaluate_bertopic_quality",
        lambda *args, **kwargs: {
            "coherence": 0.55,
            "diversity": 0.8,
            "topic_sizes": [len(fake_docs)],
            "embedding_coherence": 0.9,
        },
    )

    # Avoid heavy plot generation in this test
    monkeypatch.setattr(
        main,
        "generate_interactive_heatmap",
        lambda *args, **kwargs: "http://127.0.0.1:8000/static/fake_heatmap.html",
    )
    monkeypatch.setattr(
        main,
        "generate_bertopic_html_visualizations",
        lambda *args, **kwargs: {
            "intertopic_map_url": None,
            "umap_url": None,
            "hierarchy_url": None,
        },
    )
    monkeypatch.setattr(
        main,
        "generate_wordclouds_for_topics",
        lambda *args, **kwargs: ["http://127.0.0.1:8000/static/fake_wc.png"],
    )

    payload = {
        "numTopics": 5,
        "maxDocs": 100,
        "searchQuery": "test query",
        "algorithm": "bertopic",
    }

    resp = client.post("/run-model", json=payload)
    assert resp.status_code == 200

    data = resp.json()
    assert data["status"] == "ok"
    assert data["algorithm"] == "bertopic"
    assert "topics" in data
    assert data["coherence"] == 0.55
    assert data["diversity"] == 0.8
    assert data["embedding_coherence"] == 0.9
    assert data["topic_sizes"] == [len(fake_docs)]
    assert data["heatmap_url"].endswith("fake_heatmap.html")
