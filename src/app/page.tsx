import Link from "next/link";
import { StartButton } from "@/components/landing/StartButton";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { SAMPLE_PORTFOLIO } from "@/lib/sample";
import { THEMES } from "@/lib/themes";

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" rel="home">
          Bày
        </Link>
        <nav className="nav-links">
          <a href="#giao-dien">Giao diện</a>
          <a href="#studio">Studio</a>
          <Link href="/p/mau">Xem mẫu</Link>
        </nav>
      </header>

      <section className="hero">
        <div>
          <h1 className="display">Bày việc của bạn thành một trang gửi đi được.</h1>
          <p>
            Nhập hồ sơ, dự án và ảnh. Chọn một giao diện có sẵn, hoặc tải mẫu để dựng trang theo bố cục đó.
          </p>
          <StartButton />
        </div>
        <div className="hero-preview">
          <PortfolioView portfolio={SAMPLE_PORTFOLIO} />
        </div>
      </section>

      <section className="section" id="cach-lam">
        <h2 className="display">Ba việc, theo đúng thứ tự người xem cần.</h2>
        <div className="steps">
          <p className="lead">
            Người xem portfolio thường hỏi: bạn làm gì, đã làm những việc nào, và liên hệ ra sao. Studio đi theo đúng thứ tự đó.
          </p>
          <div className="work-list">
            <article>
              <strong>Hồ sơ</strong>
              <p>Tên, vai trò, nơi ở, đoạn giới thiệu ngắn, email.</p>
            </article>
            <article>
              <strong>Dự án</strong>
              <p>Từng việc: ảnh bìa, vai trò, năm, tóm tắt, và quá trình làm.</p>
            </article>
            <article>
              <strong>Xuất bản</strong>
              <p>Bấm Tạo Portfolio. Bật chia sẻ thì có đường dẫn riêng để gửi.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" id="giao-dien">
        <h2 className="display">Mười giao diện đang được dùng cho portfolio.</h2>
        <p className="lead">Mỗi giao diện đổi bố cục, chữ và mật độ. Không phải cùng một khung rồi đổi màu.</p>
        <div className="theme-strip">
          {THEMES.map((theme) => (
            <div className="theme-chip" key={theme.id}>
              <div
                className="theme-swatch"
                style={{ background: theme.paper, borderBottom: `8px solid ${theme.accent}` }}
              />
              <span>{theme.name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="mau">
        <h2 className="display">Có sẵn một trang thì tải lên.</h2>
        <p className="lead">
          Studio đọc ảnh mẫu: màu nền, màu chữ, kiểu chữ, lưới hay ảnh tràn. Rồi áp vào nội dung bạn đã nhập.
        </p>
      </section>

      <section className="section" id="studio">
        <h2 className="display">Studio giữ bản nháp bên trái, trang thật bên phải.</h2>
        <p className="lead">
          Sửa tên dự án thì xem ngay trên trang. Ảnh tải lên nằm trong từng dự án. Quá trình làm việc nằm dưới phần tóm tắt, vì nhiều người xem portfolio hỏi đúng chỗ đó.
        </p>
      </section>

      <section className="section" id="chia-se">
        <h2 className="display">Mỗi người một đường dẫn. Mặc định vẫn riêng tư.</h2>
        <p className="lead">
          Link chỉnh sửa chỉ dành cho bạn. Khi chọn chia sẻ cho mọi người, trang công khai nằm ở `/p/ten-cua-ban`. Tắt chia sẻ thì người ngoài không mở được.
        </p>
      </section>

      <section className="section">
        <h2 className="display">Trang mẫu đang mở sẵn.</h2>
        <p className="lead">Đây là nội dung mẫu, không phải hồ sơ thật.</p>
        <p>
          <Link href="/p/mau">Mở portfolio mẫu</Link>
        </p>
      </section>

      <section className="section">
        <h2 className="display">Khi đã có việc để kể, bắt đầu từ studio.</h2>
        <StartButton label="Tạo bản thảo" />
      </section>
    </main>
  );
}
