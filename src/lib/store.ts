import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { list, put } from "@vercel/blob";
import type { Portfolio } from "./types";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "portfolio-builder")
  : path.join(process.cwd(), "data");

function blobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function ensureDir(dir: string) {
  await mkdir(dir, { recursive: true });
}

function portfolioPath(id: string) {
  return path.join(DATA_DIR, "portfolios", `${id}.json`);
}

function slugIndexPath() {
  return path.join(DATA_DIR, "slugs.json");
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown) {
  await ensureDir(path.dirname(file));
  await writeFile(file, JSON.stringify(value, null, 2), "utf8");
}

async function blobPut(key: string, body: string | Buffer, contentType: string) {
  await put(key, body, {
    access: "public",
    addRandomSuffix: false,
    contentType,
    allowOverwrite: true,
  });
}

async function blobGet(key: string): Promise<string | null> {
  const result = await list({ prefix: key, limit: 1 });
  const match = result.blobs.find((blob) => blob.pathname === key);
  if (!match) return null;
  const response = await fetch(match.url, { cache: "no-store" });
  if (!response.ok) return null;
  return response.text();
}

export async function savePortfolio(portfolio: Portfolio) {
  if (blobEnabled()) {
    await blobPut(
      `portfolios/${portfolio.id}.json`,
      JSON.stringify(portfolio),
      "application/json",
    );
    const index = await readSlugIndex();
    index[portfolio.slug] = portfolio.id;
    await blobPut("slugs.json", JSON.stringify(index), "application/json");
    return portfolio;
  }

  await writeJson(portfolioPath(portfolio.id), portfolio);
  const index = await readSlugIndex();
  for (const [slug, id] of Object.entries(index)) {
    if (id === portfolio.id && slug !== portfolio.slug) delete index[slug];
  }
  index[portfolio.slug] = portfolio.id;
  await writeJson(slugIndexPath(), index);
  return portfolio;
}

export async function getPortfolio(id: string): Promise<Portfolio | null> {
  if (blobEnabled()) {
    const text = await blobGet(`portfolios/${id}.json`);
    return text ? (JSON.parse(text) as Portfolio) : null;
  }
  return readJson<Portfolio | null>(portfolioPath(id), null);
}

async function readSlugIndex(): Promise<Record<string, string>> {
  if (blobEnabled()) {
    const text = await blobGet("slugs.json");
    return text ? (JSON.parse(text) as Record<string, string>) : {};
  }
  return readJson<Record<string, string>>(slugIndexPath(), {});
}

export async function getPortfolioBySlug(slug: string): Promise<Portfolio | null> {
  const index = await readSlugIndex();
  const id = index[slug];
  if (!id) return null;
  return getPortfolio(id);
}

export async function slugTaken(slug: string, exceptId?: string) {
  const index = await readSlugIndex();
  const owner = index[slug];
  return Boolean(owner && owner !== exceptId);
}

export async function saveUpload(
  portfolioId: string,
  filename: string,
  bytes: Buffer,
  contentType: string,
) {
  if (blobEnabled()) {
    const blob = await put(`uploads/${portfolioId}/${filename}`, bytes, {
      access: "public",
      addRandomSuffix: false,
      contentType,
      allowOverwrite: true,
    });
    return blob.url;
  }

  const dir = path.join(DATA_DIR, "uploads", portfolioId);
  await ensureDir(dir);
  await writeFile(path.join(dir, filename), bytes);
  return `/api/media/${portfolioId}/${filename}`;
}

export async function readUpload(portfolioId: string, filename: string) {
  const file = path.join(DATA_DIR, "uploads", portfolioId, filename);
  try {
    return await readFile(file);
  } catch {
    return null;
  }
}
