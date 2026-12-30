"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isLoggedIn, logIn } from "@/lib/builder-auth";
import { LANGUAGES } from "@/lib/languages";
import { languagesOf, type Site } from "@/lib/site";
import { cleanSite, readSite, writeSite } from "@/lib/site-store";

export async function logInAction(_previous: string, form: FormData) {
  if (!(await logIn(String(form.get("password") ?? "")))) return "Mật khẩu chưa đúng.";
  redirect("/builder");
}

export type SaveResult = { site: Site; error?: undefined } | { site?: undefined; error: string };

export async function saveSite(input: Site): Promise<SaveResult> {
  if (!(await isLoggedIn())) {
    return { error: "Phiên đăng nhập đã hết. Mở /builder ở tab khác, đăng nhập lại rồi bấm Lưu." };
  }
  const site = cleanSite(input);
  if (!site.languages[site.defaultLanguage]) {
    return { error: "Builder vừa được cập nhật. Tải lại trang rồi sửa tiếp." };
  }
  for (const code of languagesOf(site)) {
    const content = site.languages[code];
    if (!content) continue;
    const where = `Bản ${LANGUAGES[code].label}:`;
    if (!content.name) return { error: `${where} tên không được để trống.` };
    if (!content.wordmark) return { error: `${where} chữ lớn không được để trống.` };
    const untitled = content.work.projects.findIndex((project) => !project.title);
    if (untitled >= 0) return { error: `${where} dự án số ${untitled + 1} chưa có tên.` };
  }
  if (process.env.NODE_ENV === "development" && site.updatedAt !== readSite().updatedAt) {
    return {
      error: "Nội dung vừa được lưu từ một tab hoặc máy khác. Tải lại trang để lấy bản mới nhất.",
    };
  }

  site.updatedAt = new Date().toISOString();
  try {
    await writeSite(site);
    revalidatePath("/", "layout");
  } catch {
    // Vercel cannot keep these files; Publish sends them to GitHub instead.
  }
  return { site };
}
