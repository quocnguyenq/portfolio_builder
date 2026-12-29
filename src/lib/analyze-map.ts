import type { AnalysisResult, ThemeTokens } from "./types";

const HEX = /^#([0-9a-fA-F]{6})$/;

function color(value: string, fallback: string) {
  return HEX.test(value) ? value.toLowerCase() : fallback;
}

export function mapAnalysisToTheme(analysis: AnalysisResult): ThemeTokens {
  const paper = color(analysis.paper, "#f4f0e6");
  const ink = color(analysis.ink, "#1b1a17");
  const accent = color(analysis.accent, "#9a4a24");
  return {
    id: "custom",
    name: "Theo mẫu đã tải",
    paper,
    ink,
    muted: ink,
    accent,
    line: ink,
    display: analysis.display,
    layout: analysis.layout,
    density: analysis.density,
    radius: analysis.density === "tight" ? 0 : 2,
    nearestThemeId: analysis.nearestThemeId,
  };
}
