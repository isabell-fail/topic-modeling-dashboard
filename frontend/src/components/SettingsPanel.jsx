import PropTypes from "prop-types";

/**
 * SettingsPanel
 * =============
 * Controls all adjustable parameters for running topic-modeling experiments.
 * This component exposes options for:
 *
 * - Choosing the algorithm (LDA or BERTopic)
 * - Selecting number of topics (LDA only)
 * - Limiting maximum number of documents retrieved from OpenAlex
 * - Specifying a search query (OpenAlex keyword filter)
 * - Executing the model run
 *
 * Behavior:
 * - Dynamically hides the "Number of topics" field when BERTopic is selected.
 * - Disables the Run button while computation is active.
 *
 * Props:
 * @param {number}   numTopics        - Number of topics (LDA only).
 * @param {function} setNumTopics     - Setter: updates numTopics.
 * @param {string}   algorithm        - Selected algorithm ("lda" | "bertopic").
 * @param {function} setAlgorithm     - Setter: updates algorithm.
 * @param {number}   maxDocs          - Maximum documents to fetch.
 * @param {function} setMaxDocs       - Setter: updates maxDocs.
 * @param {boolean}  isRunning        - Whether a model run is in progress.
 * @param {function} handleRunModel   - Executes backend call.
 * @param {string}   searchQuery      - OpenAlex search string.
 * @param {function} setSearchQuery   - Setter: updates searchQuery.
 */
export default function SettingsPanel({
  numTopics,
  setNumTopics,
  algorithm,
  setAlgorithm,
  maxDocs,
  setMaxDocs,
  isRunning,
  handleRunModel,
  searchQuery,
  setSearchQuery,
}) {
  return (
    <aside className="w-72 border-r border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-panel-dark px-4 py-4 overflow-y-auto">
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-text-light">
          Settings
        </h2>

        {/* Algorithm selector */}
        <div className="space-y-1">
          <label htmlFor="algorithm" className="block text-sm font-medium text-slate-700">
            Algorithm
          </label>
          <select
            id="algorithm"
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            className="w-full rounded-md border border-slate-300 dark:border-border-dark bg-white dark:bg-panel-dark text-sm py-2 px-2 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            <option value="lda">LDA</option>
            <option value="bertopic">BERTopic</option>
          </select>

          {algorithm === "bertopic" && (
            <p className="text-xs text-slate-500 dark:text-text-muted">
              BERTopic automatically determines the number of topics.
            </p>
          )}
        </div>

        {/* Number of topics: LDA only */}
        {algorithm === "lda" && (
          <div className="space-y-1">
            <label htmlFor="numTopics" className="block text-sm font-medium text-slate-700">
              Number of topics
            </label>
            <input
              id="numTopics"
              type="number"
              min="2"
              max="100"
              value={numTopics}
              onChange={(e) => setNumTopics(Number(e.target.value))}
              className="w-full rounded-md border border-slate-300 dark:border-border-dark bg-white dark:bg-panel-dark text-sm py-2 px-2 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        )}

        {/* Max documents */}
        <div className="space-y-1">
          <label htmlFor="maxDocs" className="block text-sm font-medium text-slate-700">
            Max documents
          </label>
          <input
          id="maxDocs"
            type="number"
            min="50"
            max="5000"
            value={maxDocs}
            onChange={(e) => setMaxDocs(Number(e.target.value))}
            className="w-full rounded-md border border-slate-300 dark:border-border-dark bg-white dark:bg-panel-dark text-sm py-2 px-2 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <p className="text-xs text-slate-500 dark:text-text-muted">
            Higher values give richer topics but require longer runtime.
          </p>
        </div>

        {/* OpenAlex search query */}
        <div className="space-y-1">
          <label htmlFor="searchQuery" className="block text-sm font-medium text-slate-700">
            Search OpenAlex
          </label>
          <input
          id="searchQuery"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g., synthetic biology"
            className="w-full rounded-md border border-slate-300 dark:border-border-dark bg-white dark:bg-panel-dark text-sm py-2 px-2 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Run model */}
        <button
          onClick={handleRunModel}
          disabled={isRunning}
          className={`w-full rounded-md py-2 text-sm font-semibold text-white shadow-sm transition
            ${
              isRunning
                ? "cursor-not-allowed bg-slate-300 dark:bg-slate-700"
                : "bg-emerald-600 hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            }`}
        >
          {isRunning ? "Running..." : "Run Model"}
        </button>
      </div>
    </aside>
  );
}

SettingsPanel.propTypes = {
  numTopics: PropTypes.number.isRequired,
  setNumTopics: PropTypes.func.isRequired,
  algorithm: PropTypes.string.isRequired,
  setAlgorithm: PropTypes.func.isRequired,
  maxDocs: PropTypes.number.isRequired,
  setMaxDocs: PropTypes.func.isRequired,
  isRunning: PropTypes.bool.isRequired,
  handleRunModel: PropTypes.func.isRequired,
  searchQuery: PropTypes.string.isRequired,
  setSearchQuery: PropTypes.func.isRequired,
};
