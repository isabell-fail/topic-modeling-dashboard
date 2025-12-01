import PropTypes from "prop-types";

import Tabs from "./Tabs";
import TopWordsChart from "./visualizations/TopWordsChart";
import WordClouds from "./visualizations/WordClouds";
import IntertopicMap from "./visualizations/IntertopicMap";
import UmapScatter from "./visualizations/UmapScatter";
import HierarchyTree from "./visualizations/HierarchyTree";
import TopicQuality from "./visualizations/TopicQuality";
import InteractiveHeatmap from "./visualizations/InteractiveHeatmap";

/**
 * ResultsPanel
 * ============
 * Displays all visual outputs returned by the backend:
 * - Top words per topic
 * - Word clouds
 * - Topic quality metrics
 * - Topic–word heatmap
 * - (BERTopic-only) Intertopic distance map, UMAP scatter, hierarchical tree
 *
 * Behavior:
 * - If no results or model is still running, a placeholder panel is shown.
 * - Tabs are dynamically assembled depending on the selected model.
 *
 * Props:
 * @param {boolean} isRunning - Whether the backend is still computing results.
 * @param {object|null} results - Full result payload returned by `/run-model`.
 */
export default function ResultsPanel({ isRunning, results }) {
  const loadingOrEmpty = (
    <section className="flex flex-1 min-h-0 flex-col overflow-hidden px-6 py-4">
      <div className="flex-1 rounded-xl border border-dashed border-slate-200 bg-white/70 p-6 text-slate-500 dark:bg-bg-dark/40 dark:border-border-dark flex items-center justify-center">
        <p>
          {isRunning
            ? "Model is running..."
            : "No results yet. Run a model to see topics."}
        </p>
      </div>
    </section>
  );

  if (isRunning || !results) return loadingOrEmpty;
  const tabs = {
    "Top Words": <TopWordsChart topics={results.topics} />,
    "Word Clouds": <WordClouds images={results.wordcloud_urls || []} />,
    "Topic Quality": (
      <TopicQuality
        metrics={{
          coherence: results.coherence,
          diversity: results.diversity,
          embedding_coherence: results.embedding_coherence,
          topic_sizes: results.topic_sizes,
        }}
      />
    ),
    "Topic–Word Heatmap": results.heatmap_url ? (
      <InteractiveHeatmap url={results.heatmap_url} />
    ) : (
      <p className="text-sm text-slate-500 dark:text-text-muted p-4">
        Heatmap not available.
      </p>
    ),
  };

  if (results.algorithm === "bertopic") {
    tabs["Intertopic Distance Map"] = results.intertopic_map_url ? (
      <IntertopicMap url={results.intertopic_map_url} />
    ) : (
      <p className="text-sm text-slate-500 dark:text-text-muted p-4">
        Not enough data for map.
      </p>
    );

    tabs["UMAP Scatter Plot"] = results.umap_url ? (
      <UmapScatter url={results.umap_url} />
    ) : (
      <p className="text-sm text-slate-500 dark:text-text-muted p-4">
        Not enough data for scatter plot.
      </p>
    );

    tabs["Hierarchy"] = results.hierarchy_url ? (
      <HierarchyTree url={results.hierarchy_url} />
    ) : (
      <p className="text-sm text-slate-500 dark:text-text-muted p-4">
        Not enough data for hierarchy.
      </p>
    );
  }

  return (
    <section className="flex flex-1 min-h-0 flex-col overflow-hidden px-6 py-4">
      <h2 className="mb-4 text-xl font-semibold text-slate-800 dark:text-text-light">
        Results
      </h2>

      <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-border-dark bg-white dark:bg-panel-dark shadow-sm">
        <Tabs tabs={tabs} />
      </div>
    </section>
  );
}

ResultsPanel.propTypes = {
  isRunning: PropTypes.bool.isRequired,
  results: PropTypes.shape({
    algorithm: PropTypes.string,
    topics: PropTypes.array,
    wordcloud_urls: PropTypes.array,
    intertopic_map_url: PropTypes.string,
    umap_url: PropTypes.string,
    hierarchy_url: PropTypes.string,
    heatmap_url: PropTypes.string,
    coherence: PropTypes.number,
    diversity: PropTypes.number,
    embedding_coherence: PropTypes.number,
    topic_sizes: PropTypes.array,
  }),
};
