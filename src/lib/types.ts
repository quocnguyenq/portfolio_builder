export type Visibility = "private" | "public";

export type ThemeLayout = "stack" | "split" | "bleed" | "grid" | "index" | "reel";
export type ThemeDisplay = "sans" | "serif" | "condensed" | "mono";
export type ThemeDensity = "airy" | "regular" | "tight";

export type ThemeTokens = {
  id: string;
  name: string;
  paper: string;
  ink: string;
  muted: string;
  accent: string;
  line: string;
  display: ThemeDisplay;
  layout: ThemeLayout;
  density: ThemeDensity;
  radius: number;
  nearestThemeId?: string;
};

export type ProfileLink = {
  label: string;
  url: string;
};

export type Project = {
  id: string;
  title: string;
  year: string;
  role: string;
  summary: string;
  cover?: string;
  images: string[];
  process: string;
};

export type Profile = {
  name: string;
  role: string;
  location: string;
  bio: string;
  email: string;
  website: string;
  links: ProfileLink[];
};

export type Portfolio = {
  id: string;
  editKey: string;
  slug: string;
  visibility: Visibility;
  published: boolean;
  themeId: string;
  customTheme?: ThemeTokens;
  profile: Profile;
  projects: Project[];
  createdAt: string;
  updatedAt: string;
};

export type AnalysisResult = {
  paper: string;
  ink: string;
  accent: string;
  layout: ThemeLayout;
  display: ThemeDisplay;
  density: ThemeDensity;
  nearestThemeId: string;
  notes?: string;
};
