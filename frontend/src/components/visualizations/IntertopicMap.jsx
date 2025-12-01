import PropTypes from "prop-types";

/**
 * Displays the BERTopic intertopic distance map produced by the backend.
 *
 * The backend generates an HTML file (e.g., via `topic_model.visualize_topics()`)
 * and exposes it as a static asset. This component embeds the resulting file
 * inside a responsive iframe. If no valid URL is provided, a fallback message
 * is shown instead.
 *
 * Props:
 * @param {string|null} url - Public URL of the generated BERTopic intertopic map HTML.
 */
export default function IntertopicMap({ url }) {
  const isValid = typeof url === "string" && url.trim().length > 0;

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-slate-50 p-4 dark:bg-bg-dark">
      {isValid ? (
        <iframe
          src={url}
          title="Intertopic Distance Map"
          className="h-full w-full rounded-lg border border-slate-200 bg-white shadow-sm dark:bg-panel-dark dark:border-border-dark"
        />
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm dark:bg-panel-dark dark:border-border-dark">
          <p className="text-slate-500 dark:text-text-muted">
            No intertopic map available.
          </p>
        </div>
      )}
    </div>
  );
}

IntertopicMap.propTypes = {
  url: PropTypes.string,
};
