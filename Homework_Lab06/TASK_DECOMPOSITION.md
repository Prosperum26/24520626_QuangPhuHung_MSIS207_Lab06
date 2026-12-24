# WBS — Homework Lab 06 (HW1–3, bonus A1–A4, capstone)

> Bản đồ folder: [README.md](README.md). Nguồn đề: [docs/Context.md](../docs/Context.md) (slide 19–21, 30–32, 36–45; chỗ slide sai ghi ở mục 4 của file đó).
> Tick `[x]` chỉ khi đã chạy `npm run typecheck && npm run lint && npm run test` (và lệnh riêng của task) và thấy output thật.

## Nguyên tắc tăng tốc

- **Chép rồi sửa:** HW1 và HW2 lấy từ `Exercise_Lab06` (đã có test); capstone port từ `Lab05` (JS sang TS). Không tạo package dùng chung, vì Exercise và Homework là hai bài nộp riêng.
- **Đã chốt:** đăng nhập bằng Google popup (như Lab05); làm **cả 4 bonus A1–A4** (lấy điểm cộng), A2 xếp cuối vì phải tải thêm Postgres và Prisma; CI chạy matrix cho cả 2 khối; deploy và Sentry làm thật.
- **Giả lập hợp lý (ghi rõ trong report):** shim `navigator.modelContext` (không trình duyệt nào có), dữ liệu Man Dan FC bịa, agent chạy bằng model kịch bản khi chưa có key Gemini, luồng token của `/agent-console` do api tạo ra.
- Chỗ slide sai thì theo bảng §4 trong `docs/Context.md` và ghi "slide ghi X, thay bằng Y" trong report.

## Việc cần bạn làm (mình không tự làm được)

Không dán secret vào chat: điền thẳng vào `Homework_Lab06/.env` (đã gitignore) hoặc dashboard của dịch vụ.

| ID | Việc | Cần trước task | Cách làm | Mình làm gì sau đó |
|---|---|---|---|---|
| U-01 | Tạo Sentry (miễn phí) | H3-04 | sentry.io → Create project → platform **React** → copy **DSN** vào `VITE_SENTRY_DSN` | Cài đặt, bắn event thử |
| ~~U-02~~ ✓ | Chụp ảnh event trên Sentry | H3-04 | Vào Issues, chụp màn hình event thử và lỗi LCP/INP (nếu có) vào `evidence/hw3/` | Ghi vào report |
| U-03 | ~~Key Gemini + tên model~~ **Bỏ** (24/12: không có key, dùng model kịch bản) | H2-04, A3-02 | Điền `GOOGLE_GENERATIVE_AI_API_KEY`, `QA_AGENT_MODEL`. **Bỏ qua được**: mình chạy bằng model kịch bản và ghi rõ trong report | Chạy agent thật |
| U-04 | Đăng nhập Google và đăng 1 ảnh thật | H1-03 | `npm run dev`, mở `/feed`, đăng nhập, đăng ảnh, báo kết quả | Chụp bằng chứng, sửa lỗi nếu có |
| ~~U-05~~ ✓ | MongoDB Atlas (24/12: lấy chuỗi Lab05 vào `MONGODB_URI_ATLAS` trong `.env`, đã kết nối và seed) | H3-06 | Dùng lại cluster M0 của Lab05, thêm database `lab06_homework`, copy chuỗi kết nối vào `MONGODB_URI` (bản deploy) | Seed dữ liệu, kiểm |
| U-06 | Render | H3-06 | New → Web Service từ repo GitHub Lab06, **Root Directory** `Homework_Lab06`, điền biến môi trường theo [DEPLOY.md](DEPLOY.md) (không cần file service account) | Kiểm health và 401 sau deploy |
| U-07 | Firebase Hosting | H3-06 | ~~login, tạo site~~ (24/12: CLI đã đăng nhập từ Lab05, mình đã tạo site `msis207-lab06`); **còn**: thêm `msis207-lab06.web.app` vào Authentication → Authorized domains | Build và `deploy --only hosting` |
| ~~U-08~~ ✓ | Lighthouse Accessibility (24/12: mình tự chạy bằng `tests/e2e/lighthouse.mjs`, 100 điểm cả 5 trang, không cần bạn làm) | H3-07, A4-03 | Edge DevTools → Lighthouse → Accessibility, chụp điểm các trang `/feed`, `/streak`, `/` | Sửa nếu < 95 |
| ~~U-09~~ ✓ OK 24/12 | Cho phép đẩy secret GitHub (chỉ khi làm A3 thật) | A3-03 | Trả lời "ok" để mình `gh secret set` key Gemini từ `.env` (không in ra), và bật branch protection cho `main` | Làm và chụp bằng chứng |
| ~~U-11~~ ✓ OK 24/12 | Cho phép tải thêm cho A2 | A2-01 | Trả lời "ok" để mình kéo image `postgres:17` (khoảng 150 MB) và cài `prisma` (npm). Nếu không đồng ý thì A2 để trống | Làm A2 |
| ~~U-10~~ ✓ 24/12: 12 mục đã dựng từ git log (bạn đọc lại bằng lời mình) | Viết `AI_FAILURE_AUDIT.md` | Trước khi nộp | Dựa trên bản nháp trong `Exercise_Lab06/evidence/ex3-audit-drafts.md` và lỗi mới | – |

## H0 — Nền (chép từ Exercise)

| ID | Việc | Xong khi |
|---|---|---|
| [x] H0-00 | Workspace `apps/web`, `apps/api`, `packages/mcp-audit-server`, `tests/e2e`; tsconfig strict, ESLint, Vitest, Playwright | `typecheck`, `lint`, `test`, `build` pass trên khung rỗng |
| [x] H0-01 | api: chép `env`, `app`, `auth`, `media`, `models/Post`, `routes`, `realtime` và test từ `Exercise_Lab06/api`; thêm CORS theo `CLIENT_ORIGIN` và `TRUST_PROXY`; DB `lab06_homework`; folder Cloudinary `evidence-feed` | `npm run test -w apps/api` pass (gồm 401, 400, magic bytes, 413) |
| [x] H0-02 | web: chép `lib/` (firebase, api, useAuthUser, usePusherDelta, uploadWithProgress), `types/`; Router v7 (`/`, `/feed`, `/streak`), layout, skip link; **nút đăng nhập Google popup** thay `AuthDialog` | Test điều hướng; test đăng nhập với Firebase giả; không warning console |
| [x] H0-03 | `.github/workflows/ci.yml` chuyển thành **matrix** `[Exercise_Lab06, Homework_Lab06]` (`npm run audit --if-present`) | Cả hai khối xanh trên GitHub |

## H1 — Media Social Platform (slide 19, 30)

| ID | Việc | Xong khi |
|---|---|---|
| [x] H1-01 | web: `StoriesCarousel` (stories sự cố, cuộn bằng bàn phím) và `EvidencePostCard` (`<button aria-pressed>`, `loading="lazy"`, `key` ở `.map()`) | Test role/aria; không warning |
| [x] H1-02 | web: `UploadComposer` (chép `MediaUpload` của Ex1: XHR có progress, lỗi `role="alert"`) và `useSocialFeed`: delta dedupe (Challenge B) + optimistic cơ bản (thẻ "đang gửi" thay bằng thẻ thật) | Test: event trùng không nhân đôi; lỗi thì thẻ tạm biến mất |
| [x] H1-03 | Chạy thật: đăng nhập Google và đăng ảnh (**U-04**) | Ảnh trên Cloudinary hiện ở tab thứ hai qua Pusher |
| [x] H1-04 | Bằng chứng HW1: e2e `EVIDENCE=1`, log 401/400, quét bundle không có secret | `evidence/hw1/` |

## H2 — Custom Web-Dev MCP Server & QA Agent (slide 20, 31)

| ID | Việc | Xong khi |
|---|---|---|
| [x] H2-01 | Chép `mcp/src` của Exercise vào `packages/mcp-audit-server`; đổi `check_env_leaks` thành `scan_env_secrets` | Client test list được tool; test cũ vẫn pass |
| [x] H2-02 | `audit_wcag_route`: Playwright mở URL, `ariaSnapshot()`, bắt nút/link/ô nhập không tên, ảnh thiếu `alt`, heading nhảy cấp; `outputSchema` + `structuredContent` (Challenge C) | Test với trang HTML dựng ngay trong test: có lỗi thì báo đúng; stdout chỉ có JSON-RPC |
| [x] H2-03 | `propose_a11y_patch` (`readOnlyHint: false`): nhận `{file, line, ariaLabel}`, trả unified diff, chỉ ghi file khi `apply: true` | Test: mặc định không ghi; `apply: true` mới ghi; không thoát khỏi thư mục gốc |
| [x] H2-04 | `qaAgent`: `isStepCount(15)`, `toolApproval: { propose_a11y_patch: 'user-approval' }`; CLI có `--mock` chạy model kịch bản, có key (**U-03**) thì chạy thật | Test mock: ≤ 15 bước, chờ duyệt mới ghi (chốt 24/12: không có key Gemini, nộp bằng model kịch bản) |
| [x] H2-05 | `AGENTS.md` ghi 3 tool và giới hạn agent; bằng chứng | `evidence/hw2/` (log smoke, transcript agent) |

## H3 — Man Dan FC Tracker, CI/CD, Sentry, deploy (slide 21, 32)

| ID | Việc | Xong khi |
|---|---|---|
| [x] H3-01 | api: hàm thuần `computeStreak` (chuỗi thua liên tiếp) và `computeStanding` (hạng, "thứ 2 từ dưới", delta) | Test biên: danh sách rỗng, hòa cắt chuỗi, bằng điểm |
| [x] H3-02 | api: model `Match`, bảng xếp hạng bịa để seed, `GET /api/v2/streak`, `POST /api/v2/matches` (cần token), Pusher `streak` / `updated` | supertest; không token → 401 |
| [x] H3-03 | web: `/streak` (số chuỗi thua, bảng hạng, stories fan dùng lại `StoriesCarousel`), cập nhật realtime | Test + e2e |
| [x] H3-04 | `lib/observability.ts`: Sentry + `browserTracingIntegration()` + ErrorBoundary (**U-01**); kiểm LCP/INP có tự được đo không | Test: không DSN thì không khởi tạo; event thử hiện trên Sentry (**U-02** xong 24/12: `evidence/hw3/sentry-*.png`, đã che IP; LCP 1756 ms, INP 48 ms, CLS 0 được đo tự động) |
| [x] H3-05 | e2e Homework (`tests/e2e`): feed, streak, kiểm tên nút; CI chạy trong matrix | CI xanh |
| [x] H3-06 | `DEPLOY.md` (chép từ Lab05, sửa cho monorepo), `firebase.json`; deploy theo **U-05, U-06, U-07** | URL live; 401 đúng; Pusher realtime chạy trên bản deploy (`evidence/deploy/live.md`: web https://msis207-lab06.web.app, API trên Render) |
| [x] H3-07 | README kiến trúc, Lighthouse (**U-08**) ≥ 95, bằng chứng | `evidence/hw3/`, Lighthouse ở `evidence/a4/lighthouse.md` (100 a11y cả 5 trang) |

## A1 — Optimistic UI, Idempotency, Offline Queue (slide 36)

| ID | Việc | Xong khi |
|---|---|---|
| [x] A1-01 | api: `clientRequestId` unique index; trùng thì trả 200 bản đã lưu | Test: 2 request cùng id chỉ tạo 1 bản ghi |
| [x] A1-02 | web: `useOptimistic` + `crypto.randomUUID()`; bỏ event Pusher trùng `clientRequestId`; rollback và nút thử lại khi lỗi | Test: không có thẻ đôi; timeout thì rollback |
| [x] A1-03 | web: hàng đợi IndexedDB, badge "Pending Sync", flush khi `online` (`fake-indexeddb` cho test) | Test: offline lưu hàng đợi, online thì gửi đúng 1 lần |

## A2 — PostgreSQL + MongoDB (slide 37), làm cuối, cần **U-11**

Postgres chỉ chứa user, role và audit log; post, reel, streak vẫn ở MongoDB. Redis rate limit là OPTIONAL trong đề, không làm.

| ID | Việc | Xong khi |
|---|---|---|
| [x] A2-01 | `docker compose --profile bonus up -d`; Prisma schema `User`, `Role`, `UserRole`, `ModerationLog` (index `(targetId, actionTimestamp)`), migration | `prisma migrate dev` chạy được (Prisma 7: Prisma 8 đổi mô hình contract; trigger chặn UPDATE/DELETE/TRUNCATE; `evidence/a2/tests.txt`) |
| [x] A2-02 | api: middleware `requireRole('moderator')` (tra role theo Firebase `uid`) | Test: không phải moderator → 403 |
| [x] A2-03 | api: moderator verify post thì ghi audit log (append-only, insert tham số hóa) | Test: không có route sửa hay xóa log |
| [x] A2-04 | web: `/admin/audit` xem log | e2e |

## A3 — Streamable HTTP MCP PR Reviewer (slide 38)

| ID | Việc | Xong khi |
|---|---|---|
| [x] A3-01 | `http.ts`: `createMcpHandler`, bind `127.0.0.1`, `Origin` ngoài allowlist → 403, kiểm `MCP-Protocol-Version` | Test 403 và 200 |
| [x] A3-02 | Script review: build web, chạy preview, gọi tool qua HTTP, tóm tắt thành bảng Markdown (Gemini qua `@google/genai` nếu có key, nếu không thì dùng template) | Chạy local ra file review |
| [x] A3-03 | `.github/workflows/pr-review.yml`: `pull_request` (không dùng secret cho PR từ fork), quyền `pull-requests: write` + `contents: read`, comment bảng lên PR; PR thử; branch protection (**U-09**) | PR thử có comment; ảnh vào `evidence/a3/` (PR #1: ❌ rồi ✅, branch protection 3 check) |

## A4 — Security, Magic-Byte, INP (slide 39)

| ID | Việc | Xong khi |
|---|---|---|
| [x] A4-01 | api: header CSP, HSTS, `nosniff` (`helmet`), CORS allowlist; magic bytes đã chép ở H0-01, chỉ cần đối chiếu | Test header; test file giả đuôi |
| [x] A4-02 | web: `/agent-console` nhận luồng token do api tạo (giả lập), gom cập nhật bằng `startTransition` hoặc `requestAnimationFrame`; Playwright đo thời gian sự kiện dài nhất trước và sau | Số liệu trước/sau trong `evidence/a4/` (`inp-measure.md`: event dài nhất 64 → 48 ms) |
| [x] A4-03 | Audit a11y: 44px, contrast 4.5:1, `:focus-visible`, không keyboard trap; Lighthouse ≥ 95 (**U-08**) | `evidence/a4/` |

## C — Capstone S3T Pulse bản gọn (slide 40–45)

| ID | Milestone | Việc | Xong khi |
|---|---|---|---|
| [x] C-01 | M1 | Hub `/` với 2 thẻ Track A / Track B và số liệu live (số chữ ký petition, chuỗi thua hiện tại) | e2e hub |
| [x] C-02 | M2 | Port Lab05 `features/reels` sang TS: `/pulse/reels` (scroll-snap, IntersectionObserver, `play().catch()`), model `Reel`, 4 clip (368 KB) | Test cleanup của observer |
| [x] C-03 | M2 | Port petition: `AppealSignature` unique, `$inc`, Pusher `petition` / `signed` | Stress 50 request đồng thời ra đúng số |
| [x] C-04 | M3 | Port WebMCP: shim, `ConsentDialog`, tool, `/public/llms.txt` (từ Lab05) sang TS, không `any` | Test: từ chối consent thì không gọi API |
| [x] C-05 | M3 | `AGENTS.md` ghi schema tool của cả 2 agent | Review |
| [x] C-06 | M4 | CI + Sentry phủ trang capstone, deploy lại, hoàn thiện `AI_FAILURE_AUDIT.md` (**U-10**) | URL live, `evidence/capstone/` (24/12: CI, Sentry và deploy lại đã xong, xem `evidence/deploy/live.md`; còn **U-10**) |

## Thứ tự làm

H0 → H1 → H2 → H3 (U-01, U-05..07 nên xong sớm để deploy) → C → A1 → A4 → A3 → A2. Mỗi lượt một task ID, commit nhỏ, không `Co-Authored-By`.
