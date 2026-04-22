import type { FontSource } from "@/types/font";
import { loadGoogleFont } from "./google-fonts";
import { loadSystemFont } from "./system-fonts";
import { loadUrlFont } from "./url-font";

export type LoadResult = {
  internalFamily: string;
  faces: FontFace[];
};

export async function loadFont(source: FontSource, internalFamily: string): Promise<LoadResult> {
  switch (source.kind) {
    case "google": {
      const faces = await loadGoogleFont(source.family, source.variants, internalFamily);
      return { internalFamily, faces };
    }
    case "url": {
      const face = await loadUrlFont(source, internalFamily);
      return { internalFamily, faces: [face] };
    }
    case "system": {
      const face = await loadSystemFont(source, internalFamily);
      return { internalFamily, faces: [face] };
    }
  }
}

export function unloadFont(faces: FontFace[]): void {
  for (const f of faces) {
    document.fonts.delete(f);
  }
}
