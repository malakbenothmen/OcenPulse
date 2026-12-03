/** Brand palette from the brief. Mirrors the tokens in `src/app/globals.css`. */
export const palette = {
  navy: "#071B2C",
  ocean: "#087E95",
  aqua: "#4DE0D0",
  sand: "#F1E8D5",
  white: "#FFFFFF",
  mist: "#9FB3C3",
  coral: "#FF7A6B",
} as const;

function channelToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

/** WCAG 2.x contrast ratio between two hex colours (1 – 21). */
export function contrastRatio(foreground: string, background: string): number {
  const [light, dark] = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}
