# Bày

Studio để làm portfolio: nhập hồ sơ, dự án, ảnh và quá trình; chọn một trong 10 giao diện hoặc tải mẫu để dựng trang tương ứng; xuất bản rồi chia sẻ bằng đường dẫn riêng.

## Chạy local

```bash
npm install
```

Tạo `.env.local`:

```
CURSOR_API_KEY=
GROK_MODEL=grok-4.7
```

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Chia sẻ

- Mỗi bản thảo có link chỉnh sửa dạng `/studio?id=...&key=...`.
- Mặc định trang riêng tư.
- Bật **Chia sẻ cho mọi người** rồi bấm **Tạo Portfolio** để mở `/p/ten-cua-ban`.

## Vercel

Thêm `CURSOR_API_KEY` vào Environment Variables. Key này dùng để đọc ảnh mẫu.

Ổ đĩa trên Vercel không giữ file lâu. Bật Blob trên project Vercel và thêm `BLOB_READ_WRITE_TOKEN` để portfolio và ảnh còn sau khi deploy.

Repo GitHub: `quocnguyenq/portfolio_builder`.
