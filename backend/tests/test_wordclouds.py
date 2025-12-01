# tests/test_wordclouds.py

from pathlib import Path

from main import generate_wordclouds_for_topics, STATIC_DIR


def test_generate_wordclouds_for_topics_creates_pngs(sample_topics):
    urls = generate_wordclouds_for_topics(sample_topics, prefix="test_wc")

    # One URL per topic
    assert len(urls) == len(sample_topics)

    for url, topic in zip(urls, sample_topics):
        assert "http://127.0.0.1:8000/static/" in url
        assert url.endswith(".png")

        filename = url.split("/")[-1]
        filepath = STATIC_DIR / filename
        assert filepath.exists()
        assert filepath.is_file()
