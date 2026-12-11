# WBS — Exercise Lab 06

> Khung task, sẽ chi tiết hóa contract (type, payload, test case) ngay trước khi làm từng exercise. Task ID theo exercise (`E0`–`E3`). Bản đồ folder: [README.md](README.md). Nguồn đề: [docs/Context.md](../docs/Context.md).
> Tick `[x]` chỉ khi đã chạy `npm run typecheck && npm run lint && npm run test` (và lệnh riêng của task) và thấy output thật.

## Nền (đã làm khi scaffold)

| ID | Việc | Xong khi |
|---|---|---|
| [x] E-00 | Workspace `web` / `api` / `mcp`, tsconfig strict, ESLint, Vitest, Playwright config, script chuẩn | `npm run typecheck`, `lint`, `test`, `build` pass trên khung rỗng |

## Exercise 0 (Sprint 1) → `web/src/ex0-feed-core/`

Nguồn: slide 7, 8, 9, 23.

| ID | Việc | Xong khi |
|---|---|---|
| [x] E0-01 | `PostSchema`, `StorySchema` (Zod) + type `Post`, `Story`, `PostProps`, `StoryProps` | Test parse hợp lệ / không hợp lệ |
| [x] E0-02 | `lib/firebase.ts` modular, khởi tạo chỉ khi có key; hook `useAuthUser` đăng ký `onAuthStateChanged` một lần | Test: gõ input không đăng ký lại (đếm số lần subscribe) |
| [x] E0-03 | `AuthDialog`: `<dialog>` native, `<label htmlFor={useId()}>`, `<form onSubmit>`, Zod validate credential, không `<center>` | Test: submit rỗng hiện lỗi `role="alert"`; label gắn đúng input |
| [x] E0-04 | `StoriesStrip`, `PostStream`, `PostCard` (Like / Verify / Share là `<button>` có `aria-pressed`, `aria-label`), `key={post._id}` | Test a11y role; không warning key |
| [x] E0-05 | `EvidenceUploadForm` shell: `FormData` native từ `<form>`, không set `Content-Type` | Test: payload là `FormData`, không import `form-data` |
| [x] E0-06 | `usePusherDelta`: prepend + dedupe `_id`, parse Zod, cleanup đủ 3 bước | Test với Pusher giả: event trùng không nhân đôi, unmount gọi `disconnect` |
| [x] E0-07 | Trang `/ex0` ghép các phần; seed dữ liệu mẫu | Mở `/ex0`, console không warning |
| [x] E0-08 | Bằng chứng Sprint 1 | `evidence/ex0-*` (ảnh, log console sạch) |

## Exercise 1 (Sprint 2) → `web/src/ex1-media-upload/`, `api/src/`

Nguồn: slide 10, 11, 12, 24, 25.

| ID | Việc | Xong khi |
|---|---|---|
| [x] E1-01 | api: `EnvSchema`, kết nối Mongoose 8, error middleware (`ZodError` → 400) | Test supertest: body sai → 400 |
| [x] E1-02 | api: `verifyFirebaseToken` (firebase-admin modular) | Test: thiếu/sai token → 401 |
| [x] E1-03 | api: model `Post` (`timestamps`, index `createdAt: -1`), `GET/POST /api/v2/posts` (`lean()`, limit 20), kiểm `mediaUrl` thuộc folder Cloudinary đã cấu hình và ảnh ≤ 5MB | Test với MongoDB của compose, Cloudinary giả |
| [x] E1-04 | api: `POST /api/v2/media/sign` (Cloudinary `api_sign_request`, Zod MIME + size) | Test: > 5MB / MIME sai → 400, không token → 401, hợp lệ → có chữ ký, response không chứa API secret |
| [x] E1-05 | api: route avatar qua Multer `memoryStorage` + `limits` + `fileFilter` + magic bytes (Challenge A) | Test: file `.png` chứa nội dung exe → 400; > 5MB → 413/400 |
| [x] E1-06 | web: `MediaUpload` (kiểm client 5MB + MIME, `res.ok`, POST `FormData` thẳng lên Cloudinary với progress qua XHR, lỗi `role="alert"`, rồi `POST /posts`) | Test với fetch/XHR giả: nhánh 401, 400, thành công |
| [x] E1-07 | Change Stream `posts` → Pusher `inserted` | Tạo post thì tab khác thấy ngay |
| [x] E1-08 | Bằng chứng Sprint 2: 400/401, upload thành công, grep bundle không có secret | `evidence/ex1-*` |

## Exercise 2 (Sprint 3) → `mcp/src/`

Nguồn: slide 13, 14, 17, 26, 27.

| ID | Việc | Xong khi |
|---|---|---|
| [x] E2-01 | `McpServer` + `StdioServerTransport`, log ra stderr | Client MCP test (`@modelcontextprotocol/client` hoặc in-memory transport) list được tool |
| [x] E2-02 | Tool `check_env_leaks` (`readOnlyHint`, `outputSchema`, `structuredContent`, chặn thoát thư mục gốc) | Test: fixture có secret cài sẵn → phát hiện; dir không tồn tại → `isError: true` |
| [x] E2-03 | Tool `audit_wcag_buttons` (quét `.tsx`: `<div onClick>`, `<button>` không tên) | Test: fixture có nút không label → phát hiện |
| [x] E2-04 | `qaAgent` = `ToolLoopAgent` (`stopWhen: isStepCount(15)`, `toolApproval` cho `applyPatch`) | Test với mock model: dừng ≤ 15 bước; gọi `applyPatch` thì chờ approval |
| [x] E2-05 | Playwright snapshot audit feed `/ex0` bằng `ariaSnapshot()` | `npm run e2e` pass |
| [x] E2-06 | Bằng chứng Sprint 3 | `evidence/ex2-*` |

## Exercise 3 → root `AGENTS.md`, CI, `ex3-career/`

Nguồn: slide 15, 16 (liên quan: 17, 27, 32, 33). Làm theo thứ tự 3.1A → 3.1B → 3.2. Mục ghi **(thêm)** không có trong đề, bỏ được.

**Hiện trạng trước khi làm:** root và `Exercise_Lab06/AGENTS.md` đã có bản nháp; chưa có `.github/`; repo chưa có git remote; `ex3-career/` trống.

### 3.1A — AGENTS.md phân cấp

| ID | Việc | Xong khi |
|---|---|---|
| [x] E3-01 | Root `AGENTS.md`: đối chiếu slide 15 + 27 (stack, setup, lệnh test, code style, giới hạn, quy tắc PR, pattern cấm). Bổ sung phần còn thiếu: mục **Setup** và **Code style** | Đủ 7 mục trên, mỗi mục là luật cụ thể kiểm được, không phải lời khuyên chung |
| [x] E3-02 | `Exercise_Lab06/AGENTS.md`: thêm lệnh `smoke`, `agent`, `snapshot`; bảng tool MCP (tên, input, output, read-only); giới hạn agent (15 bước, `applyPatch` cần duyệt, chỉ sửa `.ts/.tsx/.css`) | Không lặp lại nội dung root; khớp code trong `mcp/src/` |
| [x] E3-03 | Kiểm `AGENTS.md` nói đúng sự thật: chạy từng lệnh trong cả 2 file, chạy grep pattern cấm, mở từng link | Mọi lệnh exit 0; grep ra 0 dòng (hoặc sửa grep nếu bắt nhầm); không link chết |

### 3.1B — CI gates

Contract workflow (`.github/workflows/ci.yml`, ở gốc Lab06 = gốc git):

| Mục | Chốt |
|---|---|
| Trigger | `push`, `pull_request` |
| Job | `exercise` (`ubuntu-latest`, `working-directory: Exercise_Lab06`, `timeout-minutes: 15`). H3-05 thêm job `homework` vào cùng file |
| Quyền / secret | `permissions: contents: read`; **không** dùng secret nào |
| Node | 24 (`firebase` yêu cầu ≥ 24.12), cache `npm` theo `Exercise_Lab06/package-lock.json` |
| MongoDB | `docker compose up -d --wait mongo` (dùng lại `compose.yaml`, có replica set) |
| Thứ tự gate | `npm ci` → typecheck → lint → test → build → cài Chromium trên runner → e2e |
| Khi fail | upload Playwright report/trace |

| ID | Việc | Xong khi |
|---|---|---|
| [x] E3-04 | Diễn tập CI ở local: clone sạch vào thư mục tạm (không có `.env`, không có file untracked), `npm ci` rồi chạy đủ gate | Mọi gate exit 0. Test/e2e nào ngầm phụ thuộc `.env` thì sửa ở đây |
| [x] E3-05 | Viết `ci.yml` theo contract trên | YAML parse được; lệnh trong workflow trùng với `AGENTS.md` |
| [x] E3-06 | Step chặn pattern cấm (grep ở `AGENTS.md` §3) | Cài thử một dòng cấm → step fail; gỡ ra → pass |
| [x] E3-07 | **(thêm)** `npm run audit -w mcp`: chạy 2 tool MCP lên chính repo, có vi phạm thì exit 1; thêm vào CI | Test: fixture cài lỗi → exit 1; repo hiện tại → exit 0 |
| [x] E3-08 | `.github/pull_request_template.md`: task ID, lệnh đã chạy, "bug fix có test tái hiện chưa?" (slide 15 gate 3) | File có đủ 3 mục |
| [ ] E3-09 | Chạy thật trên GitHub. **Cần bạn:** tạo repo và đồng ý push | Workflow xanh, link run ghi vào `evidence/ex3-ci.txt` |
| [ ] E3-10 | Chứng minh gate chặn được: trên branch thử, lần lượt cài lỗi type, lint, test | Mỗi lỗi làm CI đỏ đúng step; lưu log/ảnh `evidence/ex3-gate-*`; xóa branch thử |

> Nếu chưa push được: E3-09, E3-10 để trống; bằng chứng thay thế là log của E3-04 và chạy lỗi cài sẵn ở local (ghi rõ là local).

### 3.2 — Kỹ năng 2026 → bằng chứng

Format `ex3-career/SKILLS_MAP.md`: `| Kỹ năng | Trạng thái (có / một phần / chưa) | File + commit | Lệnh tự kiểm | Còn thiếu → task ID nào bù |`

| ID | Việc | Xong khi |
|---|---|---|
| [x] E3-11 | Dòng 1, 5, 6 (TS strict + Zod; AI verification; MCP + WCAG 2.2 AA): đã có code ở Ex 0–2 | Mỗi dòng có link file, hash commit thật và lệnh chạy ra kết quả |
| [x] E3-12 | Dòng 2, 3, 4 (React 19/Next.js; PostgreSQL + OAuth 2.1; CI/CD + observability): ghi đúng mức hiện có | Phần chưa làm (Next.js, PostgreSQL, OAuth, Sentry) ghi "chưa" hoặc "một phần", trỏ task bù (`A2`, `H3`); không khai khống |
| [ ] E3-13 | `AI_FAILURE_AUDIT.md`: viết các lỗi AI **thật** đã gặp ở Ex 0–3, đủ 4 phần (prompt, output sai, root cause, fix + test) | Mỗi mục có commit/test kiểm được; không bịa; thiếu prompt gốc thì ghi là thiếu |
| [x] E3-14 | Chốt bằng chứng: kiểm link trong `SKILLS_MAP.md`, cập nhật README, tick WBS | `evidence/ex3-*`; mọi link mở được |
