import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { canViewPublic } from "@/lib/access";
import { SAMPLE_PORTFOLIO } from "@/lib/sample";
import { getPortfolioBySlug } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

async function PublicPortfolio({ params }: Props) {
  const { slug } = await params;
  const portfolio = slug === SAMPLE_PORTFOLIO.slug ? SAMPLE_PORTFOLIO : await getPortfolioBySlug(slug);
  if (!portfolio || (slug !== SAMPLE_PORTFOLIO.slug && !canViewPublic(portfolio))) {
    notFound();
  }
  return <PortfolioView portfolio={portfolio} />;
}

export default function PublicPortfolioPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="section">Đang mở portfolio…</p>}>
      <PublicPortfolio params={params} />
    </Suspense>
  );
}
