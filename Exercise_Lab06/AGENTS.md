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

## Giới hạn riêng

- Code mỗi exercise ở đúng folder: `web/src/ex0-feed-core/`, `web/src/ex1-media-upload/`, `api/src/`, `mcp/src/`. Phần dùng chung của web ở `web/src/lib/`, `web/src/types/`.
- Storage là MinIO local qua S3 SDK (`forcePathStyle: true`). Không dùng Cloudinary ở khối này.
- Task ID `E0`–`E3`, WBS: [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).
- Không sửa `Homework_Lab06/` khi đang làm task `E*`.
