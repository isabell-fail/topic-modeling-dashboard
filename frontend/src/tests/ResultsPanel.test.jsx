import { render, screen } from "@testing-library/react";
import ResultsPanel from "../components/ResultsPanel";

test("shows loading UI when running", () => {
  render(<ResultsPanel isRunning={true} results={null} />);
  expect(screen.getByText("Model is running...")).toBeInTheDocument();
});

test("shows empty state when no results", () => {
  render(<ResultsPanel isRunning={false} results={null} />);
  expect(screen.getByText("No results yet. Run a model to see topics.")).toBeInTheDocument();
});

test("shows results tabs when results available", () => {
  const fakeResults = {
    topics: [{ id: 0, words: [{ word: "test", weight: 1 }] }],
    wordcloud_urls: [],
    coherence: 0.5,
    diversity: 0.7,
    embedding_coherence: null,
    topic_sizes: [5],
    heatmap_url: null,
    algorithm: "lda",
  };

  render(<ResultsPanel isRunning={false} results={fakeResults} />);

  expect(screen.getByText("Results")).toBeInTheDocument();
  expect(screen.getByText("Top Words")).toBeInTheDocument();
});
