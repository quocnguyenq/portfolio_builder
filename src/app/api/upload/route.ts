import { NextResponse } from "next/server";
import { canEdit } from "@/lib/access";
import { createId } from "@/lib/ids";
import { getPortfolio, saveUpload } from "@/lib/store";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const key = String(form.get("key") ?? "");
  const file = form.get("file");
  const portfolio = await getPortfolio(id);
  if (!portfolio || !canEdit(portfolio, key)) {
    return NextResponse.json({ error: "Không tải được ảnh." }, { status: 403 });
  }
  if (!(file instanceof File) || !ALLOWED.has(file.type)) {
    return NextResponse.json({ error: "Chỉ nhận JPG, PNG hoặc WebP." }, { status: 400 });
  }
  if (file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "Ảnh tối đa 8MB." }, { status: 400 });
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const filename = `${createId("img")}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const url = await saveUpload(id, filename, bytes, file.type);
  return NextResponse.json({ url });
}
