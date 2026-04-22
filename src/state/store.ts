import { create } from "zustand";
import {
  DEFAULT_SETTINGS,
  type FontSettings,
  type FontSource,
  type FontSpec,
  type FontStatus,
  type Language,
  type OpenTypeFeature,
} from "@/types/font";

type State = {
  fonts: FontSpec[];
  language: Language;
  customText: string | null;
  settings: FontSettings;
};

type Actions = {
  addFont: (source: FontSource, displayName?: string) => string;
  removeFont: (id: string) => void;
  reorderFonts: (fromIndex: number, toIndex: number) => void;
  updateFontStatus: (id: string, status: FontStatus, errorMessage?: string) => void;
  updateFontDisplayName: (id: string, displayName: string) => void;
  setLanguage: (language: Language) => void;
  setCustomText: (text: string | null) => void;
  updateSettings: (partial: Partial<FontSettings>) => void;
  setOpenTypeFeature: (feature: OpenTypeFeature, enabled: boolean) => void;
  reset: () => void;
};

const initial: State = {
  fonts: [],
  language: "mixed",
  customText: null,
  settings: structuredClone(DEFAULT_SETTINGS),
};

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `fnt_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

function internalFamilyOf(source: FontSource, id: string): string {
  return `${source.family}__${id}`;
}

export const useFontStore = create<State & Actions>((set) => ({
  ...structuredClone(initial),

  addFont: (source, displayName) => {
    const id = makeId();
    const spec: FontSpec = {
      id,
      source,
      displayName: displayName ?? source.family,
      status: "loading",
      internalFamily: internalFamilyOf(source, id),
    };
    set((s) => ({ fonts: [...s.fonts, spec] }));
    return id;
  },

  removeFont: (id) => set((s) => ({ fonts: s.fonts.filter((f) => f.id !== id) })),

  reorderFonts: (fromIndex, toIndex) =>
    set((s) => {
      if (fromIndex === toIndex) return s;
      const next = s.fonts.slice();
      const [removed] = next.splice(fromIndex, 1);
      if (!removed) return s;
      next.splice(toIndex, 0, removed);
      return { fonts: next };
    }),

  updateFontStatus: (id, status, errorMessage) =>
    set((s) => ({
      fonts: s.fonts.map((f) =>
        f.id === id
          ? { ...f, status, errorMessage: status === "error" ? errorMessage : undefined }
          : f,
      ),
    })),

  updateFontDisplayName: (id, displayName) =>
    set((s) => ({
      fonts: s.fonts.map((f) => (f.id === id ? { ...f, displayName } : f)),
    })),

  setLanguage: (language) => set({ language }),

  setCustomText: (text) => set({ customText: text }),

  updateSettings: (partial) => set((s) => ({ settings: { ...s.settings, ...partial } })),

  setOpenTypeFeature: (feature, enabled) =>
    set((s) => ({
      settings: {
        ...s.settings,
        features: { ...s.settings.features, [feature]: enabled },
      },
    })),

  reset: () => set(structuredClone(initial)),
}));
