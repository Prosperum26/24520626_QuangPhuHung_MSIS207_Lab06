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
| [ ] E0-01 | `PostSchema`, `StorySchema` (Zod) + type `Post`, `Story`, `PostProps`, `StoryProps` | Test parse hợp lệ / không hợp lệ |
| [ ] E0-02 | `lib/firebase.ts` modular, khởi tạo chỉ khi có key; hook `useAuthUser` đăng ký `onAuthStateChanged` một lần | Test: gõ input không đăng ký lại (đếm số lần subscribe) |
| [ ] E0-03 | `AuthDialog`: `<dialog>` native, `<label htmlFor={useId()}>`, `<form onSubmit>`, Zod validate credential, không `<center>` | Test: submit rỗng hiện lỗi `role="alert"`; label gắn đúng input |
| [ ] E0-04 | `StoriesStrip`, `PostStream`, `PostCard` (Like / Verify / Share là `<button>` có `aria-pressed`, `aria-label`), `key={post._id}` | Test a11y role; không warning key |
| [ ] E0-05 | `EvidenceUploadForm` shell: `FormData` native từ `<form>`, không set `Content-Type` | Test: payload là `FormData`, không import `form-data` |
| [ ] E0-06 | `usePusherDelta`: prepend + dedupe `_id`, parse Zod, cleanup đủ 3 bước | Test với Pusher giả: event trùng không nhân đôi, unmount gọi `disconnect` |
| [ ] E0-07 | Trang `/ex0` ghép các phần; seed dữ liệu mẫu | Mở `/ex0`, console không warning |
| [ ] E0-08 | Bằng chứng Sprint 1 | `evidence/ex0-*` (ảnh, log console sạch) |

## Exercise 1 (Sprint 2) → `web/src/ex1-media-upload/`, `api/src/`

Nguồn: slide 10, 11, 12, 24, 25.

| ID | Việc | Xong khi |
|---|---|---|
| [ ] E1-01 | api: `EnvSchema`, kết nối Mongoose 8, error middleware (`ZodError` → 400) | Test supertest: body sai → 400 |
| [ ] E1-02 | api: `verifyFirebaseToken` (firebase-admin modular) | Test: thiếu/sai token → 401 |
| [ ] E1-03 | api: model `Post` (`timestamps`, index `createdAt: -1`), `GET/POST /api/v2/posts` (`lean()`, limit 20), kiểm `mediaUrl` thuộc folder Cloudinary đã cấu hình và ảnh ≤ 5MB | Test với `mongodb-memory-server`, Cloudinary giả |
| [ ] E1-04 | api: `POST /api/v2/media/sign` (Cloudinary `api_sign_request`, Zod MIME + size) | Test: > 5MB / MIME sai → 400, không token → 401, hợp lệ → có chữ ký, response không chứa API secret |
| [ ] E1-05 | api: route avatar qua Multer `memoryStorage` + `limits` + `fileFilter` + magic bytes (Challenge A) | Test: file `.png` chứa nội dung exe → 400; > 5MB → 413/400 |
| [ ] E1-06 | web: `MediaUpload` (kiểm client 5MB + MIME, `res.ok`, POST `FormData` thẳng lên Cloudinary với progress qua XHR, lỗi `role="alert"`, rồi `POST /posts`) | Test với fetch/XHR giả: nhánh 401, 400, thành công |
| [ ] E1-07 | Change Stream `posts` → Pusher `inserted` | Tạo post thì tab khác thấy ngay |
| [ ] E1-08 | Bằng chứng Sprint 2: 400/401, upload thành công, grep bundle không có secret | `evidence/ex1-*` |

## Exercise 2 (Sprint 3) → `mcp/src/`

Nguồn: slide 13, 14, 17, 26, 27.

| ID | Việc | Xong khi |
|---|---|---|
| [ ] E2-01 | `McpServer` + `StdioServerTransport`, log ra stderr | Client MCP test (`@modelcontextprotocol/client` hoặc in-memory transport) list được tool |
| [ ] E2-02 | Tool `check_env_leaks` (`readOnlyHint`, `outputSchema`, `structuredContent`, chặn thoát thư mục gốc) | Test: fixture có secret cài sẵn → phát hiện; dir không tồn tại → `isError: true` |
| [ ] E2-03 | Tool `audit_wcag_buttons` (quét `.tsx`: `<div onClick>`, `<button>` không tên) | Test: fixture có nút không label → phát hiện |
| [ ] E2-04 | `qaAgent` = `ToolLoopAgent` (`stopWhen: isStepCount(15)`, `toolApproval` cho `applyPatch`) | Test với mock model: dừng ≤ 15 bước; gọi `applyPatch` thì chờ approval |
| [ ] E2-05 | Playwright snapshot audit feed `/ex0` bằng `ariaSnapshot()` | `npm run e2e` pass |
| [ ] E2-06 | Bằng chứng Sprint 3 | `evidence/ex2-*` |

## Exercise 3 → root `AGENTS.md`, CI, `ex3-career/`

Nguồn: slide 15, 16.

| ID | Việc | Xong khi |
|---|---|---|
| [ ] E3-01 | Hoàn thiện `AGENTS.md` root + `Exercise_Lab06/AGENTS.md` (phân cấp) | Đủ: setup, lệnh test, style, giới hạn, quy tắc PR |
| [ ] E3-02 | Job `exercise` trong `.github/workflows/ci.yml`: typecheck, lint, Vitest, Playwright | Workflow xanh trên GitHub (hoặc chạy local cùng lệnh) |
| [ ] E3-03 | `ex3-career/SKILLS_MAP.md`: 6 differentiator (slide 16) → file/commit chứng minh trong repo | Mỗi dòng có link tới bằng chứng thật |
