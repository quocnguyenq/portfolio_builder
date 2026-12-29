import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, Newsreader } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin", "vietnamese"],
});

const sans = Figtree({
  variable: "--font-sans",
  subsets: ["latin"],
});

const serif = Newsreader({
  variable: "--font-serif",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: "Bày — làm portfolio để gửi đi",
  description:
    "Nhập việc đã làm, chọn một trong 10 giao diện, hoặc tải mẫu để dựng trang tương ứng. Xuất bản rồi chia sẻ bằng một đường dẫn.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${display.variable} ${sans.variable} ${serif.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
