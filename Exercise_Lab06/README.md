# Exercise Lab 06

Một npm workspace gồm 3 project: `web` (React 19 + TS), `api` (Express 5 + TS), `mcp` (MCP server v2 + QA agent). Mỗi exercise có folder và route riêng.

**Thầy chấm exercise nào thì xem đúng dòng của exercise đó trong bảng dưới.**

## 1. Bản đồ exercise

| Exercise | Nội dung | Sprint | Route / lệnh | Code | Task ID |
|---|---|---|---|---|---|
| **Ex 0.1** | `createRoot`, TS strict, Zod, Firebase modular, `<dialog>` đăng nhập | Sprint 1 | `/ex0` | [web/src/main.tsx](web/src/main.tsx), [web/src/ex0-feed-core/](web/src/ex0-feed-core/), `web/src/lib/firebase.ts` | `E0-xx` |
| **Ex 0.2** | `FormData` native, key `_id`, delta feed `usePusherDelta` | Sprint 1 | `/ex0` | [web/src/ex0-feed-core/](web/src/ex0-feed-core/) (`StoriesStrip`, `EvidenceUploadForm`, `PostStream`) | `E0-xx` |
| **Ex 1.1** | Signed direct upload (Cloudinary) | Sprint 2 | `/ex1` | [web/src/ex1-media-upload/](web/src/ex1-media-upload/) (`MediaUpload`) | `E1-xx` |
| **Ex 1.2** | Express 5 signing API, Mongoose 8 `Post`, Multer + magic bytes | Sprint 2 | `POST /api/v2/media/sign`, `/api/v2/posts` | [api/src/](api/src/) | `E1-xx` |
| **Ex 2.1** | MCP server v2: `check_env_leaks`, `audit_wcag_buttons` | Sprint 3 | `npm run mcp -w mcp`, `npm run smoke -w mcp` | [mcp/src/](mcp/src/) | `E2-xx` |
| **Ex 2.2** | `ToolLoopAgent` bounded + approval, Playwright snapshot audit | Sprint 3 | `npm run agent -w mcp`, `npm run e2e`, `npm run snapshot -w mcp` (cần web chạy ở :4173) | `mcp/src/agent/`, [e2e/](e2e/) | `E2-xx` |
| **Ex 3.1** | `AGENTS.md` phân cấp + CI gates | Sprint 3 | GitHub Actions, `npm run audit` | [../AGENTS.md](../AGENTS.md), [AGENTS.md](AGENTS.md), `../.github/workflows/ci.yml` | `E3-xx` |
| **Ex 3.2** | Kỹ năng tuyển dụng 2026 → bằng chứng trong repo | Block 5 | – | [ex3-career/SKILLS_MAP.md](ex3-career/SKILLS_MAP.md) | `E3-xx` |

> Trạng thái từng task: [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md). Bằng chứng ở [evidence/](evidence/), tên file bắt đầu bằng `ex0-`…`ex3-`.

## 2. Sprint ghép exercise nào

| Sprint | Ghép | Deliverable |
|---|---|---|
| Sprint 1 | Ex 0.1 + 0.2 | Social Evidence Feed shell: `StoriesStrip`, `EvidenceUploadForm`, `PostStream`; không warning console |
| Sprint 2 | Ex 1.1 + 1.2 | Upload có progress → `/sign` (401/400 đúng) → `/posts`; bundle không có secret |
| Sprint 3 | Ex 2.1 + 2.2 + 3.1 | MCP server bắt được secret / nút không label cài sẵn; Playwright snapshot feed Sprint 1; CI local pass |

## 3. Chạy

```bash
docker compose up -d          # ở gốc Lab06: mongo
cp .env.example .env          # điền Firebase, Pusher, Cloudinary
npm install
npm run dev                   # web :5173 + api :3001
npm run typecheck && npm run lint && npm run test
```
