import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Builder } from "@/components/builder/Builder";
import { Login } from "@/components/builder/Login";
import { builderEnabled, hasPassword, isLoggedIn } from "@/lib/builder-auth";
import { fonts } from "@/lib/fonts";
import { readSite } from "@/lib/site-store";

export default function BuilderPage() {
  if (!builderEnabled) notFound();
  return (
    <Suspense fallback={<p className="bd-gate">Đang mở Builder…</p>}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  if (await isLoggedIn()) return <Builder initial={readSite()} fonts={fonts} />;
  if (hasPassword()) return <Login />;
  return (
    <p className="bd-gate">
      Thêm dòng BUILDER_PASSWORD=mật-khẩu vào file .env.local rồi tải lại trang.
    </p>
  );
}
