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
 * TopicQuality
 * ------------
 * Displays model evaluation metrics (coherence, diversity, embedding coherence)
 * along with a bar chart showing topic sizes.
 *
 * The backend provides these metrics after running BERTopic or LDA.
 *
 * Props:
 * @param {Object|null} metrics - Dictionary of evaluation metrics from the backend.
 *   Expected shape:
 *     {
 *       coherence: number,
 *       diversity: number,
 *       embedding_coherence?: number | null,
 *       topic_sizes: number[]
 *     }
 */
export default function TopicQuality({ metrics }) {
  if (!metrics) {
    return (
      <p className="p-4 text-sm text-slate-500 dark:text-text-muted">
        No metrics available.
      </p>
    );
  }

  const { coherence, diversity, embedding_coherence, topic_sizes } = metrics;

  const chartData =
    topic_sizes?.map((size, index) => ({
      topic: `Topic ${index}`,
      size,
    })) || [];

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-4 overflow-hidden bg-slate-50 p-4 dark:bg-bg-dark">
      {/* Metric cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard label="Coherence" value={coherence} />
        <MetricCard label="Topic Diversity" value={diversity} />
        {embedding_coherence !== null &&
          embedding_coherence !== undefined && (
            <MetricCard
              label="Embedding Coherence"
              value={embedding_coherence}
            />
          )}
      </div>

      {/* Topic size chart */}
      <div className="flex flex-1 min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:bg-panel-dark dark:border-border-dark">
        <h3 className="mb-2 text-sm font-semibold text-slate-800 dark:text-text-dark">
          Topic Sizes
        </h3>

        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis
                dataKey="topic"
                angle={-45}
                textAnchor="end"
                height={80}
                stroke="#94a3b8"
              />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "6px",
                }}
              />
              {/* Tailwind accent color for bars */}
              <Bar dataKey="size" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

TopicQuality.propTypes = {
  metrics: PropTypes.shape({
    coherence: PropTypes.number,
    diversity: PropTypes.number,
    embedding_coherence: PropTypes.number,
    topic_sizes: PropTypes.arrayOf(PropTypes.number),
  }),
};

/**
 * MetricCard
 * ----------
 * Displays an individual numeric metric (e.g., coherence).
 *
 * Props:
 * @param {string} label - Title of the metric.
 * @param {number|string|null} value - Metric value.
 */
function MetricCard({ label, value }) {
  const display =
    typeof value === "number" ? value.toFixed(3) : value ?? "—";

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:bg-panel-dark dark:border-border-dark">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-text-muted">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-text-dark">
        {display}
      </div>
    </div>
  );
}

MetricCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};
