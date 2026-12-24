# Lighthouse (H3-07, A4-03), 24/12

Lệnh: `node tests/e2e/lighthouse.mjs http://localhost:5173` (Lighthouse 13 qua Node API, Chromium của Playwright, headless, cấu hình mặc định mobile + throttling).
Chạy trên bản build production (`vite preview`) với api dev ở :3001 (Mongo Docker, dữ liệu seed thật). Báo cáo HTML đầy đủ trong `lighthouse/`.

| Trang | Accessibility | Best Practices | Performance | SEO |
|---|---|---|---|---|
| / | 100 | 100 | 97 | 100 |
| /feed | 100 | 100 | 95 | 100 |
| /streak | 100 | 100 | 93 | 100 |
| /pulse/reels | 100 | 100 | 99 | 100 |
| /agent-console | 100 | 100 | 94 | 100 |

Lần chạy đầu Accessibility đã 100 nhưng Best Practices 96 (thiếu `favicon.ico` → lỗi 404 trong console) và SEO 82 (thiếu meta description, thiếu `robots.txt`).
Đã thêm `public/favicon.svg`, `public/robots.txt` và `<meta name="description">` rồi chạy lại ra bảng trên.

Audit a11y tự động khác (chạy trong CI): `tests/e2e/specs/a11y.spec.ts`, kết quả ở `a11y-audit.txt`.
