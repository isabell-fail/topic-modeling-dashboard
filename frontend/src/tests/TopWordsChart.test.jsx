import { render, screen } from "@testing-library/react";
import TopWordsChart from "../components/visualizations/TopWordsChart";

test("renders top words chart", () => {
  const topics = [
    {
      id: 0,
      words: [
        { word: "apple", weight: 1.0 },
        { word: "banana", weight: 0.5 },
      ],
    },
  ];

  const { container } = render(<TopWordsChart topics={topics} />);

  // Check that the chart container (our own div) exists
  expect(container.querySelector(".h-full.w-full")).toBeTruthy();

  // Check slider section
  expect(screen.getByText("Topic")).toBeInTheDocument();
  expect(container.querySelector('input[type="range"]')).toBeTruthy();
});
