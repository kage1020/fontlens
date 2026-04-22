import { useEffect, useState } from "react";
import type { GoogleFontMetadata } from "./google-fonts";
import { fetchGoogleFontsCatalog } from "./google-fonts";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; items: GoogleFontMetadata[] }
  | { status: "error"; message: string };

let cache: GoogleFontMetadata[] | null = null;

export function useGoogleFontsCatalog(): State {
  const [state, setState] = useState<State>(
    cache ? { status: "ready", items: cache } : { status: "idle" },
  );

  useEffect(() => {
    if (cache) {
      setState({ status: "ready", items: cache });
      return;
    }
    let cancelled = false;
    setState({ status: "loading" });
    fetchGoogleFontsCatalog(import.meta.env.VITE_GOOGLE_FONTS_API_KEY)
      .then((items) => {
        if (cancelled) return;
        cache = items;
        setState({ status: "ready", items });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ status: "error", message: err instanceof Error ? err.message : String(err) });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
