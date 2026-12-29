import { NextResponse } from "next/server";
import { readUpload } from "@/lib/store";

type Params = { params: Promise<{ portfolioId: string; filename: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { portfolioId, filename } = await params;
  if (filename.includes("..") || portfolioId.includes("..")) {
    return new NextResponse("Not found", { status: 404 });
  }
  const bytes = await readUpload(portfolioId, filename);
  if (!bytes) return new NextResponse("Not found", { status: 404 });
  const type = filename.endsWith(".png")
    ? "image/png"
    : filename.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
