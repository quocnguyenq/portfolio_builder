import type { Portfolio } from "./types";

export function emptyPortfolio( partial: Pick<Portfolio, "id" | "editKey" | "slug">): Portfolio {
  const now = new Date().toISOString();
  return {
    ...partial,
    visibility: "private",
    published: false,
    themeId: "editorial",
    profile: {
      name: "",
      role: "",
      location: "",
      bio: "",
      email: "",
      website: "",
      links: [],
    },
    projects: [],
    createdAt: now,
    updatedAt: now,
  };
}

export const SAMPLE_PORTFOLIO: Portfolio = {
  id: "sample",
  editKey: "sample",
  slug: "mau",
  visibility: "public",
  published: true,
  themeId: "editorial",
  profile: {
    name: "Lê Minh Châu",
    role: "Product designer",
    location: "Đà Nẵng",
    bio: "Thiết kế sản phẩm số cho các nhóm nhỏ. Tập trung vào luồng đặt chỗ, bảng điều khiển và hệ thống giao diện.",
    email: "chau@example.com",
    website: "https://example.com",
    links: [
      { label: "LinkedIn", url: "https://linkedin.com" },
      { label: "Read.cv", url: "https://read.cv" },
    ],
  },
  projects: [
    {
      id: "pj1",
      title: "Đặt lịch phòng khám",
      year: "2025",
      role: "Lead designer",
      summary: "Rút bước đặt lịch từ 7 xuống 3, giữ nguyên xác nhận bảo hiểm.",
      images: [],
      process: "Phỏng vấn lễ tân, vẽ luồng trên giấy, thử với 6 bệnh nhân trước khi chuyển sang giao diện.",
    },
    {
      id: "pj2",
      title: "Kho nội dung nhà xuất bản",
      year: "2024",
      role: "Designer",
      summary: "Sắp lại mục lục, bản thảo và quyền truy cập cho biên tập viên làm việc cùng lúc.",
      images: [],
      process: "Ngồi cạnh biên tập trong hai tuần, ghi từng lần họ phải hỏi nhau file đang ở đâu.",
    },
    {
      id: "pj3",
      title: "Bảng tồn kho cửa hàng",
      year: "2024",
      role: "Designer",
      summary: "Một màn hình cho ca sáng: hàng sắp hết, đơn chờ, và ghi chú từ ca trước.",
      images: [],
      process: "Làm bản giấy dán tại quầy thu ngân, chỉnh theo ca thật trong 10 ngày.",
    },
  ],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};
