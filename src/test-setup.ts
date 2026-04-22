import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});

class FontFaceMock {
  family: string;
  source: string | ArrayBuffer;
  status: "unloaded" | "loading" | "loaded" | "error" = "unloaded";
  descriptors: Record<string, string>;

  constructor(
    family: string,
    source: string | ArrayBuffer,
    descriptors: Record<string, string> = {},
  ) {
    this.family = family;
    this.source = source;
    this.descriptors = descriptors;
  }

  async load(): Promise<this> {
    this.status = "loaded";
    return this;
  }
}

if (typeof globalThis.FontFace === "undefined") {
  (globalThis as unknown as { FontFace: typeof FontFaceMock }).FontFace = FontFaceMock;
}

if (typeof document !== "undefined" && !document.fonts) {
  const fontSet = new Set<FontFace>();
  Object.defineProperty(document, "fonts", {
    configurable: true,
    value: {
      add: (font: FontFace) => fontSet.add(font),
      delete: (font: FontFace) => fontSet.delete(font),
      has: (font: FontFace) => fontSet.has(font),
      clear: () => fontSet.clear(),
      forEach: (cb: (font: FontFace) => void) => fontSet.forEach(cb),
      get size() {
        return fontSet.size;
      },
    },
  });
}
