import "@testing-library/jest-dom";

// Required for Recharts in JSDOM — mock ResizeObserver
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserver;

// Force container sizes for Recharts
Object.defineProperty(HTMLElement.prototype, "clientWidth", {
  configurable: true,
  value: 500,
});
Object.defineProperty(HTMLElement.prototype, "clientHeight", {
  configurable: true,
  value: 300,
});
