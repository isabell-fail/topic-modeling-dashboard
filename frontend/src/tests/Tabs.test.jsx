import { render, screen, fireEvent } from "@testing-library/react";
import Tabs from "../components/Tabs";

test("renders tabs and switches correctly", () => {
  const tabs = {
    A: <p>Content A</p>,
    B: <p>Content B</p>,
  };

  render(<Tabs tabs={tabs} />);

  expect(screen.getByText("Content A")).toBeInTheDocument();

  fireEvent.click(screen.getByText("B"));
  expect(screen.getByText("Content B")).toBeInTheDocument();
});
