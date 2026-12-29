import type { ThemeTokens } from "./types";

export const THEMES: ThemeTokens[] = [
  {
    id: "editorial",
    name: "Editorial",
    paper: "#f3efe6",
    ink: "#1c1915",
    muted: "#6d675c",
    accent: "#8c3b24",
    line: "#d8d0c2",
    display: "serif",
    layout: "stack",
    density: "airy",
    radius: 0,
  },
  {
    id: "developer",
    name: "Developer tối",
    paper: "#121417",
    ink: "#eceae4",
    muted: "#9a958c",
    accent: "#d7a15a",
    line: "#2a2e33",
    display: "mono",
    layout: "split",
    density: "regular",
    radius: 4,
  },
  {
    id: "photo",
    name: "Nhiếp ảnh",
    paper: "#0e0e0e",
    ink: "#f5f3ee",
    muted: "#b7b2a8",
    accent: "#f5f3ee",
    line: "#2a2a2a",
    display: "sans",
    layout: "bleed",
    density: "airy",
    radius: 0,
  },
  {
    id: "case-study",
    name: "Case study",
    paper: "#f7f6f2",
    ink: "#1a1d21",
    muted: "#5c646c",
    accent: "#1f4f8a",
    line: "#e2e0d8",
    display: "sans",
    layout: "split",
    density: "regular",
    radius: 8,
  },
  {
    id: "brutalist",
    name: "Brutalist",
    paper: "#f2f2f0",
    ink: "#111111",
    muted: "#444444",
    accent: "#111111",
    line: "#111111",
    display: "condensed",
    layout: "index",
    density: "tight",
    radius: 0,
  },
  {
    id: "swiss",
    name: "Lưới Swiss",
    paper: "#ffffff",
    ink: "#111111",
    muted: "#666666",
    accent: "#e10600",
    line: "#111111",
    display: "sans",
    layout: "grid",
    density: "regular",
    radius: 0,
  },
  {
    id: "studio",
    name: "Studio ấm",
    paper: "#efe6d8",
    ink: "#2a2118",
    muted: "#7a6a58",
    accent: "#b85a32",
    line: "#d9cbb8",
    display: "serif",
    layout: "stack",
    density: "regular",
    radius: 12,
  },
  {
    id: "engineer",
    name: "CV kỹ sư",
    paper: "#f6f7f4",
    ink: "#1d2420",
    muted: "#5d675f",
    accent: "#2f6b4f",
    line: "#d9ddd6",
    display: "sans",
    layout: "index",
    density: "tight",
    radius: 2,
  },
  {
    id: "reel",
    name: "Reel chuyển động",
    paper: "#161513",
    ink: "#f0ebe3",
    muted: "#a39c90",
    accent: "#e8c9a0",
    line: "#2c2a26",
    display: "sans",
    layout: "reel",
    density: "airy",
    radius: 0,
  },
  {
    id: "research",
    name: "Nghiên cứu",
    paper: "#f8f5ee",
    ink: "#243044",
    muted: "#5d6a7c",
    accent: "#3d5a40",
    line: "#ddd6c8",
    display: "serif",
    layout: "stack",
    density: "regular",
    radius: 0,
  },
];

export function getTheme(themeId: string, custom?: ThemeTokens): ThemeTokens {
  if (themeId === "custom" && custom) return custom;
  return THEMES.find((theme) => theme.id === themeId) ?? THEMES[0];
}

export function nearestThemeId(layout: string, paper: string): string {
  const dark = isDark(paper);
  if (layout === "bleed") return "photo";
  if (layout === "reel") return "reel";
  if (layout === "grid") return "swiss";
  if (layout === "index") return dark ? "developer" : "engineer";
  if (layout === "split") return dark ? "developer" : "case-study";
  return dark ? "reel" : "editorial";
}

function isDark(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return false;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}
