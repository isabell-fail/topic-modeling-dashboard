import { useState } from "react";
import PropTypes from "prop-types";

/**
 * WordClouds
 * ==========
 * Displays word clouds for each topic returned by the backend.
 *
 * This component supports:
 * - Switching between topics via a slider.
 * - Responsive scaling using object-fit.
 * - Consistent light/dark theme support.
 *
 * Props:
 * @param {string[]} images - List of URLs, one per topic word cloud.
 *
 * Behavior:
 * ---------
 * - If no images are provided, a fallback message is rendered.
 * - Image resizes automatically to fit the container.
 * - Topic slider allows navigating between multiple word clouds.
 */
export default function WordClouds({ images }) {
  const [activeTopic, setActiveTopic] = useState(0);

  const hasImages = Array.isArray(images) && images.length > 0;

  if (!hasImages) {
    return (
      <p className="p-4 text-sm text-slate-500 dark:text-text-muted">
        No word clouds available.
      </p>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
      {/* Word cloud display */}
      <div className="flex flex-1 min-h-0 items-center justify-center overflow-auto bg-slate-50 dark:bg-bg-dark p-4">
        <img
          src={images[activeTopic]}
          alt={`Word cloud for topic ${activeTopic}`}
          className="max-h-full max-w-full object-contain rounded-lg border border-slate-200 dark:border-border-dark bg-white dark:bg-panel-dark shadow-sm"
        />
      </div>

      {/* Slider */}
      <div className="flex items-center gap-3 border-t border-slate-200 dark:border-border-dark bg-white dark:bg-panel-dark px-4 py-2 text-sm">
        <span className="font-medium text-slate-700 dark:text-text-light">
          Topic
        </span>

        <span className="rounded bg-slate-100 dark:bg-bg-dark px-2 py-1 text-xs text-slate-700 dark:text-text-light">
          {activeTopic}
        </span>

        <input
          type="range"
          min="0"
          max={images.length - 1}
          value={activeTopic}
          onChange={(e) => setActiveTopic(Number(e.target.value))}
          className="flex-1 accent-emerald-600 dark:accent-emerald-400"
        />

        <span className="text-xs text-slate-500 dark:text-text-muted">
          {images.length - 1}
        </span>
      </div>
    </div>
  );
}

WordClouds.propTypes = {
  images: PropTypes.arrayOf(PropTypes.string),
};
