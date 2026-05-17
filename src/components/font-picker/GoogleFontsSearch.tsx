import { useMemo, useState } from "react";
import { useFontAdder } from "@/features/fonts/use-font-adder";
import { useGoogleFontsCatalog } from "@/features/fonts/use-google-fonts-catalog";

const POPULAR_FALLBACK = [
  { family: "Inter", variants: ["400", "500", "700"], category: "sans-serif", subsets: ["latin"] },
  { family: "Roboto", variants: ["400", "500", "700"], category: "sans-serif", subsets: ["latin"] },
  {
    family: "Noto Sans JP",
    variants: ["400", "700"],
    category: "sans-serif",
    subsets: ["japanese"],
  },
  { family: "Noto Serif JP", variants: ["400", "700"], category: "serif", subsets: ["japanese"] },
  {
    family: "Noto Sans SC",
    variants: ["400", "700"],
    category: "sans-serif",
    subsets: ["chinese-simplified"],
  },
  {
    family: "Noto Sans TC",
    variants: ["400", "700"],
    category: "sans-serif",
    subsets: ["chinese-traditional"],
  },
  { family: "Noto Sans KR", variants: ["400", "700"], category: "sans-serif", subsets: ["korean"] },
  {
    family: "Source Code Pro",
    variants: ["400", "600"],
    category: "monospace",
    subsets: ["latin"],
  },
  { family: "JetBrains Mono", variants: ["400", "700"], category: "monospace", subsets: ["latin"] },
  { family: "Fira Code", variants: ["400", "700"], category: "monospace", subsets: ["latin"] },
  { family: "Lato", variants: ["400", "700"], category: "sans-serif", subsets: ["latin"] },
  { family: "Merriweather", variants: ["400", "700"], category: "serif", subsets: ["latin"] },
  { family: "Playfair Display", variants: ["400", "700"], category: "serif", subsets: ["latin"] },
  { family: "Work Sans", variants: ["400", "600"], category: "sans-serif", subsets: ["latin"] },
  { family: "IBM Plex Sans", variants: ["400", "600"], category: "sans-serif", subsets: ["latin"] },
  { family: "IBM Plex Serif", variants: ["400", "600"], category: "serif", subsets: ["latin"] },
  { family: "IBM Plex Mono", variants: ["400", "600"], category: "monospace", subsets: ["latin"] },
];

export function GoogleFontsSearch() {
  const [query, setQuery] = useState("");
  const catalog = useGoogleFontsCatalog();
  const addFont = useFontAdder();

  const items = useMemo(() => {
    const source =
      catalog.status === "ready" && catalog.items.length > 0 ? catalog.items : POPULAR_FALLBACK;
    const q = query.trim().toLowerCase();
    const filtered = q ? source.filter((f) => f.family.toLowerCase().includes(q)) : source;
    return filtered.slice(0, 80);
  }, [catalog, query]);

  return (
    <div className="flex flex-col gap-2">
      <input
        type="search"
        placeholder="Search Google Fonts (e.g. Inter, Noto Sans JP)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      {catalog.status === "loading" && <p className="text-xs text-fg-muted">Fetching catalog…</p>}
      {catalog.status === "error" && (
        <p className="text-xs text-danger">
          Failed to fetch catalog: {catalog.message} (showing fallback list)
        </p>
      )}
      <ul className="max-h-[38vh] overflow-auto border border-border rounded-md divide-y divide-border">
        {items.map((f) => (
          <li key={f.family}>
            <button
              type="button"
              onClick={() =>
                addFont({
                  kind: "google",
                  family: f.family,
                  variants: f.variants,
                  subsets: f.subsets,
                })
              }
              className="w-full text-left px-3 py-2 hover:bg-bg-muted flex items-center justify-between gap-2 focus-visible:bg-bg-muted"
            >
              <span className="text-sm">{f.family}</span>
              <span className="text-[11px] text-fg-muted">{f.category}</span>
            </button>
          </li>
        ))}
        {items.length === 0 && (
          <li className="px-3 py-4 text-sm text-fg-muted">No matching fonts found</li>
        )}
      </ul>
    </div>
  );
}
