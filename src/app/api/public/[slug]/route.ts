import { NextResponse } from "next/server";
import { canViewPublic } from "@/lib/access";
import { SAMPLE_PORTFOLIO } from "@/lib/sample";
import { getPortfolioBySlug } from "@/lib/store";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params;
  if (slug === SAMPLE_PORTFOLIO.slug) {
    return NextResponse.json(SAMPLE_PORTFOLIO);
  }
  const portfolio = await getPortfolioBySlug(slug);
  if (!portfolio || !canViewPublic(portfolio)) {
    return NextResponse.json({ error: "Portfolio này chưa được chia sẻ." }, { status: 404 });
  }
  const publicPortfolio = { ...portfolio, editKey: "" };
  return NextResponse.json(publicPortfolio);
}
