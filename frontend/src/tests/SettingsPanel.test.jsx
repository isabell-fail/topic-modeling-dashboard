import { render, screen, fireEvent } from "@testing-library/react";
import SettingsPanel from "../components/SettingsPanel";

test("renders settings panel with default fields", () => {
  render(
    <SettingsPanel
      numTopics={10}
      setNumTopics={() => {}}
      algorithm="lda"
      setAlgorithm={() => {}}
      maxDocs={500}
      setMaxDocs={() => {}}
      isRunning={false}
      handleRunModel={() => {}}
      searchQuery=""
      setSearchQuery={() => {}}
    />
  );

  expect(screen.getByText("Settings")).toBeInTheDocument();
  expect(screen.getByLabelText("Number of topics")).toBeInTheDocument();
  expect(screen.getByLabelText("Max documents")).toBeInTheDocument();
  expect(screen.getByLabelText("Search OpenAlex")).toBeInTheDocument();
});

test("shows numTopics only for LDA", () => {
  const { rerender } = render(
    <SettingsPanel
      numTopics={10}
      setNumTopics={() => {}}
      algorithm="lda"
      setAlgorithm={() => {}}
      maxDocs={500}
      setMaxDocs={() => {}}
      isRunning={false}
      handleRunModel={() => {}}
      searchQuery=""
      setSearchQuery={() => {}}
    />
  );

  expect(screen.getByLabelText("Number of topics")).toBeInTheDocument();

  rerender(
    <SettingsPanel
      numTopics={10}
      setNumTopics={() => {}}
      algorithm="bertopic"
      setAlgorithm={() => {}}
      maxDocs={500}
      setMaxDocs={() => {}}
      isRunning={false}
      handleRunModel={() => {}}
      searchQuery=""
      setSearchQuery={() => {}}
    />
  );

  expect(screen.queryByLabelText("Number of topics")).not.toBeInTheDocument();
});
