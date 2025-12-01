/**
 * Base URL of the FastAPI backend.
 * Can be overridden using: VITE_BACKEND_URL="https://your-server.com"
 */
export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

/**
 * Call the backend /run-model endpoint.
 *
 * @param {Object} params - Parameters for the topic modeling request.
 * @param {number} params.numTopics - Number of topics (LDA only).
 * @param {number} params.maxDocs - Maximum number of OpenAlex documents to fetch.
 * @param {string} params.searchQuery - Query string for OpenAlex search.
 * @param {"lda" | "bertopic"} params.algorithm - Topic modeling algorithm to use.
 *
 * @returns {Promise<Object>} Parsed JSON response from the backend.
 * @throws {Error} If the backend request fails or the response is invalid.
 */
export async function runModel(params) {
  console.group("CLIENT runModel");
  console.log("Input parameters:", params);

  const start = performance.now();

  try {
    const response = await fetch(`${BACKEND_URL}/run-model`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    });

    console.log("Raw fetch response:", response);

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "(unreadable)");
      console.error("Backend returned an error:", errorBody);
      throw new Error(
        `Backend responded with ${response.status}: ${response.statusText}`
      );
    }

    const json = await response.json();
    console.log("Parsed backend JSON:", json);

    return json;
  } catch (error) {
    console.error("Client-side error in runModel:", error);
    throw error;
  } finally {
    const duration = (performance.now() - start).toFixed(1);
    console.log(`Request duration: ${duration} ms`);
    console.groupEnd();
  }
}
