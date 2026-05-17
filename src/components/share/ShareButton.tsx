import { useState } from "react";
import { useFontStore } from "@/state/store";
import { encodeShareState, SHARE_PARAM } from "@/state/url-sync";

export function ShareButton() {
  const [copied, setCopied] = useState(false);
  const fonts = useFontStore((s) => s.fonts);
  const language = useFontStore((s) => s.language);
  const customText = useFontStore((s) => s.customText);
  const settings = useFontStore((s) => s.settings);

  const copy = async () => {
    const encoded = encodeShareState({ fonts, language, customText, settings });
    const url = `${window.location.origin}${window.location.pathname}?${SHARE_PARAM}=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("Copy the URL", url);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      disabled={fonts.length === 0}
      className="text-xs rounded-md border border-border px-2.5 sm:px-3 py-2 sm:py-1.5 hover:bg-bg-muted disabled:opacity-40"
    >
      {copied ? "Copied" : "Copy URL"}
    </button>
  );
}
