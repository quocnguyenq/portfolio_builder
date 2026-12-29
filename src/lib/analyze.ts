import sharp from "sharp";
import { mapAnalysisToTheme } from "./analyze-map";
import { nearestThemeId } from "./themes";
import type { AnalysisResult, ThemeDensity, ThemeDisplay, ThemeLayout, ThemeTokens } from "./types";

const LAYOUTS: ThemeLayout[] = ["stack", "split", "bleed", "grid", "index", "reel"];
const DISPLAYS: ThemeDisplay[] = ["sans", "serif", "condensed", "mono"];
const DENSITIES: ThemeDensity[] = ["airy", "regular", "tight"];

function asHex(value: unknown, fallback: string) {
  return typeof value === "string" && /^#([0-9a-fA-F]{6})$/.test(value)
    ? value.toLowerCase()
    : fallback;
}

function pick<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return typeof value === "string" && allowed.includes(value as T)
    ? (value as T)
    : fallback;
}

function parseModelJson(text: string): Partial<AnalysisResult> | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as Partial<AnalysisResult>;
  } catch {
    return null;
  }
}

async function localAnalysis(bytes: Buffer): Promise<AnalysisResult> {
  const image = sharp(bytes).resize(48, 48, { fit: "cover" });
  const stats = await image.stats();
  const [r, g, b] = stats.channels.map((channel) => Math.round(channel.mean));
  const paper = `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  const luminance = (r * 299 + g * 587 + b * 114) / 1000;
  const ink = luminance < 140 ? "#f4f0e6" : "#1b1a17";
  const accent = `#${[Math.min(255, r + 40), Math.max(0, g - 20), Math.max(0, b - 30)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("")}`;
  const layout: ThemeLayout = luminance < 80 ? "bleed" : "stack";
  return {
    paper,
    ink,
    accent,
    layout,
    display: "sans",
    density: "regular",
    nearestThemeId: nearestThemeId(layout, paper),
    notes: "Phân tích màu từ ảnh vì mô hình AI chưa trả lời được.",
  };
}

const ANALYSIS_PROMPT = `You analyze a portfolio website screenshot or design reference.
Return ONLY JSON with:
paper, ink, accent as #RRGGBB
layout: stack | split | bleed | grid | index | reel
display: sans | serif | condensed | mono
density: airy | regular | tight
nearestThemeId: editorial | developer | photo | case-study | brutalist | swiss | studio | engineer | reel | research
notes: short Vietnamese sentence about the visual system`;

function normalizeAnalysis(parsed: Partial<AnalysisResult>): AnalysisResult {
  const paper = asHex(parsed.paper, "#f4f0e6");
  const layout = pick(parsed.layout, LAYOUTS, "stack");
  return {
    paper,
    ink: asHex(parsed.ink, "#1b1a17"),
    accent: asHex(parsed.accent, "#9a4a24"),
    layout,
    display: pick(parsed.display, DISPLAYS, "sans"),
    density: pick(parsed.density, DENSITIES, "regular"),
    nearestThemeId:
      typeof parsed.nearestThemeId === "string"
        ? parsed.nearestThemeId
        : nearestThemeId(layout, paper),
    notes: typeof parsed.notes === "string" ? parsed.notes : undefined,
  };
}

async function grokAnalysis(bytes: Buffer, mime: string): Promise<AnalysisResult | null> {
  const key = process.env.XAI_API_KEY || process.env.GROK_API_KEY;
  if (!key) return null;

  const prompt = ANALYSIS_PROMPT;

  const endpoints = [
    "https://api.grok.com/v1/responses",
    "https://api.x.ai/v1/responses",
  ];

  for (const url of endpoints) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROK_MODEL || "grok-4.7",
          input: [
            {
              role: userRole(),
              content: [
                {
                  type: "input_image",
                  image_url: `data:${mime};base64,${bytes.toString("base64")}`,
                  detail: "high",
                },
                { type: "input_text", text: prompt },
              ],
            },
          ],
        }),
      });
      if (!response.ok) continue;
      const data = (await response.json()) as {
        output_text?: string;
        output?: Array<{ content?: Array<{ text?: string }> }>;
      };
      const text =
        data.output_text ||
        data.output?.flatMap((item) => item.content ?? []).map((part) => part.text ?? "").join("\n") ||
        "";
      const parsed = parseModelJson(text);
      if (!parsed) continue;
      return normalizeAnalysis(parsed);
    } catch {
      continue;
    }
  }
  return null;
}

function userRole() {
  return "user" as const;
}

async function cursorAnalysis(bytes: Buffer, mime: string): Promise<AnalysisResult | null> {
  const key = process.env.CURSOR_API_KEY;
  if (!key) return null;

  try {
    const created = await fetch("https://api.cursor.com/v1/agents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: {
          text: `${ANALYSIS_PROMPT}\nDo not edit files. Reply with JSON only.`,
          images: [{ data: bytes.toString("base64"), mimeType: mime }],
        },
        model: { id: process.env.CURSOR_MODEL || "composer-2.5" },
        name: "Portfolio reference analysis",
      }),
    });
    if (!created.ok) {
      console.error("cursor analysis create failed", created.status, (await created.text()).slice(0, 240));
      return null;
    }
    const payload = (await created.json()) as {
      agent?: { id?: string };
      run?: { id?: string };
    };
    const agentId = payload.agent?.id;
    const runId = payload.run?.id;
    if (!agentId || !runId) return null;

    const deadline = Date.now() + 55000;
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      const runResponse = await fetch(
        `https://api.cursor.com/v1/agents/${agentId}/runs/${runId}`,
        { headers: { Authorization: `Bearer ${key}` } },
      );
      if (!runResponse.ok) continue;
      const run = (await runResponse.json()) as { status?: string; result?: string };
      if (run.status === "FINISHED" && run.result) {
        const parsed = parseModelJson(run.result);
        return parsed ? normalizeAnalysis(parsed) : null;
      }
      if (run.status === "ERROR" || run.status === "CANCELLED" || run.status === "EXPIRED") {
        return null;
      }
    }
    return null;
  } catch (error) {
    console.error("cursor analysis failed", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function analyzeReference(bytes: Buffer, mime: string): Promise<{
  theme: ThemeTokens;
  analysis: AnalysisResult;
  source: "model" | "local";
}> {
  const modeled = (await grokAnalysis(bytes, mime)) ?? (await cursorAnalysis(bytes, mime));
  const analysis = modeled ?? (await localAnalysis(bytes));
  return {
    theme: mapAnalysisToTheme(analysis),
    analysis,
    source: modeled ? "model" : "local",
  };
}
