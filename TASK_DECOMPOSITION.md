# TASK_DECOMPOSITION — Lab 06 (WBS tổng)

> Bức tranh tổng: bài nào, nằm ở đâu, trạng thái. Chi tiết từng task nằm trong WBS của khối.
> Luật: mỗi prompt AI tham chiếu đúng một task ID. Tick `[x]` chỉ khi đã chạy lệnh kiểm chứng và thấy output thật.

## 1. Bản đồ bài

| Bài | Nội dung | Thư mục | WBS | Trạng thái |
|---|---|---|---|---|
| Exercise 0–3 | Ex 0.1–3.2 (Sprint 1–3) | `Exercise_Lab06/` | [WBS Exercise](Exercise_Lab06/TASK_DECOMPOSITION.md) | Đã scaffold |
| H0 | Nền homework dùng chung (env, auth, db, Pusher, layout) | `Homework_Lab06/` | [WBS Homework, nhóm H0](Homework_Lab06/TASK_DECOMPOSITION.md) | Đã scaffold |
| Homework 1 | Media Social Platform (slide 19, 30) | `apps/web/src/features/feed/`, `apps/api/` | [nhóm H1](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |
| Homework 2 | MCP server + QA agent (slide 20, 31) | `packages/mcp-audit-server/` | [nhóm H2](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |
| Homework 3 | Man Dan FC tracker, CI, Sentry, deploy (slide 21, 32) | `apps/web/src/features/streak/`, `.github/workflows/ci.yml` | [nhóm H3](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |
| Bonus A1 | Optimistic UI, idempotency, offline queue (slide 36) | `features/feed/`, `apps/api/` | [nhóm A1](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |
| Bonus A2 | PostgreSQL RBAC + audit log (slide 37) | `apps/api/prisma/`, `apps/api/src/rbac/` | [nhóm A2](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |
| Bonus A3 | Streamable HTTP MCP PR reviewer (slide 38) | `packages/mcp-audit-server/`, `.github/workflows/pr-review.yml` | [nhóm A3](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |
| Bonus A4 | Magic bytes, security headers, INP (slide 39) | `apps/api/src/middleware/`, `features/agent-console/` | [nhóm A4](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |
| Capstone | S3T Pulse bản gọn (slide 40–45) | `apps/web/src/features/pulse/` | [nhóm C](Homework_Lab06/TASK_DECOMPOSITION.md) | Chưa làm |

## 2. Thứ tự làm đề xuất

Exercise 0 → 1 → 2 → 3 → H0 → H1 → H2 → H3 → A1 → A4 → A2 → A3 → C.
Lý do: HW nối tiếp Exercise; A1 và A4 sửa feed/upload vừa làm ở H1; A2, A3 độc lập hơn; capstone cuối cùng vì gộp mọi thứ.

## 3. Quy ước

- **Task ID:** `E0`–`E3`, `H0`–`H3`, `A1`–`A4`, `C`; số thứ tự hai chữ số (`E1-04`, `A2-03`, `C-02`).
- **Commit:** atomic, Conventional Commits, scope theo bài: `feat(ex0): …`, `feat(hw1-api): …`, `feat(a3): …`, `feat(capstone): …`.
- **Bằng chứng:** `Exercise_Lab06/evidence/` (tên file bắt đầu `ex0-`…`ex3-`), `Homework_Lab06/evidence/<hw1|hw2|hw3|a1|a2|a3|a4|capstone>/`.
- **Prompt log:** `docs/prompt_logs/` (nguyên văn prompt để viết audit).

## 4. Cổng kiểm tra chung

- Trong mỗi khối: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` (và `npm run e2e` khi có UI).
- `git ls-files | grep -E "\.env$|service-account"` ra 0 dòng.
- Grep pattern cấm trong [AGENTS.md §3](AGENTS.md) ra 0 dòng.
