import { isLoggedIn, builderEnabled } from "@/lib/builder-auth";
import { publishSite } from "@/lib/github";
import { LANGUAGES } from "@/lib/languages";
import { languagesOf, type Site } from "@/lib/site";
import { cleanSite, writeSite } from "@/lib/site-store";

export const maxDuration = 60;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!builderEnabled) return fail("Không tìm thấy.", 404);
  if (!(await isLoggedIn())) return fail("Phiên đăng nhập đã hết, hãy đăng nhập lại.", 401);

  const body = (await request.json().catch(() => null)) as {
    site?: Site;
    baseUpdatedAt?: string;
    uploads?: { src: string; sha: string }[];
  } | null;
  if (!body?.site || typeof body.baseUpdatedAt !== "string") {
    return fail("Thiếu nội dung để Publish.", 400);
  }

  const site = cleanSite(body.site);
  if (!site.languages[site.defaultLanguage]) {
    return fail("Builder vừa được cập nhật. Tải lại trang rồi sửa tiếp.", 400);
  }
  for (const code of languagesOf(site)) {
    const content = site.languages[code];
    if (!content) continue;
    const where = `Bản ${LANGUAGES[code].label}:`;
    if (!content.name) return fail(`${where} tên không được để trống.`, 400);
    if (!content.wordmark) return fail(`${where} chữ lớn không được để trống.`, 400);
    const untitled = content.work.projects.findIndex((project) => !project.title);
    if (untitled >= 0) return fail(`${where} dự án số ${untitled + 1} chưa có tên.`, 400);
  }

  site.updatedAt = new Date().toISOString();
  try {
    await publishSite(site, body.baseUpdatedAt, body.uploads ?? []);
    await writeSite(site).catch(() => undefined);
    return Response.json({ site });
  } catch (problem) {
    return fail(problem instanceof Error ? problem.message : "Không Publish được.", 502);
  }
}
