# Project Rules — Lab 06 (Media Social, Agents for Web Dev, CI/CD)

> Nạp file này cho mọi AI assistant dùng trong repo. Nếu yêu cầu mâu thuẫn với file này, dừng lại và chỉ ra mâu thuẫn thay vì âm thầm phá luật.
> Nguồn: **[Thầy]** = slide Lab 6, **[Lab 5]** / **[Lab 4]** = kế thừa, **[Cá nhân]** = mình đặt thêm. Bối cảnh: [docs/Context.md](docs/Context.md). Luật ngắn cho agent: [AGENTS.md](AGENTS.md).

## 1. Hợp đồng kiểm chứng [Thầy, slide 3]

1. Không crash do API cũ: không `ReactDOM.render`, `gridfs-stream`, Mongoose callback.
2. Không lộ secret, không URL chết: `.env` gitignore, client chỉ đọc `import.meta.env.VITE_*`, không `*.herokuapp.com`. Vi phạm: **−20 điểm**.
3. Agent loop có giới hạn: `stopWhen: isStepCount(15)`; tool mutation qua `toolApproval: 'user-approval'`.
4. CI chứng minh: `tsc --noEmit`, ESLint, Vitest, Playwright pass mới merge.

## 2. Stack và phiên bản

| Tầng | Chọn | Ghi chú |
|---|---|---|
| Runtime | Node 24.12+ (CI dùng 24) | [Cá nhân] slide 32 ghi 20, đã hết hạn hỗ trợ; `firebase` yêu cầu ≥ 24.12 |
| Web | React 19, Vite 8, TS strict, Zod 4, `react-router` v7, CSS Modules, `pusher-js`, `firebase` modular | [Thầy] + [Lab 4] CSS Modules thay Tailwind |
| API | Express 5, `mongoose@^8`, Zod 4, `firebase-admin` (import `firebase-admin/app`, `firebase-admin/auth`), `pusher`, `multer` ≥ 2.3.0 | [Lab 5] firebase-admin v14 không còn `admin.auth()` trên default export |
| Storage | `cloudinary` v2, signed direct upload (Exercise và Homework) | [Cá nhân] xem design spec; MinIO bỏ vì không còn kéo được image |
| MCP | `@modelcontextprotocol/server` v2, `zod` v4 | [Thầy] slide 13, 26 |
| Agent | `ai` v7 `ToolLoopAgent`; provider qua env, mặc định `@ai-sdk/google` | [Cá nhân] |
| Test | Vitest + jsdom + Testing Library (web); Vitest + supertest + MongoDB replica set của `compose.yaml` (api); Playwright (e2e) | [Lab 5] |
| Observability | `@sentry/react` | [Thầy] slide 32 |

Mỗi khối (`Exercise_Lab06/`, `Homework_Lab06/`) là một npm workspace root. Script chuẩn ở root khối: `dev`, `typecheck`, `lint`, `test`, `build`, `e2e`.

## 3. Quy trình [Lab 4–5]

Contract → test đỏ → code tối thiểu → refactor. Một prompt AI = một task ID. Bug fix có test tái hiện trước (slide 15).

## 4. API bị cấm

| Cấm | Thay bằng |
|---|---|
| `ReactDOM.render` | `createRoot(container).render(<StrictMode>…)`, kiểm `container` null |
| `any`, `@ts-ignore`, `as unknown as`, ép kiểu dữ liệu mạng | Zod `safeParse` / `parse` ở biên, `z.infer` cho type |
| `useEffect([user, username])` đăng ký `onAuthStateChanged` | Đăng ký một lần trong hook `useAuthUser` (deps `[]`), cleanup `unsubscribe()` |
| `<center>`, `<Input>` không label, `onClick` trên nút submit | CSS layout, `<label htmlFor={useId()}>`, `<form onSubmit>` |
| Modal tự dựng bằng `<div>` | `<dialog>` native (`showModal()` / `close()`) |
| Package `form-data`, tự set header multipart boundary | `FormData` của trình duyệt, không set `Content-Type` |
| `key={index}`, thiếu key | `key={item._id}` tại chỗ `.map()` |
| `<div onClick>`, `console.log` trong JSX | `<button type="button">` có `aria-pressed` / `aria-label` |
| Refetch toàn feed khi có event | Delta merge, dedupe theo `_id` |
| `gridfs-stream`, `multer-gridfs-storage`, lưu binary vào MongoDB | Signed URL, client upload thẳng lên storage |
| Multer < 2.3.0, không `limits` | `multer@^2.5`, `limits.fileSize: 5 * 1024 * 1024`, kiểm magic bytes |
| Mongoose callback, `useNewUrlParser`, `useUnifiedTopology` | `await` |
| `try/catch` chỉ để `next(err)` trong route Express 5 | Để Express 5 tự chuyển lỗi; một error middleware chung đổi `ZodError` → 400 |
| `alert()`, `window.confirm()` | Text lỗi `role="alert"`; xác nhận bằng `<dialog>` |
| `fetch` không kiểm `res.ok` | `if (!res.ok) throw …`, rồi parse body bằng Zod |
| MCP v1 `server.tool()`, `SSEServerTransport`, `@modelcontextprotocol/sdk` | `server.registerTool(name, { description, inputSchema, outputSchema, annotations }, handler)` |
| `console.log` trong MCP server stdio | `console.error` |
| Throw trong handler tool khi lỗi dự kiến | `return { isError: true, content: [{ type: 'text', text }] }` |
| `maxSteps`, agent không giới hạn | `stopWhen: isStepCount(15)` |
| Tool ghi file chạy tự động | `toolApproval: { <tool>: 'user-approval' }` |
| `page.accessibility.snapshot()` | `page.locator('body').ariaSnapshot()` |
| Mock `fetch` chỉ có `json` | Mock đủ `ok`, `status`, test cả nhánh 401/500, abort, timeout |
| Secret trong code / bundle | `process.env.*` (server), `import.meta.env.VITE_*` chỉ cho giá trị công khai |

## 5. Quy tắc theo chủ đề

### 5.1 TypeScript và Zod [Thầy]

- `tsconfig`: `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `verbatimModuleSyntax: true`.
- Schema đặt trong `schemas/` (api) hoặc `types/` (web), tên `XxxSchema`, type `Xxx = z.infer<typeof XxxSchema>`.
- Biên phải parse: `req.body`, `req.params`, `req.query`; response API ở web; payload Pusher; input tool MCP; biến môi trường lúc khởi động (`EnvSchema.parse(process.env)`).

### 5.2 Auth [Thầy, Lab 5]

- Web: `lib/firebase.ts` khởi tạo **chỉ khi có** `VITE_FIREBASE_API_KEY` (thiếu thì app vẫn chạy, nút đăng nhập báo chưa cấu hình).
- API: middleware `verifyFirebaseToken` đọc `Authorization: Bearer`, sai/thiếu → **401** `{ error: 'Unauthorized' }`, gán `req.user = { uid, name }` (khai báo kiểu qua `declare module 'express-serve-static-core'`).

### 5.3 Media upload [Thầy, slide 10–12, 24–25, 30]

- Luồng: `POST /api/v2/media/sign` (auth + Zod: MIME `image/jpeg|image/png|image/webp`, `size ≤ 5_242_880`) → client PUT/POST thẳng lên storage có progress (`XMLHttpRequest.upload.onprogress`) → `POST /api/v2/posts` lưu `{ caption, mediaUrl }`.
- Cloudinary: server ký `{ timestamp, folder }` bằng `api_sign_request`, client POST `FormData` thẳng lên Cloudinary. Chữ ký không giới hạn được dung lượng, nên `POST /api/v2/posts` phải kiểm lại ảnh (bytes ≤ 5MB, format jpg/png/webp, đúng folder) trước khi lưu.
- Server kiểm `mediaUrl` phải bắt đầu bằng base URL storage đã cấu hình (không lưu URL tùy ý).
- Avatar nhỏ qua Multer (`memoryStorage`, `limits.fileSize`, `fileFilter`) + kiểm magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`).

### 5.4 Feed realtime [Thầy, slide 8, 23, 28B]

- Channel `posts`, event `inserted`; domain khác theo mẫu channel `<domain>`, event `<động từ quá khứ>` (`streak` / `updated`, `petition` / `signed`). Server trigger từ Change Stream (`fullDocument`).
- Updater dedupe: `prev => prev.some(p => p._id === doc._id) ? prev : [doc, ...prev]`.
- Cleanup: `channel.unbind_all()`, `pusher.unsubscribe(name)`, `pusher.disconnect()`.

### 5.5 MCP server [Thầy, slide 13, 26, 31]

- Mỗi tool một file trong `tools/`, export `registerXxxTool(server)`. Có `inputSchema`, `outputSchema`, `annotations.readOnlyHint` và trả `structuredContent` khớp `outputSchema` + `content` dạng text.
- Tên tool `snake_case`. Tool đọc file chỉ đọc trong thư mục gốc cho phép (chặn `..` thoát ra ngoài).
- Streamable HTTP: listen `127.0.0.1`, kiểm `Origin` theo allowlist → 403.

### 5.6 Agent [Thầy, slide 14, 27, 31]

- `ToolLoopAgent` với `stopWhen: isStepCount(15)`, `toolApproval` cho mọi tool có `readOnlyHint: false`.
- Model lấy từ env; test dùng mock model, không gọi mạng.

### 5.7 A11y và hiệu năng [Thầy, slide 9, 39]

- WCAG 2.2 AA: target ≥ 44×44px, contrast ≥ 4.5:1, `:focus-visible` rõ, không keyboard trap, `prefers-reduced-motion`.
- Lighthouse Accessibility ≥ 95 trên bản build.
- Cập nhật tần suất cao (token stream, event dồn dập) gom bằng `startTransition` hoặc `requestAnimationFrame`.

## 6. Secret và môi trường

- Mỗi khối có `.env.example` liệt kê đủ biến (không giá trị thật); `.env` nằm cạnh nó, web đọc qua `envDir: '..'` hoặc đường dẫn tương ứng.
- Biến client chỉ là giá trị công khai (Firebase web config, Pusher key, Sentry DSN, Cloudinary cloud name). Secret storage, Pusher secret, key LLM chỉ ở server.
- Lệnh kiểm: `git ls-files | grep -E "\.env$|service-account"` ra 0 dòng.

## 7. Git

Commit atomic, Conventional Commits, scope theo task (xem [AGENTS.md §7](AGENTS.md)). Hỏi trước khi commit/push.

## 8. Package đã kiểm tồn tại (11/12/2026)

`@modelcontextprotocol/server` 2.5.0, `ai` 7.1.4, `@ai-sdk/mcp` 2.0.x, `@playwright/mcp` 0.0.87, `chrome-devtools-mcp` 1.16.0, `multer` 2.5.0, `zod` 4.6.7, `@google/genai` 3.9.0, `@sentry/react` 11.26.0, `@aws-sdk/client-s3` 3.x, `cloudinary` 2.11.0, `firebase` 13.5.0, `firebase-admin` 14.6.0, `express` 5.3.0, `mongoose` 8.x (latest 9.13.4), `playwright` 1.66.0, `vite` 8.4.2, `react` 19.3.1, `typescript` 7.0.2.
