# Homework Lab 06 (HW1–3, bonus A1–A4, capstone S3T Pulse)

Một npm workspace theo repo tree slide 34: `apps/web`, `apps/api`, `packages/mcp-audit-server`, `tests/e2e`. HW1–3 dùng chung auth, database, Pusher và layout. Bonus mở rộng code của HW, còn capstone là app này cộng thêm Track A và trang hub.

**Thầy chấm phần nào thì xem đúng mục của phần đó bên dưới.**

## 1. Bản đồ tổng

| Phần | Route / lệnh | Code web | Code api / package | Task ID | Bằng chứng |
|---|---|---|---|---|---|
| Nền dùng chung | – | `apps/web/src/lib/`, `apps/web/src/app/` | `apps/api/src/{env.ts,app.ts,middleware,media,realtime}/` | `H0` | – |
| **HW1** Media Social Platform | `/feed` | `apps/web/src/features/feed/` | `apps/api/src/routes/{media,posts}.ts`, `models/Post.ts` | `H1` | `evidence/hw1/` |
| **HW2** MCP server + QA agent | `npm run mcp -w packages/mcp-audit-server` | – | `packages/mcp-audit-server/src/{tools,agent}/` | `H2` | `evidence/hw2/` |
| **HW3** Man Dan FC tracker, CI, Sentry | `/streak` | `apps/web/src/features/streak/`, `apps/web/src/lib/observability.ts` | `apps/api/src/routes/streak.ts`, `streak/{compute,seed}.ts`, `models/Match.ts`, `../.github/workflows/ci.yml` | `H3` | `evidence/hw3/` |
| **A1** Optimistic + idempotency + offline | `/feed` | `features/feed/` (`useOptimistic`, `offlineQueue.ts`) | `clientRequestId` unique trong `Post` | `A1` | `evidence/a1/` |
| **A2** PostgreSQL RBAC + audit log | `/admin/audit` | `features/admin/` | `apps/api/prisma/` (Prisma 7, migration có trigger append-only), `apps/api/src/{rbac,routes/moderation.ts}` | `A2` | `evidence/a2/` |
| **A3** MCP PR reviewer (Streamable HTTP) | `npm run mcp:http -w packages/mcp-audit-server` (`POST 127.0.0.1:3333/mcp`), `npm run review -w packages/mcp-audit-server` | – | `packages/mcp-audit-server/src/{http,review}.ts`, `../.github/workflows/pr-review.yml` | `A3` | `evidence/a3/` |
| **A4** Security + INP hardening | `/agent-console` | `features/agent-console/` (`useTokenStream.ts`: gom token theo rAF + `startTransition`) | `apps/api/src/middleware/{security,magicBytes}.ts` (helmet CSP/HSTS), `routes/agentStream.ts` | `A4` | `evidence/a4/` (INP trước/sau, axe, Lighthouse 100 a11y) |
| **Capstone** S3T Pulse | `/` (hub), `/pulse/reels` | `features/pulse/` (hub, reels, `webmcp/`), `public/{reels,llms.txt}` | `apps/api/src/routes/reels.ts`, `models/Reel.ts`, `pulse/seed.ts` | `C` | `evidence/capstone/` |

Trạng thái từng task: [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).

## 2. Code dùng chung (dùng bởi)

| File / folder | Vai trò | Dùng bởi |
|---|---|---|
| `apps/web/src/lib/firebase.ts`, `useAuthUser.ts`, `app/AuthButton.tsx` | Đăng nhập Google (Firebase modular) | HW1, A1, A2, C |
| `apps/web/src/lib/api.ts` | `fetch` kiểm `res.ok` + parse Zod | Tất cả |
| `apps/web/src/app/StoriesCarousel.tsx` | Carousel stories, nút cuộn có tên | HW1 (sự cố), HW3 (phản ứng fan) |
| `apps/web/src/lib/usePusherEvent.ts` | Một kết nối Pusher dùng chung, subscribe 1 event, parse Zod, gỡ handler khi unmount | HW1, HW3, C |
| `apps/web/src/lib/observability.ts` | Sentry + `browserTracingIntegration()` + ErrorBoundary, tắt khi không có DSN | Toàn app |
| `apps/api/src/middleware/verifyFirebaseToken.ts` | Bearer guard → 401 | HW1, HW3, A2, C |
| `apps/api/src/realtime/` | Pusher server + Change Stream | HW1, HW3, C |

## 3. Kiến trúc (HW3 portfolio)

```text
Trình duyệt (React 19, Firebase Hosting)
  ├─ Google sign-in (Firebase Auth) ──── ID token ───┐
  ├─ ảnh: POST thẳng lên Cloudinary (chữ ký từ API)  │
  ├─ pusher-js: posts/inserted, streak/updated ◄──┐  │
  └─ Sentry: lỗi + pageload/navigation (LCP, INP, CLS)
                                                  │  ▼
API Express 5 (Render) ── verifyIdToken (401) ── Zod (400)
  ├─ MongoDB Atlas: Post, Match (Change Stream → Pusher posts)
  └─ POST /matches → Pusher streak/updated ───────┘
CI (GitHub Actions, matrix Exercise/Homework): typecheck → lint → Vitest → build → Playwright
```

- Secret chỉ ở server (`.env` / Render); web chỉ có biến `VITE_*` công khai. Quét bundle: `evidence/hw1/api-checks.txt`.
- Deploy từng bước: [DEPLOY.md](DEPLOY.md). URL live: _(điền sau khi deploy)_.

## 4. Capstone S3T Pulse (bản gọn)

Theo slide 40–45 nhưng giữ nhỏ:

- **Hub `/`**: 2 thẻ Track A / Track B, số liệu live (chữ ký petition, chuỗi thua hiện tại).
- **Track A** `#JusticeForHimassTanVuu`: reels dọc (scroll-snap, IntersectionObserver), nút ký petition `$inc` realtime (Pusher `petition`/`signed`), 2 tool WebMCP (`get_pulse_stats`, `sign_petition` có consent `<dialog>`, port từ Lab05 sang TS), `/llms.txt`.
- **Track B** Man Dan FC: dùng lại `/streak` của HW3.
- **Dual agent**: WebMCP (browser) + `mcp-audit-server` (HW2).
- Không làm: Recoil Telemetry HUD đầy đủ, `/dossier/:id`, Kubernetes. Milestone M1–M4 ánh xạ trong WBS nhóm C.

## 5. Chạy

```bash
docker compose --profile bonus up -d   # ở gốc Lab06: mongo + postgres (A2)
cp .env.example .env
npm install
npm run db:migrate -w apps/api          # A2: tạo bảng Postgres
npm run rbac:grant -w apps/api -- <firebase-uid>   # A2: cấp role moderator để mở /admin/audit
npm run dev                   # web :5173 + api :3001
npm run typecheck && npm run lint && npm run test
npm run e2e
# Đo tay (cần api :3001 + `vite preview --port 5173`):
node tests/e2e/inp-measure.mjs     # A4-02 INP trước/sau
node tests/e2e/lighthouse.mjs      # H3-07/A4-03 Lighthouse, báo cáo vào evidence/a4/lighthouse/
```
