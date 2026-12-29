import Link from "next/link";

export default function NotFound() {
  return (
    <main className="section">
      <h1 className="display">Không mở được trang này.</h1>
      <p className="lead">Portfolio có thể đang riêng tư, hoặc đường dẫn đã đổi.</p>
      <p>
        <Link href="/">Về trang chủ</Link>
      </p>
    </main>
  );
}
