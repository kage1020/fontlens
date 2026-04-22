import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ComparisonGrid } from "@/components/preview/ComparisonGrid";
import { useFontStore } from "@/state/store";
import { SAMPLE_CONTEXTS } from "@/types/font";

describe("ComparisonGrid", () => {
  beforeEach(() => useFontStore.getState().reset());

  it("renders an empty-state message when no fonts are added", () => {
    render(<ComparisonGrid activeContexts={SAMPLE_CONTEXTS} />);
    expect(screen.getByText(/まずフォントを追加してください/)).toBeInTheDocument();
  });

  it("renders one column per font", () => {
    useFontStore.getState().addFont({ kind: "google", family: "Inter", variants: ["400"] });
    useFontStore.getState().addFont({ kind: "google", family: "Roboto", variants: ["400"] });
    useFontStore.getState().addFont({ kind: "google", family: "Lato", variants: ["400"] });

    render(<ComparisonGrid activeContexts={SAMPLE_CONTEXTS} />);
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("renders all active contexts per column", () => {
    useFontStore.getState().addFont({ kind: "google", family: "Inter", variants: ["400"] });
    render(<ComparisonGrid activeContexts={SAMPLE_CONTEXTS} />);
    for (const ctx of SAMPLE_CONTEXTS) {
      const nodes = screen.getAllByLabelText(
        new RegExp(
          ctx === "body" ? "Body" : ctx === "display" ? "Display" : ctx === "ui" ? "UI" : "Code",
        ),
      );
      expect(nodes.length).toBeGreaterThan(0);
    }
  });
});
