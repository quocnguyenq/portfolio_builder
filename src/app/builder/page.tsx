import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Builder } from "@/components/builder/Builder";
import { Login } from "@/components/builder/Login";
import { builderEnabled, hasPassword, isLoggedIn } from "@/lib/builder-auth";
import { fonts } from "@/lib/fonts";
import { githubReady, readGithubSite } from "@/lib/github";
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
  if (await isLoggedIn()) {
    const initial =
      process.env.NODE_ENV !== "development" && githubReady()
        ? await readGithubSite().catch(() => readSite())
        : readSite();
    return <Builder initial={initial} fonts={fonts} canPublish={githubReady()} />;
  }
  if (hasPassword()) return <Login />;
  return (
    <p className="bd-gate">
      Thêm dòng BUILDER_PASSWORD=mật-khẩu vào file .env.local rồi tải lại trang.
    </p>
  );
}
