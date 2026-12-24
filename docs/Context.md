# CONTEXT – UIT S3T LAB 6: Media Social Architecture, AI Agents for Web Dev & 2026 Career Readiness

> Nguồn: `Lab 6 Web.pptx` (46 slide, 3 phần). Tác giả: **MSc. Tran Vinh Khiem** – Smart Software System Team (S3T), UIT – VNUHCM. Branch: `lab-06-release`.
> File này ghi chú đầy đủ nội dung từng slide để dùng làm context cho AI IDE / ôn tập / làm bài. Mục 4 liệt kê chỗ slide mâu thuẫn hoặc lỗi thời (đã kiểm với package thật ngày 11/12/2026).

## 0. Quy ước đọc file

| Mục | Ghi chú |
|---|---|
| Cấu trúc deck | **Part 1** (slide 1–22): bài giảng, exercise, sprint, homework. **Part 2** (slide 23–35): code contract, challenge bank, rubric. **Part 3** (slide 36–46): 4 bonus homework (A1–A4) + capstone S3T Pulse. |
| Số slide | File pptx, số slide = số trang, không lệch như PDF Lab 5. |
| Đánh số homework | Slide 30–32 ghi "Homework 4/5/6 Code Contract" nhưng nội dung là HW1/HW2/HW3 (slide 19–21). File này gọi theo HW1–3. |
| Bonus | Slide 36–39 ghi "Bonus Homework 1–4" và "Advanced A1–A4". File này gọi **A1–A4** để khỏi nhầm với HW1–3. |
| Legacy | "legacy p.N" = trang N trong 3 PDF Lab 6 cũ (bản 2022: Firebase v8, GridFS, Heroku). |
| Ngày tham chiếu | MCP spec **2026-07-28**; Stanford hiring report **08/2026**. |

---

## 1. Tổng quan Lab 6

| Thuộc tính | Nội dung |
|---|---|
| Tên | Lab 6: Media Social Architecture, AI Agents for Web Dev & 2026 Career Readiness |
| Cầu nối | Lab 5 (WebMCP, Split Context, Change Streams) → Lab 6 (Exercises 0–3, Sprints 1–3, Homeworks 1–3) |
| Stack | React 19 `createRoot` + **TypeScript strict** + Zod v4; Express 5 + Mongoose 8 |
| Media | Signed direct upload: Cloudflare R2 / AWS S3 (Presigned PUT) hoặc Cloudinary signed params; bỏ GridFS |
| Agent | Custom MCP server (`@modelcontextprotocol/server` v2, spec 2026-07-28), `ToolLoopAgent` (AI SDK), Playwright MCP, Chrome DevTools MCP |
| Career | `AGENTS.md`, CI gates (tsc, ESLint, Vitest, Playwright), Sentry, AI-assisted interview |
| Thời lượng | 180 phút (5 block) + 3 homework + 4 bonus + capstone 2 tuần |
| Chuỗi lab | Lab 2 → Lab 3 → Lab 4 → Lab 5 → **Lab 6 (capstone)** |
| Triết lý | "Generate with AI. Verify with Engineering. Ship with Confidence." |
| Case study | `#JusticeForHimassTanVuu` (evidence feed cho 2 game thủ PUBG); **Man Dan FC** (đội bóng chuỗi thua, đứng thứ 2 từ dưới lên) ở HW3 và capstone |

---

## 2. Ghi chú chi tiết từng slide

### PART 1 – Bài giảng, exercise, sprint, homework

### Slide 1 – Title Deck
- Terminal: `$ ./init_production_web_lab6.sh --env=2026` → ✔ React 19 createRoot + TS Strict; ✔ MCP Server v2 (`@modelcontextprotocol/server`); `[INFO] Signed direct media upload ready (R2/S3/Cloudinary)`.
- Verification checklist:
  - Media Social Stack: React 19 createRoot + TypeScript Strict + Zod + Presigned R2/S3/Cloudinary uploads
  - Agent for Web Dev: MCP Spec 2026-07-28, ToolLoopAgent & Playwright MCP
  - 2026 Career Readiness: verification discipline, Vitest/Playwright CI gates, AI-assisted interview prep

### Slide 2 – Architectural Evolution: Lab 5 → Lab 6

| # | Hạng mục | Lab 5 | → Lab 6 |
|---|---|---|---|
| 1 | Agent paradigm | WebMCP: web app **cho** agent dùng | Custom MCP Server + ToolLoopAgent: agent **giúp** web developer |
| 2 | Storage | Text + metadata reels | Signed direct media upload (R2 / S3 / Cloudinary), thay GridFS, file system local, Heroku chết |
| 3 | Type safety | React 19 JavaScript | TypeScript strict + Zod runtime validation + React 19 `createRoot` |
| 4 | Verification | Live defense 3 phút | AI-assisted interview simulation + Vitest & Playwright CI trên GitHub Actions |

### Slide 3 – Pedagogical Manifesto & Verification Contract
- Quote: *"AI writes the first draft of 40%+ PRs in 2026 — Engineers own the architecture, security, and verification."*

| # | Rule | Nội dung |
|---|---|---|
| 1 | Zero legacy runtime crashes | Bỏ hẳn `ReactDOM.render`, `gridfs-stream`, Mongoose callback error-first |
| 2 | Zero leaked secrets & dead URLs | Cấm `*.herokuapp.com`; không hardcode secret storage trong bundle client; `.env` luôn gitignore |
| 3 | Bounded agent loops | Mọi agent loop có `stopWhen` (giới hạn số bước) và `toolApproval` cho action mutation |
| 4 | Automated CI proof | Merge chỉ khi pass `tsc --noEmit`, Vitest, Playwright E2E |

### Slide 4 – Deprecation Audit: Legacy Lab 6 (3 PDF) vs 2026 Stack

| ✕ Legacy | ✓ 2026 |
|---|---|
| `ReactDOM.render` (p.18) bị gỡ ở React 19; MUI v4 `makeStyles`, styled-components v5 (CSS-in-JS runtime) | React 19 `createRoot` + TS strict + Zod + Tailwind / CSS Modules |
| `gridfs-stream` chết, không chạy với MongoDB Driver v6+; URL `*.herokuapp.com` chết (p.14, 29, 37–39); 2 kết nối MongoDB không phối hợp | Presigned PUT (R2/S3) hoặc Cloudinary signed upload + Express 5 async + Mongoose 8 |
| Import package Node `form-data` vào Vite (vỡ bundle); typo `postDat` → ReferenceError (p.27); thiếu `key` trong feed map (p.23) | `FormData` native (không tự set boundary) + `key={post._id}` + cập nhật state theo delta |
| `useEffect([user, username])` đăng ký lại Firebase v8 mỗi lần gõ phím (p.5); Pusher listener không dọn | Firebase v10+ modular + Pusher unbind/teardown + **Multer ≥ 2.3.0** (vá GHSA-qvfw-j98x-7q72) |

### Slide 5 – 3-Tier Roadmap

| Tier 1: GRADED (bắt buộc) | Tier 2: INDUSTRY (biết) | Tier 3: AUDITED |
|---|---|---|
| React 19 `createRoot`, TS strict, Zod | `AGENTS.md` (Linux Foundation AAIF) | **Retired:** gridfs-stream, `ReactDOM.render`, Firebase v8, Heroku free dyno, CRA, MUI v4 `makeStyles` |
| Signed direct upload (R2 / Cloudinary), không đi qua Node | Chrome DevTools MCP: LCP, INP, CORS | **Deferred:** Kubernetes multi-region, multi-agent swarm consensus |
| Custom MCP server `@modelcontextprotocol/server` v2 | Core Web Vitals (LCP, INP, CLS) | |
| ToolLoopAgent với `stopWhen` + `toolApproval` | PostgreSQL + OAuth 2.1 (Auth.js) | |
| Vitest + Playwright E2E | Sentry + OpenTelemetry | |

### Slide 6 – 180-Minute Roadmap & Governance

| Thời gian | Block | Nội dung |
|---|---|---|
| 0–40 | Block 1 | Bridge Lab 5→6, deprecation audit, **Ex 0.1–0.2** (React 19, TS strict, FormData native, feed sync) |
| 40–75 | Block 2 | **Ex 1.1–1.2** (direct storage, Express 5 media API) → **Sprint 1** (Social Evidence Feed) |
| 75–120 | Block 3 | Signed upload → **Sprint 2** (Direct Media Upload + Firebase Bearer guard) |
| 120–155 | Block 4 | **Ex 2.1–2.2 & 3.1** (MCP server v2, ToolLoopAgent, Playwright MCP, AGENTS.md) → **Sprint 3** |
| 155–180 | Block 5 | **Ex 3.2** (kỹ năng tuyển dụng 2026) + live AI-assisted interview defense |

- Take-home: **HW1** Media Social Platform • **HW2** Custom Web-Dev MCP Server & Self-Healing QA Agent • **HW3** CI/CD, Observability & Portfolio.
- **Governance contract:** mọi repo phải có `AGENTS.md` ở root, `AI_FAILURE_AUDIT.md`, lịch sử commit atomic.

### Slide 7 – Exercise 0.1: React 19 createRoot, TS Strict & Auth Hygiene
Sửa legacy p.5–6 và p.18.

| Bug legacy phải xử lý | Target |
|---|---|
| `ReactDOM.render` (p.18) → `createRoot` từ `react-dom/client` | Interface TS strict + Zod schema cho payload credential / đăng ký |
| `useEffect([user, username])` (p.5) gây `onAuthStateChanged` đăng ký lại mỗi phím gõ | Modal `<dialog>` native, `<label htmlFor={id}>` dùng `useId()` |
| Thẻ `<center>` HTML4, `<Input>` không gắn label (lỗi WCAG) | Form dùng `onSubmit`, không gắn `onClick` lên nút |
| Firebase v8 namespaced | Firebase v10+ modular; secret chỉ qua `VITE_*` |

### Slide 8 – Exercise 0.2: Native FormData, Stable Keys & Delta Feed Sync
Sửa legacy p.23, 27, 29.

| Bỏ | Chuẩn |
|---|---|
| Package Node `form-data` trong client + header multipart boundary tự set | `FormData` của trình duyệt, để browser tự set boundary |
| Typo `postDat` (p.27) | – |
| Thiếu `key={post._id}` trong `.map()` (p.23) | Key ổn định theo `_id` |
| `console.log` trong ternary JSX; `<div className='post__option'>` bấm được | `<button>` ngữ nghĩa |
| Refetch toàn bộ `/posts` mỗi event realtime | **Delta sync:** merge payload Pusher vào state, dedupe theo `_id` |
| Listener không dọn | Cleanup `channel.unbind_all()` + `pusher.disconnect()` |

### Slide 9 – Sprint 1 (40–75m): #JusticeForHimassTanVuu Social Evidence Feed
- **Bối cảnh:** nâng Evidence Dashboard của Lab 5 thành Social Media Evidence Feed: dossier sự cố trận đấu, bằng chứng cộng đồng gửi, badge xác minh của moderator.
- **UI:** Stories strip (log sự cố theo thời gian thực), form upload bằng chứng (shell), post stream.
- **Component shell:** `<StoriesStrip />`, `<EvidenceUploadForm />`, `<PostStream />`.
- **Tiêu chí:**
  - React 19 `createRoot`; interface `PostProps`, `StoryProps` strict.
  - WCAG 2.2 AA: Like / Verify / Share là `<button>` có `aria-pressed`, `aria-label`.
  - Hook `usePusherDelta` prepend post mới, dedupe theo `_id`.
  - Không warning console, không lỗi thiếu key; khớp contract slide 23.

### Slide 10 – Exercise 1.1: Thay GridFS bằng Presigned Storage
- **Vì sao GridFS hỏng:** `gridfs-stream` bỏ hẳn, vỡ với Driver v6+; chia binary thành chunk 255KB làm nghẽn connection pool, phình RAM; không cache được trên CDN edge, không transform thumbnail.
- **Luồng 2026 (3 bước):**
  1. Client đã đăng nhập xin **signed URL** ngắn hạn từ Express 5, gửi MIME type + byte size.
  2. Client upload binary **thẳng** lên object storage (R2 / S3 Presigned PUT / Cloudinary signed params), không qua RAM server.
  3. Upload xong, client gửi JSON nhẹ (CDN URL + metadata) cho Express 5 lưu MongoDB.

### Slide 11 – Exercise 1.2: Express 5 Signing API & Multer Security

| Backend hygiene | Security guardrails |
|---|---|
| Bỏ Mongoose 5 callback, flag `useNewUrlParser`, `useUnifiedTopology` | Signed URL bind `ContentType`, `expiresIn ≤ 300s` |
| `async/await`, không cần try/catch: Express 5 tự chuyển promise reject sang error middleware | Proxy avatar nhỏ qua memory: **multer ≥ 2.3.0** (GHSA-qvfw-j98x-7q72, DoS multipart boundary) |
| Schema `Post`: `authorUid`, `mediaUrl`, `caption`, `timestamps: true`, index cho `.sort({ createdAt: -1 })` | `limits.fileSize ≤ 5MB` + kiểm **magic bytes** chống file thực thi giả đuôi ảnh |

### Slide 12 – Sprint 2 (75–120m): Signed Direct Media Upload Pipeline
- **Scope:**
  - `POST /api/v2/media/sign`: Firebase Bearer ID token middleware + Zod (MIME `image/jpeg|png|webp`, size ≤ 5MB).
  - Component `ImageUpload`: `fetch` hoặc `XMLHttpRequest` đẩy thẳng lên R2 / Cloudinary, có **progress bar** động.
  - Upload xong: `POST /api/v2/posts` (có auth) lưu caption + CDN URL vào MongoDB.
- **Kiểm chứng:** > 5MB hoặc MIME sai → **400**; thiếu token → **401**; bundle client **không** chứa R2 secret / Cloudinary API secret; khớp contract slide 24–25.

### Slide 13 – Exercise 2.1: Custom MCP Server (v2 SDK)
- Lab 5 WebMCP (agent dùng web) → Lab 6 MCP server (tool cho agent hỗ trợ dev).
- Dùng `@modelcontextprotocol/server` + `zod/v4`; tránh v1 `@modelcontextprotocol/sdk` (không hỗ trợ spec 2026-07-28).
- Đăng ký tool: `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`.
- **stdio:** stdout chỉ chứa frame JSON-RPC; log/debug ra **stderr**.
- **Streamable HTTP:** kiểm header `Origin` (sai → **403**), bind `127.0.0.1`.
- **Lỗi dự kiến** (file không có, validate sai): trả `{ isError: true, content: [{ type: 'text', text }] }`, không kill process, để LLM tự sửa.

### Slide 14 – Exercise 2.2: ToolLoopAgent, Playwright MCP & DevTools MCP
- **Bounded loop:** `ToolLoopAgent` (AI SDK hoặc Google GenAI SDK), `stopWhen: isStepCount(20)`.
- **HITL:** `toolApproval: { applyPatch: 'user-approval' }` cho action ghi file.
- **Gemini:** `@google/genai` hỗ trợ MCP qua Streamable HTTP.
- **Playwright MCP** (`@playwright/mcp`): `browser_snapshot` lấy accessibility tree, kiểm layout/WCAG không cần token hình ảnh.
- **Chrome DevTools MCP** (`chrome-devtools-mcp`): trace LCP, INP; network waterfall (CORS, payload); console error.
- **Self-healing:** agent phát hiện lỗi UI/a11y → đọc code qua custom MCP tool → đề xuất patch để người duyệt.

### Slide 15 – Exercise 3.1: AGENTS.md & Verification CI Gates
- **AGENTS.md (AAIF):** >60.000 repo dùng; Copilot, Codex, Gemini CLI, Cursor, Windsurf đọc được. Markdown ở root: setup, lệnh test, code style, giới hạn, quy tắc PR. Monorepo: `AGENTS.md` gần package nhất được ưu tiên.
- **DORA 2026:** AI tăng tốc sinh code, thiếu verification gate → "Instability Tax" (change failure rate tăng).
- **GitHub Actions gates:** (1) `tsc --noEmit` 0 lỗi; (2) ESLint; (3) Vitest, bug phải có test tái hiện trước khi merge fix; (4) Playwright E2E headless.

### Slide 16 – Exercise 3.2: Job-Winning Web Dev Skills 2026
- **Bị AI thay thế:** CRUD JS không type, clone CSS, `useEffect` boilerplate. "Vibe coding" trap: **69.3%** dev gặp code AI trông đúng mà sai (Stack Overflow 2026). Stanford (08/2026): tuyển entry-level (22–25 tuổi) giảm **19%**.
- **6 differentiator:**

| # | Kỹ năng | Số liệu |
|---|---|---|
| 1 | TS strict + Zod | TS #1 trên Octoverse; Zod trong 78% app React |
| 2 | React 19, Next.js 16, Vite, ranh giới server/client component | Vite 92% hài lòng |
| 3 | PostgreSQL + auth cứng (OAuth 2.1, session token, chống XSS/CSRF) | PostgreSQL 57.9% |
| 4 | CI/CD + observability (Vitest, Playwright, GitHub Actions, Sentry/OTel) | |
| 5 | AI verification discipline | 48% tech lead chỉ tin PR do AI viết khi có test tự động |
| 6 | MCP tooling + WCAG 2.2 AA (European Accessibility Act) | |

### Slide 17 – Sprint 3 (120–155m): Web-Dev Audit & QA Agent
- **MCP server TS** (`@modelcontextprotocol/server` + `zod/v4`), 2 tool:
  1. `check_env_leaks`: quét secret hardcode, `.env` chưa gitignore, API key lộ.
  2. `audit_wcag_buttons`: quét component, phần tử tương tác phải là `<button>` có aria, không phải `<div>` bấm được.
- `AGENTS.md` ở root: setup, lệnh lint, quy tắc PR.
- Playwright MCP snapshot audit trên feed Sprint 1.
- **Tiêu chí:** phát hiện secret / nút thiếu label **cố tình cài**, trả lỗi JSON-RPC có `isError: true`; output theo `structuredContent`; chạy CI local pass trước khi bảo vệ; khớp slide 26–27.

### Slide 18 – Live Defense & AI-Assisted Interview
| Phase | 60 giây | Nội dung |
|---|---|---|
| 1 | Không dùng AI | Giải thích từ trí nhớ: ranh giới upload, vì sao bỏ GridFS, vì sao presigned URL ngắn hạn chặn được ghi tùy ý lên server |
| 2 | Share màn hình | Nhận bug giảng viên cài (race condition delta update, Zod schema sai trong MCP tool); dùng AI tìm, phê bình lời giải thích, tự kiểm patch |
| 3 | First-principles | Bảo vệ commit history và PR diff: lý do chọn type, teardown, guardrail |

- **`AI_FAILURE_AUDIT.md` = 15% điểm.** Ghi lỗi AI thật (gridfs-stream, `ReactDOM.render`, MCP v1, thiếu limit Multer...). Mỗi mục 4 phần: (1) prompt, (2) output sai, (3) root cause, (4) fix đã verify (commit + test).

### Slide 19 – Homework 1 (20%): Media Social Platform
| Frontend | Backend |
|---|---|
| React 19 `createRoot`, TS strict, Zod cho mọi input | Express 5 + Mongoose 8 `Post`, index `{ createdAt: -1 }`, `timestamps: true` |
| Stories carousel sự cố; post card WCAG 2.2 AA (`<button>`, `aria-pressed`, key `_id`), không warning console | `POST /api/v2/media/sign`: R2/S3 presigned PUT hoặc Cloudinary signed params, ngắn hạn |
| Upload bằng `FormData` native, progress bar, **optimistic update** | Mọi mutation có Firebase v10+ Bearer; thiếu → 401 |
| Pusher delta sync, cleanup, chống trùng | 0 GridFS, 0 URL Heroku; khớp slide 30 |

### Slide 20 – Homework 2 (20%): Custom Web-Dev MCP Server & QA Agent
- **3 tool:**
  1. `scan_env_secrets`: read-only, quét AST + regex tìm key lộ, token, `.env` chưa commit đúng cách.
  2. `audit_wcag_route`: dùng accessibility tree của Playwright audit route theo WCAG 2.2 AA.
  3. `propose_a11y_patch` **[MUTATING]**: sinh unified diff sửa lỗi a11y; bắt buộc người duyệt.
- **Governance:** `ToolLoopAgent` `stopWhen: isStepCount(15)`; `toolApproval: { propose_a11y_patch: 'user-approval' }`; stdio log ra stderr hoặc HTTP kiểm Origin + bind 127.0.0.1; `AGENTS.md` ở root; khớp slide 31.

### Slide 21 – Homework 3 (20%): Man Dan FC Streak Tracker, CI/CD & Observability
- **Tracker:** đếm chuỗi thua liên tiếp realtime, delta bảng xếp hạng (thứ 2 từ dưới lên), stories phản ứng fan sau trận.
- **CI** `.github/workflows/ci.yml`: `tsc --noEmit`, ESLint, Vitest (test biên của streak), Playwright headless, chạy mỗi PR.
- **Observability:** `@sentry/react` + `browserTracingIntegration()`, Core Web Vitals (LCP, INP, CLS) lúc traffic trận đấu tăng.
- **Portfolio:** URL live, WCAG 2.2 AA (Lighthouse ≥ 95), README kiến trúc, `.env.example`, `AI_FAILURE_AUDIT.md`; khớp slide 32.

### Slide 22 – Part 1 Complete
Tóm tắt: Ex 0–1/Sprint 1–2 (runtime + upload, Express 5 + Multer ≥ 2.3.0, delta feed); Ex 2–3/Sprint 3 (MCP v2, ToolLoopAgent bounded, Playwright MCP, AGENTS.md, hiring benchmark); HW1–3 blueprint. Chuyển sang Part 2.

### PART 2 – Code contracts, challenge, rubric

### Slide 23 – Sprint 1 Contract: createRoot, TS Strict & Delta Feed
```tsx
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
const container = document.getElementById('root');
if (!container) throw new Error('Root container missing');
createRoot(container).render(<StrictMode><App /></StrictMode>);
```
```ts
// src/types/post.ts – Zod v4
import { z } from 'zod';
export const PostSchema = z.object({
  _id: z.string(),
  authorUid: z.string(),
  username: z.string(),
  caption: z.string(),
  mediaUrl: z.string().url(),
  createdAt: z.string().datetime(),
});
export type Post = z.infer<typeof PostSchema>;
```
```ts
// src/hooks/useSocialFeed.ts
export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  useEffect(() => {
    const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY, { cluster: import.meta.env.VITE_PUSHER_CLUSTER });
    const channel = pusher.subscribe('posts');
    channel.bind('inserted', (rawDoc: unknown) => {
      const parsed = PostSchema.safeParse(rawDoc);
      if (!parsed.success) return;
      const doc = parsed.data;
      setPosts(prev => prev.some(p => p._id === doc._id) ? prev : [doc, ...prev]);
    });
    return () => { channel.unbind_all(); pusher.unsubscribe('posts'); pusher.disconnect(); };
  }, []);
  return { posts };
}
```
- Invariant: không `ReactDOM.render`; delta dedupe thay refetch toàn feed; Zod parse ở biên runtime.

### Slide 24 – Sprint 2 Contract (A): Signed Direct Upload (FE)
```tsx
// src/components/MediaUpload.tsx (rút gọn)
const fileInputId = useId();
const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) return alert('File exceeds 5MB limit');
  setUploading(true);
  const idToken = await auth.currentUser?.getIdToken();
  const res = await fetch('/api/v2/media/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
    body: JSON.stringify({ mimeType: file.type, size: file.size }),
  });
  const { uploadUrl, publicUrl } = await res.json();
  await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
  setUploading(false);
};
// <label htmlFor={fileInputId}>Upload Verified Evidence</label>
// <input id={fileInputId} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} disabled={uploading} />
```
| Upload invariant | Nội dung |
|---|---|
| 1 | Không import `form-data` của Node; dùng `File`, `Blob`, `fetch` PUT |
| 2 | Không bundle secret storage vào client |
| 3 | Client chặn trước: ≤ 5MB, MIME `jpeg/png/webp`, rồi mới xin chữ ký |
| 4 | DB chỉ lưu CDN public URL + `authorUid` đã verify |

### Slide 25 – Sprint 2 Contract (B): Express 5 Presigned URL & Mongoose 8
```ts
// server/routes/media.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
const s3 = new S3Client({ region: 'auto' });
const SignRequestSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().max(5 * 1024 * 1024),
});
router.post('/sign', verifyFirebaseToken, async (req, res) => {
  const { mimeType, size } = SignRequestSchema.parse(req.body);
  const key = `evidence/${req.user.uid}/${Date.now()}.${mimeType.split('/')[1]}`;
  const command = new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key, ContentType: mimeType });
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 120 });
  res.json({ uploadUrl, publicUrl: `${process.env.CDN_BASE_URL}/${key}` });
});
```
```ts
// server/models/Post.ts + routes/posts.ts
const PostSchema = new Schema({
  authorUid: { type: String, required: true, index: true },
  username: { type: String, required: true },
  caption: { type: String, required: true },
  mediaUrl: { type: String, required: true },
}, { timestamps: true });
PostSchema.index({ createdAt: -1 });
postsRouter.get('/api/v2/posts', async (req, res) => {
  res.json(await Post.find().sort({ createdAt: -1 }).limit(20).lean());
});
```
- Invariant: Express 5 async native; presign 120 giây; index `createdAt: -1` + `lean()`.

### Slide 26 – Sprint 3 Contract (A): Custom MCP Server v2
```ts
// mcp-audit-server/src/index.ts
import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
const server = new McpServer({ name: 'mcp-audit-server', version: '2.0.0' });
server.registerTool('check_env_leaks', {
  description: 'Scans project src/ for hardcoded API keys, secrets, or Heroku URLs',
  inputSchema: z.object({ dir: z.string() }),
}, async ({ dir }) => {
  console.error(`[INFO] Scanning directory ${dir} for leaks...`);
  try {
    return { content: [{ type: 'text', text: 'Clean: Zero leaked credentials detected.' }] };
  } catch (err: any) {
    return { isError: true, content: [{ type: 'text', text: `Scan failed: ${err.message}` }] };
  }
});
await server.connect(new StdioServerTransport());
```
| Guardrail | Nội dung |
|---|---|
| 1 | Chỉ dùng `server.registerTool()` v2; `server.tool()` v1 đã bị gỡ |
| 2 | Lỗi không fatal: `isError: true` + content để LLM retry |
| 3 | Log qua `console.error`; stdout chỉ JSON-RPC |
| 4 | HTTP: kiểm `Origin` (403), bind `127.0.0.1` |

### Slide 27 – Sprint 3 Contract (B): ToolLoopAgent & AGENTS.md
```ts
// agent/qaAgent.ts
import { ToolLoopAgent, isStepCount } from 'ai';
export const qaAgent = new ToolLoopAgent({
  model: 'anthropic/claude-3-5-sonnet-20241022',
  instructions: 'Autonomously audit project files for WCAG 2.2 AA violations and secret leaks. Never apply patches without approval.',
  tools: { scanSecrets: scanSecretsTool, auditWcag: auditWcagTool, applyPatch: applyPatchTool },
  stopWhen: isStepCount(15),
  toolApproval: { applyPatch: 'user-approval' },
});
```
- `AGENTS.md` mẫu: stack (React 19, TS strict, Zod v4; Express 5, Mongoose 8, R2/S3 presigner); pipeline bắt buộc (`npm run typecheck`, `npm run test`, `npx playwright test`); cấm `gridfs-stream`, `multer-gridfs-storage`, `ReactDOM.render`, Firebase v8, commit secret / private key / URL Heroku.

### Slide 28 – Live Defense Challenge Bank (4 thử thách × 3 phút)
| Challenge | Bối cảnh | Cách sửa yêu cầu |
|---|---|---|
| **A** Media upload | Route upload dính GHSA-qvfw-j98x-7q72 | Multer ≥ 2.3.0; `fileFilter` đồng bộ kiểm **magic bytes**; giới hạn size trước khi ghi buffer |
| **B** Feed race | Optimistic post xung đột với event Pusher | Updater dedupe nguyên tử `prev => prev.some(p => p._id === doc._id) ? prev : [doc, ...prev]` |
| **C** MCP contract | `audit_wcag_route` làm hỏng parse ở client | Khai báo `outputSchema`, trả `structuredContent` hợp lệ, stdout không lẫn log |
| **D** AI code audit 90s | PR 20 dòng do agent viết | Tìm 3 lỗi: thiếu kiểm `response.ok`, stale closure trong `useEffect`, không validate `req.body` |

### Slide 29 – Top 5 AI Hallucinations
| # | AI sinh sai | Sửa |
|---|---|---|
| 1 | `gridfs-stream`, `multer-gridfs-storage@5` | Presigned R2/S3 hoặc Cloudinary signed |
| 2 | MCP v1 `server.tool(...)` + `SSEServerTransport` | v2 `server.registerTool()` + `StdioServerTransport` / Streamable HTTP |
| 3 | `ToolLoopAgent` với `maxSteps`, không approval | `stopWhen: isStepCount(15)` + `toolApproval: { applyPatch: 'user-approval' }` |
| 4 | `ReactDOM.render(...)`, import `form-data` vào frontend | `createRoot(container).render(...)` + `FormData` native |
| 5 | Mock `fetch` chỉ `{ json: async () => [] }`, thiếu `ok`, `status` | Test bug-first: 401/500, `AbortController` abort, timeout |

- Mỗi mục audit phải có ngày, prompt, code sai, **commit hash** của bản sửa.

### Slide 30 – HW1 Contract ("Homework 4"): Signed Media Social Platform
```ts
// server/routes/cloudinarySign.ts
router.post('/sign-cloudinary', verifyFirebaseToken, (req, res) => {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const folder = 'evidence-feed';
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, process.env.CLOUDINARY_API_SECRET!);
  res.json({ signature, timestamp, folder, apiKey: process.env.CLOUDINARY_API_KEY, cloudName: process.env.CLOUDINARY_CLOUD_NAME, ttl: 3600 });
});
```
```tsx
// src/components/EvidencePostCard.tsx
export const EvidencePostCard: React.FC<{ post: Post }> = ({ post }) => {
  const [verified, setVerified] = useState(false);
  return (
    <article className="evidence-card" key={post._id}>
      <header><h3>{post.username}</h3><time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time></header>
      <img src={post.mediaUrl} alt={post.caption} loading="lazy" />
      <p>{post.caption}</p>
      <button aria-pressed={verified} onClick={() => setVerified(!verified)}>{verified ? 'Evidence Verified' : 'Verify Evidence'}</button>
    </article>
  );
};
```
- Guarantee: thiếu token → 401; TTL chữ ký 3600s; `loading="lazy"`, ARIA, không log debug.

### Slide 31 – HW2 Contract ("Homework 5"): 3-Tool MCP Dev Agent & Playwright QA
```ts
// mcp-dev-agent/tools/auditWcag.ts
export function registerWcagTool(server: McpServer) {
  server.registerTool('audit_wcag_route', {
    description: 'Inspects DOM accessibility tree snapshot for unlabeled buttons, missing labels, and broken headings.',
    inputSchema: z.object({ url: z.string().url() }),
  }, async ({ url }) => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url);
    const snapshot = await page.accessibility.snapshot();   // xem Mục 4, #3
    await browser.close();
    const violations = parseA11ySnapshot(snapshot);
    return { content: [{ type: 'text', text: JSON.stringify(violations) }], structuredContent: { violationCount: violations.length, violations } };
  });
}
```
| Tool | `readOnlyHint` | Autonomous | Scope |
|---|---|---|---|
| `scan_env_secrets` | `true` | Được | Regex quét `.env`, config, source |
| `audit_wcag_route` | `true` | Được | Playwright headless lấy accessibility tree |
| `propose_a11y_patch` | `false` | **Cấm**, cần `toolApproval: 'user-approval'` | Sửa source / JSX trong repo |

### Slide 32 – HW3 Contract ("Homework 6"): GitHub Actions CI & Sentry
```yaml
# .github/workflows/ci.yml
name: Full-Stack CI Quality Pipeline
on: [push, pull_request]
jobs:
  quality-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: 'npm' }
      - run: npm ci
      - name: TypeScript Strict Check
        run: npm run typecheck
      - name: Linter Check
        run: npm run lint
      - name: Unit & Integration Tests
        run: npm run test
      - name: Install Playwright Browsers
        run: npx playwright install --with-deps
      - name: End-to-End Tests
        run: npx playwright test
```
```ts
// src/lib/observability.ts
import * as Sentry from '@sentry/react';
Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: 1.0,
  tracePropagationTargets: ['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/],
});
export function trackCoreWebVitals(metric: { name: string; value: number }) {
  Sentry.setMeasurement(metric.name, metric.value, 'millisecond'); // LCP < 2.5s, INP < 200ms, CLS < 0.1
}
```
- Chuẩn: CI chặn merge; Sentry theo dõi exception + CWV; tracker Man Dan FC Lighthouse a11y ≥ 95, pass Playwright test biên của streak.

### Slide 33 – Rubric Lab 6 (100 điểm)
| Hạng mục | Điểm | Tiêu chí |
|---|---|---|
| Media Social Architecture & Type Safety | **25** | TS strict + Zod ở biên; `createRoot`; feed state dedupe delta Pusher; WCAG 2.2 AA + bàn phím |
| Signed Media Upload & Backend Security | **25** | Presigned upload (R2/S3/Cloudinary); Express 5 async không unhandled rejection; Mongoose 8 index `createdAt` giảm dần; Multer ≥ 2.3.0 + `fileFilter` đồng bộ + Firebase ID token guard |
| Custom AI Agent for Web Devs | **25** | MCP server v2; ToolLoopAgent `stopWhen: isStepCount(15)`; `toolApproval` cho mutation + Playwright MCP; `AGENTS.md` (stack, pipeline, pattern cấm) |
| Career Readiness, CI/CD & Audit | **25** | GitHub Actions (typecheck, Vitest, Playwright); Sentry error + CWV; Lighthouse a11y ≥ 95; `AI_FAILURE_AUDIT.md` (15%) |

**−20 điểm:** commit secret / API key, URL Heroku chết, import `gridfs-stream`, tool agent mutation không có guard.

### Slide 34 – Continuity Matrix Lab 2 → 6 & Repo Tree
| Lab | Chủ đề |
|---|---|
| Lab 2 | React cơ bản, lifecycle, virtual DOM |
| Lab 3 | Global state, routing |
| Lab 4 | React Router v7, FormContext, Mongoose 8 REST |
| Lab 5 | Split Context, 60fps Reels, Change Streams, WebMCP (web **cho** agent) |
| Lab 6 | TS strict, signed object storage, custom MCP server (agent **cho** dev), CI/CD 2026 |

```text
uits3t-lab6-agentic-webdev/
├── .github/workflows/ci.yml     # typecheck, Vitest, Playwright
├── AGENTS.md                    # luật cho agent (AAIF)
├── AI_FAILURE_AUDIT.md
├── apps/
│   ├── web/                     # React 19, TS strict, Vite, Tailwind
│   │   └── src/{components,hooks,lib}   # EvidencePostCard, useSocialFeed, Sentry
│   └── api/                     # Express 5, Mongoose 8, R2/S3 presigner
│       └── src/{middleware,routes}      # Firebase auth, Multer magic-byte guard; media, posts
├── packages/
│   └── mcp-audit-server/        # MCP v2, stdio, QA tools
└── tests/
    └── e2e/                     # Playwright accessibility suites
```

### Slide 35 – Executive Directive & Career Launchpad
- `./scripts/lab6_career_launchpad.sh --verify-all`: 5 check `[VERIFIED]` (TS strict + Zod; presigned storage + Express 5 guard; MCP v2 + ToolLoopAgent bounded; Vitest + Playwright CI; AI-assisted interview & audit).
- 3 takeaway: coi AI là generator không tất định, phải verify; validate schema runtime ở mọi biên mạng và agent; CI/CD tất định đảm bảo tin cậy và bảo mật.

### PART 3 – Bonus homework (A1–A4) & Capstone S3T Pulse

### Slide 36 – A1: Optimistic UI, Idempotency & Offline Queue
| Lỗi naive | Cách chuẩn |
|---|---|
| **Duplicate cards:** optimistic insert + event Pusher cùng render | React 19 `useOptimistic` + `clientRequestId = crypto.randomUUID()`; bỏ qua event Pusher có `clientRequestId` đang chờ |
| **Ghost rollback:** timeout làm card kẹt "pending" | Express 5 + Mongoose 8 **unique index** trên `clientRequestId`; trùng thì trả 200 với bản đã lưu, không ghi DB |
| **Double-submit:** bấm liên tục tạo bản ghi trùng, sai counter | **IndexedDB offline queue:** lưu request lỗi, badge "Pending Sync", tự flush khi `window` nhận event `online` |

### Slide 37 – A2: Polyglot Bridge (PostgreSQL + MongoDB)
| Domain | Engine | Yêu cầu |
|---|---|---|
| Users, roles, RBAC | PostgreSQL (Prisma) | Bảng `users`, `roles`, `user_roles`, foreign key có index |
| Moderation audit log | PostgreSQL (Prisma) | Append-only; insert tham số hóa; index `(target_id, action_timestamp)` |
| Posts, reels, streak feed | MongoDB 8 (Mongoose) | Index `createdAt`, dedupe `clientRequestId`, change stream `fullDocument` → Pusher |
| Rate limit (**OPTIONAL**) | Redis | Sliding window `INCR` + `EXPIRE` cho `/api/v2/media/sign` |

### Slide 38 – A3: Streamable HTTP MCP PR Reviewer
- **4 bước:** (1) `POST /mcp` stateless, kiểm `Origin` (403), header `MCP-Protocol-Version`, `Mcp-Method`; (2) GitHub Actions dựng preview, Playwright lấy a11y snapshot + DevTools LCP/INP; (3) Gemini qua `@google/genai` Interactions API, tool tên snake_case, chỉ dùng Streamable HTTP; (4) đăng bảng review Markdown lên PR, bắt buộc maintainer duyệt trước khi merge.
- **Guardrail:** (01) không đưa secret production vào workflow của PR từ fork; (02) Origin không hợp lệ → 403 (chống DNS rebinding); (03) bot chỉ đọc, không tự merge, không ghi vào `main` (branch protection).

### Slide 39 – A4: Security, Magic-Byte & INP Hardening
- **Backend:** kiểm magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47`), không tin `file.mimetype`; header CSP, HSTS preload, `X-Content-Type-Options: nosniff`, CORS allowlist.
- **Frontend:** batch token streaming của AI bằng `requestAnimationFrame` hoặc `startTransition` để INP không xấu; WCAG 2.2 AA + EAA: target 44×44px, contrast ≥ 4.5:1 trên dark theme, `:focus-visible` rõ, không keyboard trap.

### Slide 40 – Capstone: S3T Pulse – Verified Civic & Media Hub
Gộp Lab 1 → Lab 6 thành một nền tảng full-stack + 2 agent.
- **Track A `#JusticeForHimassTanVuu`:** Handcam POV Reels 60fps, Recoil Telemetry HUD, dossier bằng chứng, petition counter `$inc` + Pusher.
- **Track B Man Dan FC:** chuỗi thua, delta bảng xếp hạng (thứ 2 từ dưới), feed phản ứng fan.
- **Giá trị portfolio:** monorepo deploy + CI + Sentry; **dual agent** = WebMCP trong browser (Lab 5) + custom MCP server v2 cho dev QA (Lab 6).

### Slide 41 – 6-Lab Synthesis Matrix
| Lab | Module trong S3T Pulse |
|---|---|
| 01 | App shell ngữ nghĩa, landmark, target 44px, drawer `@container` |
| 02 | UI primitive, điều hướng bàn phím, validation client |
| 03 | Theme token, custom hook, `AbortController`, filter derived |
| 04 | Route `/dossier/:id`, form state machine, CRUD Express 5 + Mongoose 8 |
| 05 | Reels 60fps, petition `$inc`, Change Stream, tool WebMCP |
| 06 | Man Dan FC Streak Hub, signed media R2/Cloudinary, MCP QA agent, GitHub Actions + Sentry CWV |

### Slide 42 – 4-Layer System Contract
| Layer | Nội dung |
|---|---|
| Frontend | React 19 `createRoot`, React Router v7, TS strict + Zod, Split Context + `useReducer`, Reels 60fps, Man Dan FC tracker, `<dialog>` native |
| Backend & Media API | Express 5 async, Firebase v10+ Bearer, presigned R2/S3 hoặc Cloudinary signed, `$inc` petition, Change Stream → Pusher |
| Data | MongoDB 8 (`Post`, `Reel`, `Streak`, index `createdAt` + `clientRequestId`); PostgreSQL + Prisma **tùy chọn** cho RBAC + audit log |
| Dual-agent | WebMCP trong browser (`requestUserInteraction`, `/public/llms.txt`) + MCP server v2 QA agent + ToolLoopAgent theo `AGENTS.md` |

### Slide 43 – 4 Milestone & Repo Tree (2 tuần, 1–2 sinh viên)
| Milestone | Ngày | Việc |
|---|---|---|
| M1 Core | 1–3 | Vite + React 19 TS strict; Router v7 dossier layout; Split Context; shell WCAG |
| M2 Media & Feed | 4–7 | Signed upload; Reels 60fps; Man Dan FC tracker; Pusher Change Stream |
| M3 Dual-agent | 8–11 | Tool WebMCP có consent; MCP server v2; ToolLoopAgent có `stopWhen`; ghi tool vào `AGENTS.md` |
| M4 CI/CD | 12–14 | GitHub Actions (Vitest, Playwright a11y); Sentry CWV; deploy staging; hoàn thiện `AI_FAILURE_AUDIT.md` |

```text
s3t-pulse-capstone/
├── AGENTS.md
├── AI_FAILURE_AUDIT.md
├── .github/workflows/ci.yml
├── apps/{web (React 19 + TS + WebMCP), api (Express 5 + Mongoose 8 + Presigner)}
├── packages/mcp-audit/        # MCP server v2 + ToolLoopAgent
└── tests/e2e/                 # Playwright
```

### Slide 44 – Capstone Rubric (100 điểm)
| Scorecard | Điểm | Tiêu chí |
|---|---|---|
| Frontend, TS strict, a11y | 25 | `createRoot`, **0 `any`**; Zod cho mọi API response + form; WCAG 2.2 AA, 44px, Lighthouse ≥ 95 |
| Signed media & API | 25 | Không media nào đi qua RAM backend; Express 5 + Mongoose 8; Firebase Bearer → 401 |
| Dual AI agent | 25 | WebMCP có `requestUserInteraction`; MCP server v2 + ToolLoopAgent `stopWhen`; `AGENTS.md` ghi schema tool + giới hạn |
| CI/CD, Sentry, audit | 25 | GitHub Actions nhiều stage (Vitest + Playwright a11y); Sentry error boundary + CWV; `AI_FAILURE_AUDIT.md` (15%) |

**−20 điểm:** lộ credential, URL Heroku, `gridfs-stream`, agent ghi mà không validate.

### Slide 45 – Career Launchpad
`./s3t_pulse_verify.sh`: 5 check (TS + Zod; presigned + Express 5 guard; WebMCP + MCP v2; Vitest + Playwright CI + Sentry CWV; interview & audit) đều `[VERIFIED]`.

### Slide 46 – References
Stack Overflow 2026, GitHub Octoverse 2026, State of React 2025, Stanford Digital Economy Lab (08/2026), DORA 2026, GreatFrontEnd AI-assisted interviews (10/2026); MCP spec 2026-07-28, TS MCP SDK v2, Vercel AI SDK ToolLoopAgent, Chrome DevTools MCP + Playwright MCP, AGENTS.md (AAIF), R2 + Cloudinary, Express 5 + advisory Multer GHSA-qvfw-j98x-7q72.

---

## 3. Bảng tổng hợp nhanh

### 3.1 Exercise → Sprint → Homework → Contract

| Exercise | Chủ đề | Sprint | Homework liên quan | Contract |
|---|---|---|---|---|
| 0.1 | `createRoot`, TS strict, auth hygiene, `<dialog>` | 1 | HW1 | 23 |
| 0.2 | `FormData` native, key ổn định, delta feed | 1 | HW1 | 23 |
| 1.1 | Presigned storage thay GridFS | 2 | HW1 | 24 |
| 1.2 | Express 5 signing API, Multer, magic bytes | 2 | HW1, A4 | 25 |
| 2.1 | MCP server v2 | 3 | HW2, A3 | 26 |
| 2.2 | ToolLoopAgent, Playwright MCP, DevTools MCP | 3 | HW2 | 27, 31 |
| 3.1 | `AGENTS.md`, CI gates | 3 | HW3 | 27, 32 |
| 3.2 | Kỹ năng tuyển dụng 2026 | Block 5 | HW3 (portfolio) | – |

### 3.2 Trọng số
| Thành phần | Trọng số |
|---|---|
| HW1 / HW2 / HW3 | 20% mỗi bài |
| `AI_FAILURE_AUDIT.md` | 15% |
| Rubric Lab 6 | 100 điểm, −20 nếu vi phạm guardrail |
| Capstone | Rubric riêng 100 điểm (slide 44) |

### 3.3 Checklist không được vi phạm
| ✅ | Mục |
|---|---|
| ☐ | `createRoot`, không `ReactDOM.render`; TS strict, không `any`; Zod ở mọi biên (request body, response API, payload Pusher, input tool MCP) |
| ☐ | Không `gridfs-stream` / `multer-gridfs-storage`; media đi thẳng lên storage, server chỉ ký |
| ☐ | Signed URL ngắn hạn, bind `ContentType`; MIME `jpeg/png/webp`; ≤ 5MB (client và server) |
| ☐ | Multer ≥ 2.3.0, `limits.fileSize`, `fileFilter`, kiểm magic bytes |
| ☐ | Firebase v10+ modular; `onAuthStateChanged` đăng ký một lần; Bearer guard → 401 |
| ☐ | `FormData` native; `key={_id}`; `<button>` có `aria-pressed`/`aria-label`; không `console.log` trong JSX |
| ☐ | Pusher delta dedupe `_id`; cleanup `unbind_all` + `unsubscribe` + `disconnect` |
| ☐ | MCP v2 `registerTool`, log ra stderr, lỗi trả `isError: true`, `outputSchema` + `structuredContent` |
| ☐ | ToolLoopAgent `stopWhen: isStepCount(15)`; tool mutation qua `toolApproval: 'user-approval'` |
| ☐ | HTTP MCP: kiểm `Origin` → 403, bind `127.0.0.1` |
| ☐ | `AGENTS.md` root; CI: typecheck, lint, Vitest, Playwright |
| ☐ | Sentry + CWV; Lighthouse a11y ≥ 95; 44×44px; contrast 4.5:1 |
| ☐ | Secret chỉ trong `.env` (gitignored), client chỉ `VITE_*`; không URL Heroku |
| ☐ | `AI_FAILURE_AUDIT.md` 4 phần + commit hash; commit atomic |

### 3.4 Stack công nghệ (phiên bản npm kiểm ngày 11/12/2026)
| Tầng | Công nghệ |
|---|---|
| Frontend | React 19.3, Vite 8, TypeScript strict, Zod 4, React Router v7, CSS Modules, `pusher-js`, `firebase` 13 (modular) |
| Backend | Express 5.3, **Mongoose 8** (npm `latest` là 9: phải ghim `^8`), `@aws-sdk/client-s3` + `s3-request-presigner`, `cloudinary` 2, `multer` 2.5, `firebase-admin` 14 |
| Agent | `@modelcontextprotocol/server` 2.5 (+ `/stdio`), `ai` 7 (`ToolLoopAgent`, `isStepCount`, `toolApproval`), `@playwright/mcp`, `chrome-devtools-mcp`, `@google/genai` |
| Test / CI | Vitest, Testing Library, supertest, MongoDB chạy bằng `compose.yaml`, Playwright 1.66, GitHub Actions |
| Observability | `@sentry/react` 11 |
| Bonus | Prisma + PostgreSQL (A2), IndexedDB (A1), Helmet hoặc header tự set (A4) |
| Bỏ | `ReactDOM.render`, CRA, MUI v4 `makeStyles`, styled-components, Firebase v8, `gridfs-stream`, `multer-gridfs-storage`, `form-data` trong browser, Heroku, MCP v1 `server.tool()` + `SSEServerTransport`, `maxSteps` |

---

## 4. Điểm không nhất quán / lỗi thời trong slide (cần lưu ý khi code)

| # | Vấn đề | Chi tiết | Xử lý |
|---|---|---|---|
| 1 | Đánh số homework | Slide 30–32 ghi "Homework 4/5/6" | Là HW1/2/3 |
| 2 | Giới hạn số bước agent | Ex 2.2: `isStepCount(20)`; Slide 27, HW2, rubric: `isStepCount(15)` | Dùng **15** (rubric chấm) |
| 3 | `page.accessibility.snapshot()` (slide 31) | **Đã kiểm:** API này không còn trong type của Playwright 1.66 | Dùng `page.locator('body').ariaSnapshot()` (YAML) hoặc `page.ariaSnapshot()`; ghi vào audit |
| 4 | TTL chữ ký | Slide 11: `expiresIn ≤ 300s`; slide 25: 120s; slide 30 Cloudinary: `ttl: 3600` | Presigned PUT: **120s**. Cloudinary: chữ ký Cloudinary tự hết hạn sau 1 giờ theo `timestamp`, trường `ttl` chỉ là thông tin |
| 5 | Model trong slide 27 | `'anthropic/claude-3-5-sonnet-20241022'` (model cũ, chuỗi qua AI Gateway cần key gateway) | Model lấy từ env `QA_AGENT_MODEL`; test dùng mock model của `ai/test`, CI không cần key |
| 6 | `alert()` trong slide 24 | Lab 4 cấm `window.alert` | Hiện lỗi bằng text `role="alert"` trong form |
| 7 | Slide 24 không kiểm `res.ok` | Chính là lỗi trong Challenge D | Luôn kiểm `res.ok` trước `res.json()`, parse response bằng Zod |
| 8 | `key` đặt trong `EvidencePostCard` (slide 30) | `key` trên phần tử gốc bên trong component vô tác dụng | Đặt `key={post._id}` ở chỗ `.map()` |
| 9 | Route ký Cloudinary | Slide 30: `POST /sign-cloudinary`; slide 12, 19: `POST /api/v2/media/sign` | Một route `POST /api/v2/media/sign`, trả shape theo provider đang cấu hình |
| 10 | Pusher channel / event | Slide 23: channel `posts`, event `inserted`; Lab 5 dùng `new-message` | Feed: `posts` / `inserted`; các domain khác đặt theo mẫu `<domain>` / `<verb-past>` (xem `project-rules.md`) |
| 11 | Mongoose version | Đề: Mongoose 8; npm `latest` = 9.x | Ghim `mongoose@^8` |
| 12 | Node trong CI | Slide 32: `node-version: 20` | Dùng **24** (Node 20 đã hết hạn hỗ trợ 04/2026; `firebase` đang cài yêu cầu ≥ 24.12; máy local đang chạy 26) |
| 13 | `structuredContent` | Slide 26 không có `outputSchema`; Sprint 3 + Challenge C bắt buộc | Mọi tool đều khai `outputSchema` và trả `structuredContent` |
| 14 | Storage provider | Đề cho chọn R2 / S3 / Cloudinary | **Cloudinary signed** cho cả Exercise, Homework và deploy (free, không cần thẻ). MinIO không dùng: image không còn kéo được |
| 15 | Tailwind vs CSS Modules | Slide 4, 34 nhắc Tailwind | CSS Modules như Lab 4–5 |
| 16 | `isError` khi phát hiện vi phạm | Slide 17: phát hiện secret / nút thiếu nhãn trả `isError: true`; slide 26: `isError` chỉ dùng cho lỗi chạy | Theo slide 17: có vi phạm → `isError: true` **kèm** `structuredContent`; lỗi chạy → `isError: true` chỉ có text |
| 17 | Domain trong `tracePropagationTargets` (slide 32) | `api.s3t-lab6.uit.edu.vn` là tên giả, không có thật | Dùng `localhost` và URL API Render của mình |
| 18 | Web Vitals thủ công (slide 32) | `browserTracingIntegration()` đã tự đo LCP, CLS, INP; hàm `trackCoreWebVitals` chỉ cần nếu muốn gửi số đo riêng | Bật tracing trước; khi cài Sentry kiểm event có LCP/INP rồi mới quyết định có thêm `setMeasurement` |
| 19 | Package và API của Homework | **Đã kiểm 24/12/2026** (npm + type): `@sentry/react` 11, `web-vitals` 6, `fake-indexeddb` 6, `@google/genai` 3.12 (có `interactions`), `helmet` 9, `prisma` 8; MCP SDK có `createMcpHandler`, `originValidationResponse`, `localhostAllowedOrigins`, header `Mcp-Method`, `MCP-Protocol-Version` | Không có package bịa. Chỗ duy nhất phải thay là `page.accessibility.snapshot()` (#3) |

---

## 5. Prompt gợi ý cho AI IDE

```text
Bạn đang hỗ trợ tôi làm UIT S3T Lab 6 (React 19 + TS strict + Zod 4, Express 5, Mongoose 8, signed upload,
MCP server v2, ToolLoopAgent, Playwright, GitHub Actions, Sentry). Đọc AGENTS.md, project-rules.md và docs/Context.md trước.
Làm đúng một task ID trong WBS. Không any, Zod ở mọi biên, media không đi qua server, MCP log ra stderr và trả
isError/structuredContent, agent có stopWhen: isStepCount(15) và toolApproval cho tool mutation, secret chỉ trong .env.
Tránh 5 hallucination ở slide 29 và mục 4 của Context.md; gặp lỗi AI thật thì ghi lại cho AI_FAILURE_AUDIT.md.
```
