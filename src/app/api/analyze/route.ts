import { NextResponse } from "next/server";

export const maxDuration = 60;
import { canEdit } from "@/lib/access";
import { analyzeReference } from "@/lib/analyze";
import { getPortfolio } from "@/lib/store";

export async function POST(request: Request) {
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const key = String(form.get("key") ?? "");
  const file = form.get("file");
  const portfolio = await getPortfolio(id);
  if (!portfolio || !canEdit(portfolio, key)) {
    return NextResponse.json({ error: "Không phân tích được mẫu." }, { status: 403 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Hãy chọn một ảnh mẫu." }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const result = await analyzeReference(bytes, file.type || "image/jpeg");
  return NextResponse.json(result);
}
