import PropTypes from "prop-types";

/**
 * Renders an interactive Plotly HTML heatmap inside an iframe.
 *
 * The backend generates an HTML file (via Plotly) and exposes it under `/static/...`.
 * This component embeds that file inside a responsive iframe. If no URL is provided,
 * a placeholder message is shown instead.
 *
 * Props:
 * @param {string|null} url - URL of the generated HTML heatmap. May be null if
 *                            the backend skipped heatmap generation.
 */
export default function InteractiveHeatmap({ url }) {
  const isValid = typeof url === "string" && url.trim().length > 0;

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-slate-50 p-4 dark:bg-bg-dark">
      {isValid ? (
        <iframe
          src={url}
          title="Interactive Heatmap"
          className="h-full w-full rounded-lg border border-slate-200 bg-white shadow-sm dark:bg-panel-dark dark:border-border-dark"
        />
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm dark:bg-panel-dark dark:border-border-dark">
          <p className="text-slate-500 dark:text-text-muted">
            No heatmap available.
          </p>
        </div>
      )}
    </div>
  );
}

InteractiveHeatmap.propTypes = {
  url: PropTypes.string,
};
