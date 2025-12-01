import { render, screen } from "@testing-library/react";
import App from "../App";

test("renders dashboard end-to-end baseline", () => {
  render(<App />);
  expect(screen.getByText("Topic Modeling Dashboard")).toBeInTheDocument();
  expect(screen.getByText("Settings")).toBeInTheDocument();
});
