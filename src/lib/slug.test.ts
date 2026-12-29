import { describe, expect, it } from "vitest";
import { isValidSlug, slugify } from "./slug";
import { canEdit, canViewPublic } from "./access";
import { mapAnalysisToTheme } from "./analyze-map";
import type { Portfolio } from "./types";

describe("slugify", () => {
  it("turns a Vietnamese name into a URL slug", () => {
    expect(slugify("Nguyễn Văn An")).toBe("nguyen-van-an");
  });

  it("rejects empty or reserved slugs", () => {
    expect(isValidSlug("")).toBe(false);
    expect(isValidSlug("studio")).toBe(false);
    expect(isValidSlug("an-nguyen")).toBe(true);
  });
});

describe("access", () => {
  const draft: Portfolio = {
    id: "p1",
    editKey: "secret",
    slug: "an-nguyen",
    visibility: "private",
    published: false,
    themeId: "editorial",
    profile: {
      name: "An",
      role: "Designer",
      location: "",
      bio: "",
      email: "",
      website: "",
      links: [],
    },
    projects: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };

  it("lets the owner edit with the secret key", () => {
    expect(canEdit(draft, "secret")).toBe(true);
    expect(canEdit(draft, "wrong")).toBe(false);
  });

  it("hides unpublished and private portfolios from the public link", () => {
    expect(canViewPublic(draft)).toBe(false);
    expect(
      canViewPublic({ ...draft, published: true, visibility: "public" }),
    ).toBe(true);
    expect(
      canViewPublic({ ...draft, published: true, visibility: "private" }),
    ).toBe(false);
  });
});

describe("mapAnalysisToTheme", () => {
  it("builds a custom theme from analyzed colors and layout", () => {
    const theme = mapAnalysisToTheme({
      paper: "#111111",
      ink: "#f4f1ea",
      accent: "#c45c26",
      layout: "bleed",
      display: "sans",
      density: "airy",
      nearestThemeId: "photo",
    });
    expect(theme.id).toBe("custom");
    expect(theme.paper).toBe("#111111");
    expect(theme.layout).toBe("bleed");
    expect(theme.nearestThemeId).toBe("photo");
  });
});
