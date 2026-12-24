# AGENTS.md — Homework_Lab06

Kế thừa [../AGENTS.md](../AGENTS.md). File này chỉ ghi phần riêng của khối Homework (HW1–3, bonus A1–A4, capstone) và được ưu tiên hơn file root khi sửa code trong folder này.

## Setup

```bash
docker compose up -d                  # ở gốc Lab06; thêm --profile bonus cho A2
cp .env.example .env
npm install
```

## Lệnh

| Việc | Lệnh (chạy trong `Homework_Lab06/`) |
|---|---|
| Dev web + api | `npm run dev` |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit test | `npm run test` |
| Build | `npm run build` |
| E2E | `npm run e2e` |
| MCP server (stdio) | `npm run mcp -w packages/mcp-audit-server` |

## Đặt code ở đâu

| Phần | Web | API / package |
|---|---|---|
| HW1 | `apps/web/src/features/feed/` | `apps/api/src/routes/{media,posts}.ts` |
| HW2 | – | `packages/mcp-audit-server/src/` |
| HW3 | `apps/web/src/features/streak/` | `apps/api/src/routes/streak.ts` |
| A1 | `features/feed/` | `models/Post.ts` (`clientRequestId`) |
| A2 | `features/admin/` | `apps/api/prisma/`, `apps/api/src/rbac/` |
| A3 | – | `packages/mcp-audit-server/src/http.ts`, `../.github/workflows/pr-review.yml` |
| A4 | `features/agent-console/` | `apps/api/src/middleware/` |
| Capstone | `features/pulse/` | `apps/api/src/routes/{reels,petition}.ts` |
| Dùng chung | `apps/web/src/lib/`, `apps/web/src/app/` | `apps/api/src/{env.ts,app.ts,middleware,media,realtime}/` |

Thêm file mới thì cập nhật bảng trong [README.md](README.md).

## Giới hạn riêng

- Storage là **Cloudinary signed upload** (một route `POST /api/v2/media/sign`). Không dùng S3 SDK ở khối này.
- Một feature không import nội bộ của feature khác; chỉ dùng qua `lib/`. Capstone hub được đọc API của feed/streak.
- Task ID `H0`–`H3`, `A1`–`A4`, `C`, WBS: [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).
- Không sửa `Exercise_Lab06/` khi đang làm task của khối này.
