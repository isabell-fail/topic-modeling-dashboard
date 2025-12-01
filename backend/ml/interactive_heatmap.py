"""
interactive_heatmap.py
======================

This module generates an interactive topic–word heatmap using Plotly.
It visualizes the relative importance of vocabulary terms across topics
produced by LDA or BERTopic and exports the result as a standalone HTML file.

The generated visualization supports zooming and hover inspection, and is stored
in FastAPI’s static directory so it can be directly embedded in the dashboard UI.

Functionality
-------------
- Builds a topic × word matrix from the unified topic format.
- Renders a Plotly heatmap with tooltips and a colorbar.
- Saves the heatmap as an HTML file (standalone, JS included via CDN).
"""

from typing import List, Dict, Any
from pathlib import Path

import pandas as pd
import plotly.graph_objects as go


# Type aliases
WordWeight = Dict[str, float]       # {"word": str, "weight": float}
TopicDict = Dict[str, Any]          # {"id": int, "words": List[WordWeight]}
TopicList = List[TopicDict]         # List of topics formatted for the frontend


STATIC_DIR = Path(__file__).parents[1] / "static"


def generate_interactive_heatmap(
    topics: TopicList,
    prefix: str = "heatmap"
) -> str:
    """
    Generate an interactive Plotly heatmap showing topic–word weights.

    The function performs the following steps:
        1. Extract the global vocabulary from all topics.
        2. Construct a topic × word weight matrix.
        3. Render a Plotly heatmap with hover information.
        4. Save the visualization to FastAPI’s static directory.

    Parameters
    ----------
    topics : TopicList
        List of topics in the unified backend/frontend format.
    prefix : str
        Prefix for naming the exported HTML file.

    Returns
    -------
    str
        URL to the saved interactive heatmap.
    """

    # Extract vocabulary
    all_words = sorted({w["word"] for t in topics for w in t["words"]})

    # Construct topic × word matrix
    matrix: List[List[float]] = []
    topic_labels: List[str] = []

    for topic in topics:
        topic_labels.append(f"Topic {topic['id']}")
        weights = {w: 0.0 for w in all_words}  # default zero
        for pair in topic["words"]:
            weights[pair["word"]] = pair["weight"]
        matrix.append([weights[w] for w in all_words])

    df = pd.DataFrame(matrix, index=topic_labels, columns=all_words)

    # Create Plotly heatmap
    fig = go.Figure(
        data=go.Heatmap(
            z=df.values,
            x=df.columns,
            y=df.index,
            colorscale="Viridis",
            colorbar=dict(title="Weight"),
            hovertemplate="<b>%{y}</b><br>Word: %{x}<br>Weight: %{z}<extra></extra>"
        )
    )

    fig.update_layout(
        width=1300,
        height=600,
        title="Topic–Word Weight Heatmap",
        xaxis=dict(tickangle=45),
        margin=dict(l=50, r=50, t=80, b=150),
    )

    # Write file
    filename = f"{prefix}_interactive_heatmap.html"
    filepath = STATIC_DIR / filename
    fig.write_html(filepath, include_plotlyjs="cdn")

    return f"http://127.0.0.1:8000/static/{filename}"
