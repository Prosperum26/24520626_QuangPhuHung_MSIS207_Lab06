# Exercise 3.2 — 6 kỹ năng 2026 và bằng chứng trong repo

Danh sách kỹ năng theo slide 16. Trạng thái tính tại **11/12/2026**: "có" = có code và lệnh kiểm được; "một phần" = mới đáp ứng một số ý; "chưa" = chưa có gì. Lệnh chạy trong `Exercise_Lab06/` (cần MongoDB của `compose.yaml` cho test API).

| # | Kỹ năng | Trạng thái | Bằng chứng (file · commit) | Tự kiểm | Còn thiếu → task bù |
|---|---|---|---|---|---|
| 1 | TypeScript strict + Zod | **Có** | [post.ts](../web/src/types/post.ts) · `eba2539`; [env.ts](../api/src/env.ts), [api](../api/src/app.ts) · `83e5e64`; [tsconfig](../tsconfig.base.json) | `npm run typecheck && npm run test` | – |
| 2 | React 19, Next.js 16, Vite, ranh giới server/client component | **Một phần** | React 19 `createRoot` + Vite: [main.tsx](../web/src/main.tsx), [usePusherDelta.ts](../web/src/ex0-feed-core/usePusherDelta.ts) · `fb6147e` | `npm run build && npm run e2e` | Next.js và server component: **chưa**, Lab 06 không có task nào làm |
| 3 | PostgreSQL + auth cứng (OAuth 2.1, session, XSS/CSRF) | **Chưa** (auth: một phần) | API kiểm Firebase ID token qua Bearer header: [verifyFirebaseToken.ts](../api/src/middleware/verifyFirebaseToken.ts) · `83e5e64` | `npm run test -w api` (thiếu/sai token → 401) | PostgreSQL, RBAC → `A2-01`…`A2-04`. OAuth 2.1 (Auth.js): chưa có task |
| 4 | CI/CD + observability | **Một phần** | [ci.yml](../../.github/workflows/ci.yml) · `2c4610a`; [gate chặn lỗi, chạy local](../evidence/ex3-gate-local.txt); Playwright [e2e/](../e2e/) | `npm run e2e`; `bash ../scripts/check-banned.sh` (Git Bash) | Workflow **chưa chạy trên GitHub** → `E3-09`, `E3-10`. Sentry + Core Web Vitals → `H3-04` |
| 5 | AI verification discipline | **Một phần** | Test + gate; agent phải được duyệt mới ghi file: [qaAgent.ts](../mcp/src/agent/qaAgent.ts) · `88a5922`; [AGENTS.md](../../AGENTS.md) | `npm run test -w mcp` | [AI_FAILURE_AUDIT.md](../../AI_FAILURE_AUDIT.md) chưa có mục nào → `E3-13` |
| 6 | MCP tooling + WCAG 2.2 AA | **Có** (phạm vi hẹp) | 2 tool MCP v2 · `bac6163`; [aria snapshot](../e2e/ex2.spec.ts) · `b07bd66`; nút ≥ 44px [ex0.spec.ts](../e2e/ex0.spec.ts) · `62b4797` | `npm run smoke -w mcp && npm run e2e` | Tool chỉ kiểm tên nút và phần tử bấm được, **không** phải audit WCAG đầy đủ. Lighthouse ≥ 95 → `H3-06` |

## Phần AI thay thế được và phần không

Slide 16: CRUD không type, clone CSS, `useEffect` boilerplate là phần dễ bị thay. Trong repo này, phần phải tự kiểm là: ranh giới tin cậy (kiểm token, magic bytes, ownership của `publicId`), teardown realtime, và việc test có thật sự đỏ khi code sai hay không.
