/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_FONTS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  queryLocalFonts?: () => Promise<FontData[]>;
}

interface FontData {
  readonly family: string;
  readonly fullName: string;
  readonly postscriptName: string;
  readonly style: string;
  blob(): Promise<Blob>;
}
