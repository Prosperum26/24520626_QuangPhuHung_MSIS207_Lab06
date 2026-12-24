# Deploy Homework Lab 06

Mô hình (giống Lab05): **MongoDB Atlas M0** (database) → **Render** (API Express) → **Firebase Hosting** (web React). Ảnh nằm ở Cloudinary, realtime qua Pusher, lỗi và Web Vitals gửi về Sentry.
Bạn tự tạo service và tự dán secret vào dashboard. Không dán secret vào chat, không commit vào repo.

Làm đúng thứ tự, vì bước sau cần URL của bước trước. `<project-id>` là Firebase project đang dùng cho đăng nhập Google (dùng lại project của Lab05).

## 0. Sentry (U-01)

1. sentry.io → **Create project** → platform **React** → copy **DSN**.
2. Điền `VITE_SENTRY_DSN=<dsn>` vào `Homework_Lab06/.env`. DSN là giá trị công khai (nằm trong bundle), nhưng vẫn không commit `.env`.
3. Thử ở local: `npm run dev`, mở `http://localhost:5173/?sentry-test=1` → trong Sentry → **Issues** có event `Lab06 Sentry test event`. Chụp màn hình vào `evidence/hw3/` (U-02).

## 1. MongoDB Atlas (U-05)

1. Dùng lại cluster **M0** của Lab05 (Atlas luôn là replica set nên Change Streams của HW1 chạy được).
2. **Connect → Drivers**: copy chuỗi kết nối, đổi tên database thành `lab06_homework` (đặt trước dấu `?`):
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/lab06_homework?retryWrites=true&w=majority`
3. Không cần seed tay: API tự seed 10 trận của Man Dan FC khi collection `matches` còn trống.
4. Đã làm 24/12: chuỗi Lab05 nằm trong `.env` ở biến `MONGODB_URI_ATLAS` (đã thử kết nối và seed). Lúc tạo Render chỉ cần copy giá trị đó vào `MONGODB_URI`.

## 2. Render: API (U-06)

**New → Web Service**, chọn repo GitHub `24520626_QuangPhuHung_MSIS207_Lab06`.

| Mục | Giá trị |
|---|---|
| Root Directory | `Homework_Lab06` |
| Runtime | Node (Render đọc `engines`/mặc định; cần Node ≥ 24.12) |
| Build Command | `npm ci && npm run build -w apps/api` |
| Start Command | `npm start -w apps/api` |
| Health Check Path | `/api/v2/health` |
| Instance | Free |

**Environment Variables**:

| Biến | Giá trị | Secret |
|---|---|---|
| `NODE_VERSION` | `24` | không |
| `MONGODB_URI` | chuỗi Atlas ở bước 1 | có |
| `CLIENT_ORIGIN` | `https://msis207-lab06.web.app,https://msis207-lab06.firebaseapp.com` | không |
| `TRUST_PROXY` | `1` | không |
| `CLOUDINARY_URL` | `cloudinary://<key>:<secret>@<cloud>` | có |
| `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_CLUSTER` | từ Pusher dashboard | không |
| `PUSHER_SECRET` | từ Pusher dashboard | có |
| `FIREBASE_PROJECT_ID` | `<project-id>` | không |
| `DATABASE_URL` (tùy chọn, A2) | Postgres của Render (New → PostgreSQL, Free) hoặc bỏ trống | có |

Không có `DATABASE_URL` thì `/api/v2/moderation/*` trả 503, các phần khác vẫn chạy. Có thì thêm `&& npx prisma migrate deploy -w apps/api` vào cuối Build Command.

API chỉ **xác minh** ID token nên chỉ cần `FIREBASE_PROJECT_ID`, không cần file service account.

Kiểm tra sau khi deploy xong:

- `https://<render-app>.onrender.com/api/v2/health` trả `{"status":"ok"}`.
- `https://<render-app>.onrender.com/api/v2/streak` trả JSON có `"streak":4`.
- Log Render có dòng `api listening on ... (cloudinary: on)`.

> Gói free tự ngủ sau 15 phút không có request; request đầu tiên mất khoảng 50 giây. Trước khi demo, mở `/api/v2/health` một lần.

## 3. Firebase Hosting: web (U-07)

1. ~~Tạo site~~ Đã làm 24/12: site `msis207-lab06` trong project `msis207-lab05` (`hosting:sites:create`), URL https://msis207-lab06.web.app. [.firebaserc](.firebaserc) đặt project mặc định.
2. **Authentication → Settings → Authorized domains**: thêm `msis207-lab06.web.app` và `msis207-lab06.firebaseapp.com`, nếu không popup Google báo `auth/unauthorized-domain`.
3. Trong `Homework_Lab06/.env` đặt `VITE_API_URL=https://<render-app>.onrender.com` (không có `/` ở cuối). Vite ghi các biến `VITE_*` vào bundle lúc build.
4. Build và deploy từ `Homework_Lab06`:

   ```bash
   npm run build -w apps/web
   # CLI 15.39.0 đã có trong npx cache và đã đăng nhập từ Lab05. `npx firebase-tools` không ghi version sẽ đòi tải bản mới nhất,
   # nên ghi rõ version (hoặc gọi thẳng binary trong cache) để khỏi tải lại:
   npx firebase-tools@15.39.0 deploy --only hosting
   ```

Đổi `VITE_API_URL` hay biến `VITE_*` nào thì phải build và deploy lại web.

## 4. Kiểm chứng sau deploy

- [ ] `https://msis207-lab06.web.app/streak`: hiện 4 trận thua, hạng 7/8. Mở 2 tab, đăng nhập ở tab 1 rồi nhập một trận thắng: tab 2 tự cập nhật (Pusher `streak` / `updated`).
- [ ] `/feed`: đăng nhập, đăng ảnh, tab thứ hai thấy bài mới.
- [ ] Gọi `POST /api/v2/matches` không kèm token: nhận 401.
- [ ] Sentry nhận event có transaction `pageload` (LCP, CLS) và INP sau khi bấm vài nút.
- [ ] Lighthouse (Accessibility) ở `/feed`, `/streak`, `/` ≥ 95 (U-08).
- [ ] Ghi URL web và API vào [README.md](README.md).
