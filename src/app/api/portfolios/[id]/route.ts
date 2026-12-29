import { NextResponse } from "next/server";
import { canEdit } from "@/lib/access";
import { isValidSlug, slugify } from "@/lib/slug";
import { getPortfolio, savePortfolio, slugTaken } from "@/lib/store";
import type { Portfolio } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  const key = new URL(request.url).searchParams.get("key");
  const portfolio = await getPortfolio(id);
  if (!portfolio || !canEdit(portfolio, key)) {
    return NextResponse.json({ error: "Không tìm thấy bản thảo." }, { status: 404 });
  }
  return NextResponse.json(portfolio);
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = (await request.json()) as Partial<Portfolio> & { editKey?: string };
  const portfolio = await getPortfolio(id);
  if (!portfolio || !canEdit(portfolio, body.editKey)) {
    return NextResponse.json({ error: "Không sửa được bản thảo này." }, { status: 403 });
  }

  const nextSlug = body.slug ? slugify(body.slug) : portfolio.slug;
  if (!isValidSlug(nextSlug)) {
    return NextResponse.json({ error: "Đường dẫn chưa hợp lệ." }, { status: 400 });
  }
  if (await slugTaken(nextSlug, portfolio.id)) {
    return NextResponse.json({ error: "Đường dẫn này đã có người dùng." }, { status: 409 });
  }

  const updated: Portfolio = {
    ...portfolio,
    slug: nextSlug,
    visibility: body.visibility ?? portfolio.visibility,
    published: body.published ?? portfolio.published,
    themeId: body.themeId ?? portfolio.themeId,
    customTheme: body.customTheme ?? portfolio.customTheme,
    profile: body.profile ?? portfolio.profile,
    projects: body.projects ?? portfolio.projects,
    updatedAt: new Date().toISOString(),
  };
  await savePortfolio(updated);
  return NextResponse.json(updated);
}
