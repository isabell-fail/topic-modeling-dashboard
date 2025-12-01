import { useState } from "react";
import PropTypes from "prop-types";

/**
 * Tabs
 * ====
 * Generic tab container used across the dashboard to switch between
 * visualizations such as top words, topic quality, heatmaps, and
 * BERTopic interactive HTML visualizations.
 *
 * Component Behavior:
 * - Accepts an object where keys are tab labels and values are JSX elements.
 * - The first tab is automatically selected on initial render.
 * - Clicking a tab switches the displayed content without remounting the container.
 *
 * Props:
 * @param {Object.<string, JSX.Element>} tabs
 *        An object where each key defines the tab label and each value is the
 *        corresponding React element to render.
 */
export default function Tabs({ tabs }) {
  const tabKeys = Object.keys(tabs);
  const [activeTab, setActiveTab] = useState(tabKeys[0]);

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
      {/* Tab Headers */}
      <div className="flex flex-shrink-0 border-b border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-panel-dark px-4">
        {tabKeys.map((tab) => {
          const isActive = tab === activeTab;

          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative -mb-px mr-4 border-b-2 px-2 py-2 text-sm font-medium transition
                ${
                  isActive
                    ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:border-slate-200"
                }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex flex-1 min-h-0 flex-col overflow-hidden">
        {tabs[activeTab]}
      </div>
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.objectOf(PropTypes.node).isRequired,
};
