import { useEffect } from "react";
import { loadFont } from "@/features/fonts/font-loader";
import { debounce } from "@/lib/debounce";
import { useFontStore } from "./store";
import { readShareStateFromLocation, type ShareState, writeShareStateToLocation } from "./url-sync";

export function useShareSync() {
  useEffect(() => {
    const shared = readShareStateFromLocation();
    if (shared) restoreFromShareState(shared);

    const write = debounce((state: ShareState) => writeShareStateToLocation(state), 250);
    const unsub = useFontStore.subscribe((s) => {
      write({
        fonts: s.fonts,
        language: s.language,
        customText: s.customText,
        settings: s.settings,
      });
    });
    return unsub;
  }, []);
}

function restoreFromShareState(state: ShareState): void {
  useFontStore.setState({
    fonts: state.fonts.map((f) => ({ ...f, status: "loading" })),
    language: state.language,
    customText: state.customText,
    settings: state.settings,
  });
  const updateStatus = useFontStore.getState().updateFontStatus;
  for (const font of state.fonts) {
    loadFont(font.source, font.internalFamily)
      .then(() => updateStatus(font.id, "ready"))
      .catch((err) =>
        updateStatus(font.id, "error", err instanceof Error ? err.message : String(err)),
      );
  }
}
