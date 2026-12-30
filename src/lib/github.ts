import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { cleanSite } from "@/lib/site-store";
import type { Site } from "@/lib/site";

const repo = () => process.env.GITHUB_REPO ?? "";
const branch = () => process.env.GITHUB_BRANCH || "portfolio";
const token = () => process.env.GITHUB_TOKEN ?? "";

export const githubReady = () => Boolean(token() && /^[\w.-]+\/[\w.-]+$/.test(repo()));

const UPLOAD = /^\/uploads\/[a-z0-9-]+\.webp$/;

type TreeFile = { path: string; mode: "100644"; type: "blob"; sha: string };

async function github(method: string, route: string, body?: unknown, accept = "application/vnd.github+json") {
  const response = await fetch(`https://api.github.com/repos/${repo()}${route}`, {
    method,
    headers: {
      Accept: accept,
      Authorization: `Bearer ${token()}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (accept === "application/vnd.github.raw") {
    if (!response.ok) throw new Error(response.statusText);
    return response.text();
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data.message === "string" ? data.message : response.statusText;
    throw new Error(message);
  }
  return data;
}

export async function readGithubSite(): Promise<Site> {
  const text = await github(
    "GET",
    `/contents/content/site.json?ref=${encodeURIComponent(branch())}`,
    undefined,
    "application/vnd.github.raw",
  );
  return cleanSite(JSON.parse(text));
}

export async function createBlob(bytes: Buffer) {
  const blob = await github("POST", "/git/blobs", {
    content: bytes.toString("base64"),
    encoding: "base64",
  });
  return blob.sha as string;
}

function uploadsOf(site: Site) {
  const found = new Set<string>();
  const walk = (value: unknown) => {
    if (typeof value === "string" && UPLOAD.test(value)) found.add(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(site);
  return [...found];
}

/** Commits site.json and any new uploads, then moves the branch so Vercel rebuilds. */
export async function publishSite(
  site: Site,
  baseUpdatedAt: string,
  uploads: { src: string; sha: string }[],
) {
  if (!githubReady()) throw new Error("Chưa có GITHUB_TOKEN trên server.");

  const current = await readGithubSite();
  if (current.updatedAt !== baseUpdatedAt) {
    throw new Error("GitHub vừa có bản mới hơn. Tải lại Builder rồi Publish lại.");
  }

  const head = await github("GET", `/git/ref/heads/${encodeURIComponent(branch())}`);
  const commit = await github("GET", `/git/commits/${head.object.sha}`);
  const tree: TreeFile[] = [
    {
      path: "content/site.json",
      mode: "100644",
      type: "blob",
      sha: await createBlob(Buffer.from(`${JSON.stringify(site, null, 2)}\n`)),
    },
  ];

  const pending = new Map(uploads.map((file) => [file.src, file.sha]));
  for (const src of uploadsOf(site)) {
    const known = pending.get(src);
    if (known) {
      tree.push({
        path: `public${src}`,
        mode: "100644",
        type: "blob",
        sha: known,
      });
      continue;
    }
    try {
      const bytes = await readFile(path.join(process.cwd(), "public", src.slice(1)));
      tree.push({
        path: `public${src}`,
        mode: "100644",
        type: "blob",
        sha: await createBlob(bytes),
      });
    } catch {
      // Already on GitHub from an earlier publish.
    }
  }

  const nextTree = await github("POST", "/git/trees", {
    base_tree: commit.tree.sha,
    tree,
  });
  const nextCommit = await github("POST", "/git/commits", {
    message: "Publish portfolio from Builder",
    tree: nextTree.sha,
    parents: [head.object.sha],
  });
  await github("PATCH", `/git/refs/heads/${encodeURIComponent(branch())}`, {
    sha: nextCommit.sha,
  });
  return nextCommit.sha as string;
}
