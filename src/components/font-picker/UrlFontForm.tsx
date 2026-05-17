import { useState } from "react";
import { useFontAdder } from "@/features/fonts/use-font-adder";
import type { FontFormat } from "@/types/font";

const FORMATS: Array<FontFormat | "auto"> = ["auto", "woff2", "woff", "ttf", "otf"];

export function UrlFontForm() {
  const [family, setFamily] = useState("");
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<FontFormat | "auto">("auto");
  const addFont = useFontAdder();

  const submit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!family.trim() || !url.trim()) return;
    await addFont({
      kind: "url",
      family: family.trim(),
      url: url.trim(),
      ...(format !== "auto" ? { format } : {}),
    });
    setUrl("");
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <label className="flex flex-col gap-1">
        <span className="text-xs text-fg-muted">Display name / family</span>
        <input
          type="text"
          required
          value={family}
          onChange={(e) => setFamily(e.target.value)}
          placeholder="e.g. My Custom Font"
          className="rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs text-fg-muted">Font URL</span>
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://cdn.example.com/font.woff2"
          className="rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs text-fg-muted">Format</span>
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as FontFormat | "auto")}
          className="rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {FORMATS.map((f) => (
            <option key={f} value={f}>
              {f === "auto" ? "Auto (auto)" : f}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="self-start rounded-md bg-accent text-white text-sm px-3 py-2 hover:opacity-90"
      >
        Add font
      </button>
      <p className="text-[11px] text-fg-muted">
        A URL with CORS permissions is required. If it fails, check the headers of the origin
        server.
      </p>
    </form>
  );
}
