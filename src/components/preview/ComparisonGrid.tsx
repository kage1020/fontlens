import { useFontStore } from "@/state/store";
import type { SampleContext } from "@/types/font";
import { FontColumn } from "./FontColumn";

type Props = {
  activeContexts: readonly SampleContext[];
};

export function ComparisonGrid({ activeContexts }: Props) {
  const fonts = useFontStore((s) => s.fonts);

  if (fonts.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[60vh] text-center p-8">
        <div className="max-w-md">
          <p className="text-base font-medium text-fg">Please add fonts first</p>
          <p className="mt-2 text-sm text-fg-muted">
            Select Google Fonts, URL, or system fonts from the left panel and arrange at least two
            to compare.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Font comparison" className="h-full overflow-auto p-3 sm:p-4">
      <div className="flex flex-col gap-3 sm:gap-4">
        {fonts.map((font) => (
          <FontColumn key={font.id} font={font} activeContexts={activeContexts} />
        ))}
      </div>
    </section>
  );
}
