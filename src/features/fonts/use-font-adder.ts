import { useCallback } from "react";
import { useFontStore } from "@/state/store";
import type { FontSource } from "@/types/font";
import { loadFont } from "./font-loader";

export function useFontAdder() {
  const addFont = useFontStore((s) => s.addFont);
  const updateFontStatus = useFontStore((s) => s.updateFontStatus);

  return useCallback(
    async (source: FontSource, displayName?: string) => {
      const id = addFont(source, displayName);
      const spec = useFontStore.getState().fonts.find((f) => f.id === id);
      if (!spec) return id;
      try {
        await loadFont(source, spec.internalFamily);
        updateFontStatus(id, "ready");
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        updateFontStatus(id, "error", message);
      }
      return id;
    },
    [addFont, updateFontStatus],
  );
}
