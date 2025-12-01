import React, { useState, useMemo } from "react";
import PropTypes from "prop-types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/**
 * TopWordsChart
 * =============
 * Displays the top weighted words for a selected topic using a vertical bar chart.
 *
 * The user can scroll through topics via a bottom slider. For each topic, the
 * corresponding word-weight pairs are rendered as bars showing relative importance.
 *
 * Props:
 * @param {Array} topics - List of topic objects from the backend in the form:
 *    [
 *      {
 *        id: number,
 *        words: [{ word: string, weight: number }]
 *      },
 *      ...
 *    ]
 *
 * Behavior:
 * ---------
 * - If no topics are available, a fallback message is shown.
 * - A slider lets the user choose between topic indices.
 * - Chart re-renders efficiently using `useMemo`.
 */
export default function TopWordsChart({ topics }) {
  const [activeTopic, setActiveTopic] = useState(0);

  if (!topics || topics.length === 0) {
    return (
      <p className="p-4 text-sm text-slate-500 dark:text-text-muted">
        No topics available.
      </p>
    );
  }

  /**
   * Compute chart-friendly data for the selected topic
   */
  const chartData = useMemo(() => {
    return topics[activeTopic].words.map(({ word, weight }) => ({
      word,
      weight,
    }));
  }, [activeTopic, topics]);

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
      {/* Chart area */}
      <div className="flex flex-1 min-h-0 items-center justify-center overflow-hidden bg-slate-50 dark:bg-bg-dark p-4">
        <div className="h-full w-full rounded-lg border border-slate-200 dark:border-border-dark bg-white dark:bg-panel-dark p-3 shadow-sm">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis
                dataKey="word"
                interval={0}
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fill: "#475569" }}
              />
              <YAxis tick={{ fill: "#475569" }} />
              <Tooltip
                contentStyle={{
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "6px",
                  fontSize: "0.8rem",
                }}
              />
              <Bar dataKey="weight" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Topic slider */}
      <div className="flex items-center gap-3 border-t border-slate-200 dark:border-border-dark bg-white dark:bg-panel-dark px-4 py-2 text-sm">
        <span className="font-medium text-slate-700 dark:text-text-dark">
          Topic
        </span>

        <span className="rounded bg-slate-100 dark:bg-bg-dark px-2 py-1 text-xs text-slate-700 dark:text-text-dark">
          {activeTopic}
        </span>

        <input
          type="range"
          min="0"
          max={topics.length - 1}
          value={activeTopic}
          onChange={(e) => setActiveTopic(Number(e.target.value))}
          className="flex-1 accent-emerald-600"
        />

        <span className="text-xs text-slate-500 dark:text-text-muted">
          {topics.length - 1}
        </span>
      </div>
    </div>
  );
}

TopWordsChart.propTypes = {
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
