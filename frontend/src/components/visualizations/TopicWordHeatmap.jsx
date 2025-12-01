import React, { useMemo } from "react";
import PropTypes from "prop-types";
import {
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Bar,
  Cell,
} from "recharts";

/**
 * colorScale
 * ----------
 * Maps a word-weight (0–1 normalized) to an RGB color.
 *
 * Creates a green-to-dark-green gradient.
 *
 * @param {number} value - Word weight
 * @returns {string} CSS RGB color value
 */
function colorScale(value) {
  const t = Math.min(1, Math.max(0, value));
  const green = Math.floor(255 - t * 200);
  return `rgb(${green}, 255, ${green})`;
}

/**
 * TopicWordHeatmap
 * ----------------
 * Displays a rectangular heatmap derived from topic-word weights.
 * Each topic is a horizontal row; each word is a vertical stacked bar.
 *
 * Props:
 * @param {Array} topics - List of topics from backend.
 *   Expected shape:
 *     [
 *       {
 *         id: number,
 *         words: [{ word: string, weight: number }]
 *       },
 *       ...
 *     ]
 */
export default function TopicWordHeatmap({ topics }) {
  if (!topics || topics.length === 0) {
    return (
      <p className="p-4 text-sm text-slate-500 dark:text-text-muted">
        No data for heatmap.
      </p>
    );
  }

  /**
   * Gather unique vocabulary across all topics
   */
  const words = useMemo(() => {
    const set = new Set();
    topics.forEach((t) => t.words.forEach((w) => set.add(w.word)));
    return Array.from(set);
  }, [topics]);

  /**
   * Create row data structure for Recharts
   */
  const data = useMemo(() => {
    return topics.map((topic) => {
      const row = { topicId: `Topic ${topic.id}` };

      topic.words.forEach(({ word, weight }) => {
        row[word] = weight;
      });

      return row;
    });
  }, [topics]);

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden p-4 bg-slate-50 dark:bg-bg-dark">
      <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-text-dark">
        Topic–Word Similarity Heatmap
      </h3>

      {/* Heatmap chart */}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            layout="vertical"
            margin={{ top: 20, right: 20, bottom: 20, left: 80 }}
          >
            {/* Y axis = topic labels */}
            <YAxis
              dataKey="topicId"
              type="category"
              width={80}
              tick={{ fill: "#475569" }}
            />

            {/* X-axis weights (hidden) */}
            <XAxis type="number" hide />

            <Tooltip
              contentStyle={{
                background: "white",
                border: "1px solid #e2e8f0",
                borderRadius: "6px",
                fontSize: "0.8rem",
              }}
            />

            {/* Render a stacked Bar for each word */}
            {words.map((word) => (
              <Bar
                key={word}
                dataKey={word}
                stackId="heatmap"
                barSize={20}
                isAnimationActive={false}
              >
                {data.map((row, i) => (
                  <Cell key={i} fill={colorScale(row[word] || 0)} />
                ))}
              </Bar>
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Word labels */}
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-text-muted">
        {words.map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
    </div>
  );
}

TopicWordHeatmap.propTypes = {
  topics: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      words: PropTypes.arrayOf(
        PropTypes.shape({
          word: PropTypes.string.isRequired,
          weight: PropTypes.number.isRequired,
        })
      ).isRequired,
    })
  ),
};
