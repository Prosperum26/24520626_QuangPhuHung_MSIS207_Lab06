# MSIS207 Lab 06

Media Social Architecture, AI Agents for Web Dev và 2026 Career Readiness. Sinh viên: Quảng Phú Hưng (24520626).

## Bài nào ở đâu

| Bài | Nội dung | Thư mục | Hướng dẫn |
|---|---|---|---|
| Exercise 0 | `createRoot`, TS strict, auth hygiene, `FormData`, delta feed (Sprint 1) | [Exercise_Lab06/](Exercise_Lab06/), `web/src/ex0-feed-core/` | [README Exercise](Exercise_Lab06/README.md) |
| Exercise 1 | Presigned storage, Express 5 signing API, Multer (Sprint 2) | [Exercise_Lab06/](Exercise_Lab06/), `web/src/ex1-media-upload/`, `api/` | [README Exercise](Exercise_Lab06/README.md) |
| Exercise 2 | Custom MCP server v2, ToolLoopAgent, Playwright MCP (Sprint 3) | [Exercise_Lab06/](Exercise_Lab06/), `mcp/` | [README Exercise](Exercise_Lab06/README.md) |
| Exercise 3 | `AGENTS.md`, CI gates, kỹ năng 2026 (Sprint 3) | [AGENTS.md](AGENTS.md), [.github/workflows/](.github/workflows/), `Exercise_Lab06/ex3-career/` | [README Exercise](Exercise_Lab06/README.md) |
| Homework 1 | Media Social Platform | [Homework_Lab06/](Homework_Lab06/), `apps/web/src/features/feed/`, `apps/api/` | [README Homework](Homework_Lab06/README.md) |
| Homework 2 | Custom Web-Dev MCP Server & QA Agent | [Homework_Lab06/packages/mcp-audit-server/](Homework_Lab06/packages/mcp-audit-server/) | [README Homework](Homework_Lab06/README.md) |
| Homework 3 | Man Dan FC Streak Tracker, CI/CD, Sentry | `apps/web/src/features/streak/`, [.github/workflows/ci.yml](.github/workflows/) | [README Homework](Homework_Lab06/README.md) |
| Bonus A1–A4 | Optimistic + idempotency, PostgreSQL, MCP PR reviewer, hardening | Trong [Homework_Lab06/](Homework_Lab06/) | [README Homework, mục Bonus](Homework_Lab06/README.md) |
| Capstone | S3T Pulse (bản gọn): Homework + Track A + trang hub | `apps/web/src/features/pulse/` | [README Homework, mục Capstone](Homework_Lab06/README.md) |

Vì sao bonus và capstone nằm trong `Homework_Lab06/`: bonus nào cũng mở rộng code homework (A1 sửa feed, A2 thêm database cho api, A3 dùng lại MCP server, A4 làm cứng api/web), còn capstone theo đề là "gộp các lab", nên được xây thêm trên homework thay vì chép lại. Lý do chi tiết: [docs/superpowers/specs/2026-12-11-lab06-structure-design.md](docs/superpowers/specs/2026-12-11-lab06-structure-design.md).

## File nộp theo đề (slide 6, 34)

| File | Vai trò |
|---|---|
| [AGENTS.md](AGENTS.md) | Luật cho AI agent (chuẩn AAIF), có bản riêng trong mỗi khối |
| [project-rules.md](project-rules.md) | Luật kỹ thuật chi tiết |
| [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md) | Lỗi AI đã gặp và cách sửa (15% điểm) |
| [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) | WBS tổng, trạng thái từng bài |
| [.env.example](.env.example) | Chỉ tới file mẫu của từng khối |
| [docs/Context.md](docs/Context.md) | Ghi chú đầy đủ nội dung 46 slide |

## Chạy nhanh

Cần Node 22 trở lên và Docker. MongoDB (replica set, cho Change Streams) và MinIO (object storage local cho Presigned PUT) chạy bằng [compose.yaml](compose.yaml):

```bash
docker compose up -d                   # mongo + minio
docker compose --profile bonus up -d   # thêm postgres cho bonus A2
```

Sau đó vào từng khối: `cp .env.example .env`, `npm install`, `npm run dev`. Chi tiết trong README của khối.
