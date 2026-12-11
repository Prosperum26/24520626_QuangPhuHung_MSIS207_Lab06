# AGENTS.md — Lab 06 (root)

Luật cho mọi AI agent làm việc trong repo này (Claude Code, Copilot, Codex, Gemini CLI, Cursor...). Theo chuẩn AGENTS.md (Linux Foundation AAIF): file `AGENTS.md` gần thư mục đang sửa nhất được ưu tiên hơn file này ([Exercise_Lab06/AGENTS.md](Exercise_Lab06/AGENTS.md), [Homework_Lab06/AGENTS.md](Homework_Lab06/AGENTS.md)).

Đọc trước khi làm: [docs/Context.md](docs/Context.md) (nội dung đề), [project-rules.md](project-rules.md) (luật kỹ thuật), WBS của khối đang làm. Triết lý: "Generate with AI. Verify with Engineering. Ship with Confidence."

## 1. Repo có gì

| Khối | Folder | WBS | Task ID |
|---|---|---|---|
| Exercise 0–3 (Sprint 1–3) | `Exercise_Lab06/` (workspaces `web`, `api`, `mcp`) | [WBS](Exercise_Lab06/TASK_DECOMPOSITION.md) | `E0`–`E3` |
| Homework 1–3, bonus A1–A4, capstone S3T Pulse | `Homework_Lab06/` (workspaces `apps/web`, `apps/api`, `packages/mcp-audit-server`, `tests/e2e`) | [WBS](Homework_Lab06/TASK_DECOMPOSITION.md) | `H0`–`H3`, `A1`–`A4`, `C` |

## 2. Stack đã duyệt

- **Frontend:** React 19 (`createRoot`), TypeScript strict, Zod 4, Vite 8, React Router v7 (import từ `'react-router'`), CSS Modules, `pusher-js`, Firebase v10+ modular.
- **Backend:** Express 5, Mongoose **8** (ghim `^8`), Zod 4, `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` (Exercise, MinIO), `cloudinary` (Homework), `multer` ≥ 2.3.0, `firebase-admin`.
- **Agent:** `@modelcontextprotocol/server` v2 (+ `@modelcontextprotocol/server/stdio`), `ai` v7 (`ToolLoopAgent`, `isStepCount`), Playwright.
- **Test/CI:** Vitest, Testing Library, supertest, `mongodb-memory-server`, Playwright, GitHub Actions. **Observability:** `@sentry/react`.
- Thêm package ngoài danh sách: chạy `npm view <pkg> version` trước để chắc nó tồn tại, rồi ghi lý do vào `project-rules.md`.

## 3. Lệnh kiểm chứng bắt buộc (chạy trong folder khối)

```bash
npm run typecheck   # tsc --noEmit, 0 lỗi
npm run lint        # ESLint, 0 lỗi
npm run test        # Vitest
npm run build
npm run e2e         # Playwright (khi task có UI)
```

Grep kiểm pattern cấm (phải ra 0 dòng, chạy ở root repo):

```bash
grep -rnE "ReactDOM\.render|gridfs|from 'form-data'|herokuapp\.com|firebase\.initializeApp|server\.tool\(|SSEServerTransport|maxSteps|useNewUrlParser|page\.accessibility" --include=*.ts --include=*.tsx Exercise_Lab06 Homework_Lab06 --exclude-dir=node_modules
```

## 4. Pattern bị cấm

- `gridfs-stream`, `multer-gridfs-storage`; upload binary đi qua RAM server (trừ avatar nhỏ qua Multer có limit).
- `ReactDOM.render`, Create React App, MUI v4 `makeStyles`, styled-components, Tailwind (repo dùng CSS Modules).
- Firebase v8 namespaced; `onAuthStateChanged` trong effect có deps đổi theo input.
- Package `form-data` trong code browser; tự set header `Content-Type: multipart/form-data`.
- MCP v1: `server.tool(...)`, `SSEServerTransport`, `@modelcontextprotocol/sdk`; `console.log` trong MCP server stdio.
- Agent không có `stopWhen`, dùng `maxSteps`, tool ghi file không có `toolApproval: 'user-approval'`.
- `any`, `@ts-ignore`, `as unknown as`; dữ liệu từ mạng chưa qua Zod.
- Commit secret, private key, service account, URL `*.herokuapp.com`.

## 5. Cách làm việc

1. **Một lượt = một task ID** trong WBS. Không tự làm lan sang task khác.
2. **Contract trước:** chốt type/Zod schema, route, payload, tên event Pusher, schema tool MCP rồi mới code.
3. **Test trước:** test đỏ → code tối thiểu → refactor. Bug fix phải có test tái hiện (slide 15).
4. **Verify trước khi nói xong:** chỉ tick `[x]` trong WBS khi đã chạy lệnh ở §3 và thấy output thật. Báo rõ cái gì đã verify, cái gì chưa.
5. **Đơn giản, bám đề:** làm đúng yêu cầu trong `docs/Context.md`, không thêm abstraction hay thư viện ngoài đề. Không chuẩn bị riêng cho live defense, nhưng item kỹ thuật trong challenge bank (slide 28) vẫn làm.
6. **Đúng chỗ:** code đặt đúng folder theo bảng trong README của khối; thêm file mới thì cập nhật bảng đó.
7. Python (nếu cần script): chạy `uv run python`, không gọi `python` trực tiếp.

## 6. AI failure audit

Gặp lỗi AI thật (API sai, package bịa, test xanh giả, lộ secret...) thì ghi lại ngắn gọn cho người dùng đưa vào [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md). Không bịa prompt, bằng chứng hay commit hash.

## 7. Git và PR

- Hỏi người dùng trước khi commit hoặc push. Commit atomic, Conventional Commits, scope theo task: `feat(ex1): ...`, `feat(hw2-mcp): ...`, `feat(a1): ...`, `feat(capstone): ...`, `docs: ...`.
- Chỉ `git add` đúng file của task. Không `--force`, không `--no-verify`, không thêm dòng `Co-Authored-By` (người dùng tự thêm).
- Trước commit: quét diff đã stage tìm secret (`ya29\.`, `BEGIN PRIVATE KEY`, `private_key`, `AIza`, `CLOUDINARY_API_SECRET=.`).
- PR (khi dùng GitHub): mô tả task ID, lệnh đã chạy, kết quả CI.

## 8. Trả lời

Tiếng Việt, thuật ngữ kỹ thuật giữ tiếng Anh.
