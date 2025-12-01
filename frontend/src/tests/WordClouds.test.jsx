import { render, screen } from "@testing-library/react";
import WordClouds from "../components/visualizations/WordClouds";

test("shows image for first topic", () => {
  const urls = ["http://example.com/wc1.png"];

  render(<WordClouds images={urls} />);
  expect(screen.getByAltText("Word cloud for topic 0")).toBeInTheDocument();

});
