export type FontFormat = "woff2" | "woff" | "ttf" | "otf";

export type GoogleFontSource = {
  kind: "google";
  family: string;
  variants: string[];
  subsets?: string[];
};

export type UrlFontSource = {
  kind: "url";
  family: string;
  url: string;
  format?: FontFormat;
};

export type SystemFontSource = {
  kind: "system";
  family: string;
  postscriptName: string;
  fullName?: string;
};

export type FontSource = GoogleFontSource | UrlFontSource | SystemFontSource;

export type FontStatus = "loading" | "ready" | "error";

export type FontSpec = {
  id: string;
  source: FontSource;
  displayName: string;
  status: FontStatus;
  errorMessage?: string;
  internalFamily: string;
};

export type SampleContext = "body" | "display" | "ui" | "code";

export const SAMPLE_CONTEXTS: readonly SampleContext[] = ["display", "body", "ui", "code"] as const;

export type Language = "mixed" | "ja" | "en" | "zh-Hans" | "zh-Hant" | "ko" | "de";

export const LANGUAGES: readonly Language[] = [
  "mixed",
  "ja",
  "en",
  "zh-Hans",
  "zh-Hant",
  "ko",
  "de",
] as const;

export const OPENTYPE_FEATURES = [
  "liga",
  "calt",
  "dlig",
  "ss01",
  "ss02",
  "ss03",
  "ss04",
  "ss05",
  "tnum",
  "onum",
  "zero",
] as const;

export type OpenTypeFeature = (typeof OPENTYPE_FEATURES)[number];

export type FontSettings = {
  size: number;
  weight: number;
  lineHeight: number;
  letterSpacing: number;
  italic: boolean;
  disableFallback: boolean;
  features: Record<OpenTypeFeature, boolean>;
};

export const DEFAULT_SETTINGS: FontSettings = {
  size: 16,
  weight: 400,
  lineHeight: 1.6,
  letterSpacing: 0,
  italic: false,
  disableFallback: false,
  features: {
    liga: true,
    calt: true,
    dlig: false,
    ss01: false,
    ss02: false,
    ss03: false,
    ss04: false,
    ss05: false,
    tnum: false,
    onum: false,
    zero: false,
  },
};
