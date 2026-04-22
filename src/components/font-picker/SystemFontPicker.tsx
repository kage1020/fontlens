import { useEffect, useState } from "react";
import {
  isLocalFontAccessSupported,
  listSystemFonts,
  type SystemFontFamily,
} from "@/features/fonts/system-fonts";
import { useFontAdder } from "@/features/fonts/use-font-adder";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; families: SystemFontFamily[] }
  | { status: "error"; message: string };

export function SystemFontPicker() {
  const supported = isLocalFontAccessSupported();
  const [state, setState] = useState<State>({ status: "idle" });
  const [query, setQuery] = useState("");
  const addFont = useFontAdder();

  useEffect(() => {
    if (!supported) {
      setState({
        status: "error",
        message:
          "Your browser does not support the Local Font Access API (only Chromium-based browsers)",
      });
    }
  }, [supported]);

  const request = async () => {
    setState({ status: "loading" });
    try {
      const families = await listSystemFonts();
      setState({ status: "ready", families });
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : String(err) });
    }
  };

  if (!supported || state.status === "error") {
    return (
      <div className="rounded-md border border-dashed border-border p-3 text-xs text-fg-muted">
        {state.status === "error"
          ? state.message
          : "Please use a Chromium-based browser (Chrome / Edge / Brave) to access system fonts."}
      </div>
    );
  }

  if (state.status === "idle") {
    return (
      <button
        type="button"
        onClick={request}
        className="rounded-md bg-accent text-white text-sm px-3 py-2 hover:opacity-90"
      >
        Allow access to system fonts
      </button>
    );
  }

  if (state.status === "loading") {
    return <p className="text-sm text-fg-muted">Loading…</p>;
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? state.families.filter((f) => f.family.toLowerCase().includes(q))
    : state.families;

  return (
    <div className="flex flex-col gap-2">
      <input
        type="search"
        placeholder={`Search ${state.families.length} fonts`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <ul className="max-h-[38vh] overflow-auto border border-border rounded-md divide-y divide-border">
        {filtered.slice(0, 200).map((f) => {
          const primary = f.variants[0];
          if (!primary) return null;
          return (
            <li key={f.family}>
              <button
                type="button"
                onClick={() =>
                  addFont({
                    kind: "system",
                    family: f.family,
                    postscriptName: primary.postscriptName,
                    fullName: primary.fullName,
                  })
                }
                className="w-full text-left px-3 py-2 hover:bg-bg-muted text-sm"
              >
                {f.family}
                <span className="ml-2 text-[11px] text-fg-muted">{f.variants.length} variants</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
