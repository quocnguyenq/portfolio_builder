import { Suspense } from "react";
import { StudioApp } from "@/components/studio/StudioApp";

type Props = {
  searchParams: Promise<{ id?: string; key?: string }>;
};

async function StudioLoader({ searchParams }: Props) {
  const params = await searchParams;
  return <StudioApp id={params.id ?? ""} editKey={params.key ?? ""} />;
}

export default function StudioPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="section">Đang mở studio…</p>}>
      <StudioLoader searchParams={searchParams} />
    </Suspense>
  );
}
