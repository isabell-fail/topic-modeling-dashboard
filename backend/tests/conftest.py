# tests/conftest.py

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Make sure backend package is importable when running pytest from project root
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from main import app  # noqa: E402


@pytest.fixture(scope="session")
def client() -> TestClient:
    """FastAPI TestClient fixture for calling the API in integration tests."""
    return TestClient(app)


@pytest.fixture
def sample_docs():
    """Small synthetic document set used for LDA/BERTopic tests."""
    return [
        "Deep learning for image classification and computer vision.",
        "Topic modeling and latent Dirichlet allocation in NLP.",
        "Reinforcement learning and control.",
        "Gene expression analysis using deep neural networks.",
        "Probabilistic topic models for text mining.",
        "Neural networks for object detection.",
        "Bayesian inference in probabilistic models.",
        "Graph neural networks for social networks.",
    ]


@pytest.fixture
def sample_topics():
    """Toy topic structure (as returned to the frontend)."""
    return [
        {
            "id": 0,
            "words": [
                {"word": "topic", "weight": 0.4},
                {"word": "modeling", "weight": 0.3},
                {"word": "lda", "weight": 0.2},
            ],
        },
        {
            "id": 1,
            "words": [
                {"word": "neural", "weight": 0.5},
                {"word": "network", "weight": 0.3},
                {"word": "deep", "weight": 0.2},
            ],
        },
    ]
