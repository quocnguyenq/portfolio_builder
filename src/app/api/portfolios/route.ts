import { NextResponse } from "next/server";
import { createEditKey, createId } from "@/lib/ids";
import { emptyPortfolio } from "@/lib/sample";
import { savePortfolio, slugTaken } from "@/lib/store";
import { isValidSlug, slugify } from "@/lib/slug";

export async function POST() {
  const id = createId();
  const editKey = createEditKey();
  let slug = `ban-${id.slice(-6)}`;
  if (!isValidSlug(slug) || (await slugTaken(slug))) {
    slug = `ban-${createId("s").slice(-8)}`;
  }
  const portfolio = emptyPortfolio({ id, editKey, slug: slugify(slug) || slug });
  await savePortfolio(portfolio);
  return NextResponse.json({
    id: portfolio.id,
    editKey: portfolio.editKey,
    slug: portfolio.slug,
  });
}
