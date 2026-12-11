# AGENTS.md — Exercise_Lab06

Kế thừa [../AGENTS.md](../AGENTS.md). File này chỉ ghi phần riêng của khối Exercise và được ưu tiên hơn file root khi sửa code trong folder này.

## Setup

```bash
docker compose up -d   # ở gốc Lab06
cp .env.example .env
npm install
```

## Lệnh

| Việc | Lệnh (chạy trong `Exercise_Lab06/`) |
|---|---|
| Dev web + api | `npm run dev` |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit test | `npm run test` |
| Build | `npm run build` |
| E2E | `npm run e2e` |
| MCP server (stdio) | `npm run mcp -w mcp` |
| Gọi thử 2 tool qua stdio | `npm run smoke -w mcp` |
| Audit gate (exit 1 nếu vi phạm) | `npm run audit` |
| QA agent (cần key Gemini) | `npm run agent -w mcp` |
| Accessibility snapshot (cần web ở :4173) | `npm run snapshot -w mcp` |

## Tool MCP (`mcp/src/tools/`)

| Tool | Input | Output (`structuredContent`) | Ghi file |
|---|---|---|---|
| `check_env_leaks` | `{ dir }` | `{ clean, scanned, findings[] }` | Không (`readOnlyHint`) |
| `audit_wcag_buttons` | `{ dir }` | `{ clean, scanned, findings[] }` | Không (`readOnlyHint`) |

`findings[]`: `{ rule, file, line, message, snippet? }`. Có vi phạm → `isError: true` kèm `structuredContent`; lỗi chạy → `isError: true` chỉ có text. `dir` không được ra ngoài thư mục gốc (`MCP_ROOT`, mặc định `Exercise_Lab06/`).

## Giới hạn agent (`mcp/src/agent/`)

- Tối đa 15 bước mỗi lượt (`isStepCount(15)`), tối đa 5 lượt duyệt.
- Tool: `scanSecrets`, `auditWcag`, `readSource` (đọc), `applyPatch` (ghi, **luôn chờ người duyệt**).
- `readSource` / `applyPatch` chỉ nhận file `.ts`, `.tsx`, `.css` trong thư mục gốc.

## Giới hạn riêng

- Code mỗi exercise ở đúng folder: `web/src/ex0-feed-core/`, `web/src/ex1-media-upload/`, `api/src/`, `mcp/src/`. Phần dùng chung của web ở `web/src/lib/`, `web/src/types/`.
- Storage là Cloudinary signed upload, như khối Homework.
- Task ID `E0`–`E3`, WBS: [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).
- Không sửa `Homework_Lab06/` khi đang làm task `E*`.
