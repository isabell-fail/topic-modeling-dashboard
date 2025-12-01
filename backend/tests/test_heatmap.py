# tests/test_heatmap.py

from pathlib import Path

from ml.interactive_heatmap import generate_interactive_heatmap, STATIC_DIR


def test_generate_interactive_heatmap_creates_html(sample_topics):
    url = generate_interactive_heatmap(sample_topics, prefix="test_heatmap")

    # URL should point to static endpoint
    assert "http://127.0.0.1:8000/static/" in url
    assert url.endswith(".html")

    # File should exist in STATIC_DIR
    filename = url.split("/")[-1]
    filepath = STATIC_DIR / filename
    assert filepath.exists()
    assert filepath.is_file()
