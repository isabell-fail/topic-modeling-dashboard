import { useState } from "react";
import { runModel } from "./api/apiClient";
import SettingsPanel from "./components/SettingsPanel";
import ResultsPanel from "./components/ResultsPanel";

/**
 * App
 * ===
 * Core application component serving as the container for all end-to-end
 * interactions between the user, the topic modeling backend, and the
 * visualization panels.
 *
 * Responsibilities:
 * - Stores the global UI and modeling state (algorithm, number of topics, etc.)
 * - Sends modeling requests to the FastAPI backend via `runModel()`
 * - Passes user settings into the SettingsPanel
 * - Renders the ResultsPanel once model output is available
 *
 * Workflow:
 * 1. User selects modeling parameters.
 * 2. User clicks "Run Model".
 * 3. App sends a POST request to the backend.
 * 4. Backend returns topics, metrics, and visualization URLs.
 * 5. ResultsPanel displays visualizations dynamically.
 */
function App() {
  // Global state for model configuration
  const [numTopics, setNumTopics] = useState(10);
  const [algorithm, setAlgorithm] = useState("lda");
  const [maxDocs, setMaxDocs] = useState(500);
  const [searchQuery, setSearchQuery] = useState("");

  // State for UI flow and results
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);

  /**
   * Triggers a new modeling run by calling the FastAPI backend.
   * Clears previous results and updates the loading state.
   */
  const handleRunModel = async () => {
    setIsRunning(true);
    setResults(null);

    try {
      const response = await runModel({
        numTopics,
        algorithm,
        maxDocs,
        searchQuery,
      });
      setResults(response);
    } catch {
      alert("Error running model");
    }

    setIsRunning(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col font-sans bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">
          Topic Modeling Dashboard
        </h1>
      </header>

      {/* Main area: settings sidebar + results */}
      <main className="flex flex-1 min-h-0 overflow-hidden">
        <SettingsPanel
          numTopics={numTopics}
          setNumTopics={setNumTopics}
          algorithm={algorithm}
          setAlgorithm={setAlgorithm}
          maxDocs={maxDocs}
          setMaxDocs={setMaxDocs}
          isRunning={isRunning}
          handleRunModel={handleRunModel}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <ResultsPanel isRunning={isRunning} results={results} />
      </main>
    </div>
  );
}

export default App;
