import { describe, expect, it } from "vitest";
import { buildFontFamily } from "@/lib/css-vars";

describe("buildFontFamily", () => {
  it("prepends the internal family name with a fallback stack by default", () => {
    const stack = buildFontFamily("Inter__abc", false);
    expect(stack.startsWith('"Inter__abc"')).toBe(true);
    expect(stack).toContain("system-ui");
    expect(stack).toContain("sans-serif");
    expect(stack).toContain('"Noto Sans JP"');
  });

  it("returns only the internal family when fallback is disabled", () => {
    const stack = buildFontFamily("Inter__abc", true);
    expect(stack).toBe('"Inter__abc"');
    expect(stack).not.toContain(",");
  });

  it("always quotes the internal family so uuid-like suffixes are safe", () => {
    const stack = buildFontFamily("Noto Sans JP__8a-3b-ff", true);
    expect(stack).toBe('"Noto Sans JP__8a-3b-ff"');
  });
});
