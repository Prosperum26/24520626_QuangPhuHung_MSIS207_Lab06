# Deploy live (H3-06, C-06), 24/12/2026

- Web (Firebase Hosting): https://msis207-lab06.web.app (site `msis207-lab06` trong project `msis207-lab05`)
- API (Render, Node 24, free): https://two4520626-quangphuhung-msis207-lab06.onrender.com
- Database: MongoDB Atlas M0 (cluster Lab05), database `lab06_homework`. API không có `DATABASE_URL` nên `/api/v2/moderation/*` trả 503 (A2 chỉ chạy local).

## API (curl)
```
GET /api/v2/health -> 200
GET /api/v2/streak -> 200
GET /api/v2/reels -> 200
GET /api/v2/petition -> 200
GET /api/v2/posts -> 200
POST /api/v2/media/sign (không token) -> 401
POST /api/v2/media/sign (token giả)   -> 401
Origin web.app  -> access-control-allow-origin: https://msis207-lab06.web.app
Origin evil     -> 0 header Access-Control-Allow-Origin
content-security-policy: default-src 'none';frame-ancestors 'none';base-uri 'none';form-action 'none'
strict-transport-security: max-age=31536000; includeSubDomains; preload
x-content-type-options: nosniff
```

## Web (Playwright + axe trên bản live)
```
/, /streak, /pulse/reels, /feed: axe (WCAG 2.2 AA) 0 vi phạm
API gọi từ web: GET /api/v2/petition|streak|reels|posts đều 200 (CORS qua origin web.app)
Pusher: kết nối wss://ws-ap1.pusher.com (1 socket dùng chung)
Sentry: 5 envelope trả 200 (mở /?sentry-test=1)
Console warning/error: không có
```

Ảnh: hub.png, streak.png, reels.png, feed.png. Bundle web đã build với VITE_API_URL trỏ Render (không còn localhost:3001).
