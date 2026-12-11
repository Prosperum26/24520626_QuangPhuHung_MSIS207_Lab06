# WBS — Homework Lab 06 (HW1–3, bonus A1–A4, capstone)

> Khung task, sẽ chi tiết hóa contract ngay trước khi làm từng nhóm. Bản đồ folder: [README.md](README.md). Nguồn đề: [docs/Context.md](../docs/Context.md).
> Tick `[x]` chỉ khi đã chạy `npm run typecheck && npm run lint && npm run test` (và lệnh riêng của task) và thấy output thật.

## H0 — Nền dùng chung

| ID | Việc | Xong khi |
|---|---|---|
| [x] H0-00 | Workspace `apps/web`, `apps/api`, `packages/mcp-audit-server`, `tests/e2e`; tsconfig strict, ESLint, Vitest, Playwright; script chuẩn | `typecheck`, `lint`, `test`, `build` pass trên khung rỗng |
| [ ] H0-01 | api: `EnvSchema`, Mongoose 8, error middleware (`ZodError` → 400), CORS theo `CLIENT_ORIGIN` | Test: body sai → 400 |
| [ ] H0-02 | api: `verifyFirebaseToken` | Test: thiếu/sai token → 401 |
| [ ] H0-03 | api: Pusher server + helper Change Stream → trigger | Test với Pusher giả |
| [ ] H0-04 | web: layout, router v7 (`/`, `/feed`, `/streak`, `/pulse/*`, `/admin/*`, `/agent-console`), theme token, landmark, skip link | Test điều hướng; Lighthouse a11y local |
| [ ] H0-05 | web: `lib/firebase.ts` + `useAuthUser`, `lib/api.ts` (`res.ok` + Zod), `lib/usePusherChannel.ts` | Test nhánh 401/500, cleanup |

## H1 — Media Social Platform (slide 19, 30)

| ID | Việc | Xong khi |
|---|---|---|
| [ ] H1-01 | api: `Post` (index `createdAt: -1`, `timestamps`), `GET/POST /api/v2/posts` | supertest + MongoDB của compose |
| [ ] H1-02 | api: `POST /api/v2/media/sign` Cloudinary (`api_sign_request`, folder `evidence-feed`), Zod MIME + size | 401 / 400 / 200 đúng; response không chứa API secret |
| [ ] H1-03 | api: Change Stream `posts` → Pusher `inserted` | Tạo post thì client khác nhận |
| [ ] H1-04 | web: `StoriesCarousel` (sự cố), `EvidencePostCard` (`<button aria-pressed>`, `loading="lazy"`, key ở `.map()`) | Test role/aria; không warning |
| [ ] H1-05 | web: `UploadComposer`: `FormData` native POST thẳng Cloudinary qua XHR có progress, rồi `POST /posts` | Test nhánh lỗi; upload thật lưu vào `evidence/hw1/` |
| [ ] H1-06 | web: `useSocialFeed` delta dedupe (Challenge B) + optimistic cơ bản | Test event trùng không nhân đôi |
| [ ] H1-07 | Bằng chứng HW1 | `evidence/hw1/` |

## H2 — Custom Web-Dev MCP Server & QA Agent (slide 20, 31)

| ID | Việc | Xong khi |
|---|---|---|
| [ ] H2-01 | Server v2 stdio, log stderr, mỗi tool một file | Client test list 3 tool |
| [ ] H2-02 | `scan_env_secrets` (regex + kiểm `.gitignore`, `readOnlyHint: true`) | Fixture có secret cài sẵn → phát hiện |
| [ ] H2-03 | `audit_wcag_route` (Playwright `ariaSnapshot()`, `outputSchema` + `structuredContent`, Challenge C) | Chạy với route có nút thiếu label → có violation |
| [ ] H2-04 | `propose_a11y_patch` (`readOnlyHint: false`, trả unified diff, chỉ ghi file khi được duyệt) | Test: không có approval thì không ghi |
| [ ] H2-05 | `qaAgent`: `ToolLoopAgent`, `stopWhen: isStepCount(15)`, `toolApproval: { propose_a11y_patch: 'user-approval' }`; CLI hỏi duyệt trong terminal | Test mock model; chạy thật có log |
| [ ] H2-06 | Ghi tool + giới hạn vào `AGENTS.md`; bằng chứng | `evidence/hw2/` |

## H3 — Man Dan FC Tracker, CI/CD, Sentry, deploy (slide 21, 32)

| ID | Việc | Xong khi |
|---|---|---|
| [ ] H3-01 | api: model `Match`, hàm thuần `computeStreak` + `computeStanding` (thứ 2 từ dưới, delta) | Vitest test biên: chuỗi rỗng, hòa cắt chuỗi, bằng điểm |
| [ ] H3-02 | api: `GET /api/v2/streak`, `POST /api/v2/matches` (auth), Pusher `streak` / `updated` | supertest |
| [ ] H3-03 | web: `/streak` counter + bảng + stories fan, realtime | Test + e2e |
| [ ] H3-04 | `lib/observability.ts` Sentry + `browserTracingIntegration()` + web-vitals (LCP, INP, CLS) | Event hiện trên Sentry (ảnh) |
| [ ] H3-05 | `.github/workflows/ci.yml` job `homework`: typecheck, lint, Vitest, Playwright | Workflow xanh |
| [ ] H3-06 | Deploy (Atlas → Render → Firebase Hosting), `DEPLOY.md` | URL live; Lighthouse a11y ≥ 95 |
| [ ] H3-07 | README kiến trúc + bằng chứng | `evidence/hw3/` |

## A1 — Optimistic UI, Idempotency, Offline Queue (slide 36)

| ID | Việc | Xong khi |
|---|---|---|
| [ ] A1-01 | api: `clientRequestId` unique index; trùng → 200 trả bản đã lưu | Test 2 request cùng id → 1 bản ghi |
| [ ] A1-02 | web: `useOptimistic` + `crypto.randomUUID()`; bỏ event Pusher trùng `clientRequestId` | Test không có card đôi |
| [ ] A1-03 | web: rollback + nút thử lại khi lỗi | Test timeout |
| [ ] A1-04 | web: IndexedDB queue, badge "Pending Sync", flush khi `online` | Test với `fake-indexeddb` (kiểm package trước khi cài) |

## A2 — PostgreSQL + MongoDB (slide 37)

| ID | Việc | Xong khi |
|---|---|---|
| [ ] A2-01 | Prisma schema `User`, `Role`, `UserRole`, `ModerationLog` (index `(targetId, actionTimestamp)`), migration | `prisma migrate dev` chạy được |
| [ ] A2-02 | api: middleware `requireRole('moderator')` | Test 403 |
| [ ] A2-03 | api: ghi audit log khi moderator verify post (append-only) | Test không có route sửa/xoá log |
| [ ] A2-04 | web: `/admin/audit` xem log | e2e |

Redis rate limit (OPTIONAL trong đề): không làm.

## A3 — Streamable HTTP MCP PR Reviewer (slide 38)

| ID | Việc | Xong khi |
|---|---|---|
| [ ] A3-01 | `http.ts`: `POST /mcp` stateless, bind `127.0.0.1`, Origin allowlist → 403, kiểm `MCP-Protocol-Version` | Test 403 / 200 |
| [ ] A3-02 | Script review: build web, chạy preview, gọi tool qua HTTP, Gemini (`@google/genai`) tóm tắt thành bảng Markdown | Chạy local ra file review |
| [ ] A3-03 | `.github/workflows/pr-review.yml`: `pull_request` (không dùng secret với fork), quyền `pull-requests: write` / `contents: read`, comment bảng lên PR | PR thử có comment |
| [ ] A3-04 | Bằng chứng (ảnh comment, ảnh branch protection) | `evidence/a3/` |

## A4 — Security, Magic-Byte, INP (slide 39)

| ID | Việc | Xong khi |
|---|---|---|
| [ ] A4-01 | api: header CSP, HSTS, `nosniff`, CORS allowlist | Test header |
| [ ] A4-02 | api: magic-byte guard cho route có Multer | Test file giả đuôi |
| [ ] A4-03 | web: `/agent-console` stream text từ api, gom cập nhật bằng `startTransition`/`requestAnimationFrame` | So INP trước/sau (DevTools trace) |
| [ ] A4-04 | Audit a11y: 44px, contrast 4.5:1, `:focus-visible`, không keyboard trap | Lighthouse ≥ 95, `evidence/a4/` |

## C — Capstone S3T Pulse bản gọn (slide 40–45)

| ID | Milestone | Việc | Xong khi |
|---|---|---|---|
| [ ] C-01 | M1 | Hub `/` 2 track, số liệu live | e2e hub |
| [ ] C-02 | M2 | Track A: `/pulse/reels` (scroll-snap, IntersectionObserver, `play().catch()`), model `Reel` | Test observer cleanup |
| [ ] C-03 | M2 | Petition `$inc` + Pusher `petition` / `signed` | Stress 50 request đồng thời đúng số |
| [ ] C-04 | M3 | WebMCP tool (port Lab05 sang TS) có consent + `/public/llms.txt` | Test consent bị từ chối thì không gọi API |
| [ ] C-05 | M3 | `AGENTS.md` ghi schema tool của cả 2 agent | Review |
| [ ] C-06 | M4 | CI + Sentry phủ trang capstone; deploy; hoàn thiện `AI_FAILURE_AUDIT.md` | URL live, `evidence/capstone/` |
