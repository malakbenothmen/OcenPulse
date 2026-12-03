import { describe, expect, it } from "vitest";
import { contrastRatio, palette } from "./palette";

const AA_BODY = 4.5;
const AA_LARGE = 3;

describe("brand palette contrast (WCAG AA)", () => {
  it.each([
    ["sand on navy", palette.sand, palette.navy],
    ["aqua on navy", palette.aqua, palette.navy],
    ["mist on navy", palette.mist, palette.navy],
    ["white on navy", palette.white, palette.navy],
    ["navy on sand", palette.navy, palette.sand],
    ["navy on aqua", palette.navy, palette.aqua],
    ["coral on navy", palette.coral, palette.navy],
  ])("%s passes AA for body text", (_label, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_BODY);
  });

  it("ocean blue is restricted to large text / decoration on navy", () => {
    const ratio = contrastRatio(palette.ocean, palette.navy);
    expect(ratio).toBeLessThan(AA_BODY);
    expect(ratio).toBeGreaterThanOrEqual(AA_LARGE);
  });

  it("is symmetric and bounded", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio(palette.sand, palette.navy)).toBeCloseTo(
      contrastRatio(palette.navy, palette.sand),
      10,
    );
  });
});
