# AI Failure Audit — Lab 06

> Chiếm 15% điểm (slide 18, 29, 33). **Nội dung do bạn viết từ lỗi thật bạn đã gặp.** AI chỉ chỉnh câu chữ và định dạng, không bịa prompt, bằng chứng hay commit hash.
> Trạng thái: 12 mục (bản nháp do AI dựng từ git log và phiên làm việc, 24/12/2026). Mỗi hash đã kiểm bằng `git log`. Trước khi nộp, đối chiếu mục (1) với `docs/prompt_logs/` và đọc lại bằng lời của mình.

## 1. Cách điền mỗi mục (slide 18 và 29)

| Phần | Nội dung |
|---|---|
| Ngày | Ngày gặp lỗi |
| (1) Prompt | Câu lệnh đã đưa cho AI (nguyên văn từ `docs/prompt_logs/`) |
| (2) Output sai | Đoạn mã hoặc khẳng định AI đưa ra |
| (3) Root cause | Vì sao sai: API cũ, package không tồn tại, thiếu guard, test xanh giả... |
| (4) Fix đã verify | Code đã sửa, test chứng minh, **commit hash** |

## 2. Ứng viên (chọn, tái hiện, rồi tự viết)

| # | Nguồn | Lỗi | Cách tái hiện |
|---|---|---|---|
| 1 | Slide 31 (đã kiểm) | Code mẫu `page.accessibility.snapshot()`: Playwright 1.66 không còn API này | `npx tsc --noEmit` báo `Property 'accessibility' does not exist on type 'Page'`; sửa bằng `ariaSnapshot()` |
| 2 | Slide 29 #2 | AI sinh MCP v1 `server.tool()` + `SSEServerTransport` từ `@modelcontextprotocol/sdk` | Hỏi AI "viết MCP server TypeScript" không kèm context, so import với v2 |
| 3 | Slide 29 #3 | `ToolLoopAgent` với `maxSteps`, không `toolApproval` | Typecheck với `ai` v7 |
| 4 | Slide 29 #1 | Gợi ý `multer-gridfs-storage` / `gridfs-stream` cho upload | `npm view gridfs-stream time.modified` |
| 5 | Slide 24 | Code mẫu không kiểm `res.ok`, dùng `alert()` | Test: `/sign` trả 401 → code vẫn `res.json()` và PUT tới `undefined` |
| 6 | Slide 30 | `key={post._id}` đặt trong component thay vì ở `.map()` | React cảnh báo thiếu key khi map không có key |
| 7 | Slide 29 #5 | Test mock `fetch` chỉ `{ json }`, thiếu `ok`/`status` nên nhánh lỗi không bao giờ chạy | Mutation check: bỏ kiểm `res.ok` mà test vẫn xanh |
| 8 | Slide 27 | Model `claude-3-5-sonnet-20241022` qua chuỗi gateway: cần `AI_GATEWAY_API_KEY`, model đã cũ | Chạy agent không có key gateway |
| 9 | Context §4 #11 | AI cài `mongoose` không ghim, nhận bản 9 dù đề yêu cầu 8 | `npm i mongoose` → kiểm `package.json` |
| 10 | Slide 13, 26 | MCP server stdio dùng `console.log` làm hỏng frame JSON-RPC | Gọi tool qua MCP Inspector / client test, thấy parse error |

## 3. Các mục audit

Nguồn lỗi: **[Slide]** = code mẫu trong slide (slide do AI sinh, thầy xác nhận chưa kiểm hết), **[AI]** = code hoặc quyết định do AI viết trong lúc làm bài. Với mục [Slide], phần (1) ghi nguồn thay cho prompt vì không có prompt nào.

### 1. [Slide] `page.accessibility.snapshot()` không còn trong Playwright 1.66
- **Ngày:** 11/12/2026 (Exercise), dùng lại 24/12 (Homework HW2).
- **(1) Prompt:** không có; code mẫu slide 31 cho tool `audit_wcag_route`.
- **(2) Output sai:** gọi `page.accessibility.snapshot()` để lấy cây a11y.
- **(3) Root cause:** API đã bị gỡ khỏi type của Playwright 1.66; mẫu viết theo bản cũ, chưa chạy `tsc`.
- **(4) Fix đã verify:** dùng `page.locator('body').ariaSnapshot()` (YAML) và parse bằng regex. Commit `b07bd66` (Exercise, snapshot thật ở `Exercise_Lab06/evidence/ex2-playwright-mcp-snapshot.txt`), `6d032ea` (tool của Homework). Gate banned-pattern chặn tên API cũ trong code.

### 2. [Slide] Agent: model cũ qua AI Gateway và hai giới hạn bước mâu thuẫn
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "làm H2 luôn đi" (kèm code mẫu slide 27).
- **(2) Output sai:** model `'anthropic/claude-3-5-sonnet-20241022'` (chuỗi AI Gateway, cần `AI_GATEWAY_API_KEY`, model đã cũ) và `isStepCount(20)` ở bài tập nhưng rubric ghi 15.
- **(3) Root cause:** mẫu chép từ nhiều nguồn khác thời điểm; không có key thì agent không chạy và CI không có cách test.
- **(4) Fix đã verify:** model lấy từ env `QA_AGENT_MODEL`, test và demo dùng `MockLanguageModelV4` (`ai/test`), `isStepCount(15)`, `toolApproval: { propose_a11y_patch: 'user-approval' }`. Commit `9c255f5`; transcript ở `evidence/hw2/agent-mock.txt`.

### 3. [Slide] Domain giả trong `tracePropagationTargets`
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "ok làm H3 đi, chạy model kịch bản luôn đi, mình kiếm không ra key rồi"
- **(2) Output sai:** slide 32 dùng `api.s3t-lab6.uit.edu.vn`, tên không tồn tại.
- **(3) Root cause:** AI bịa domain minh họa; copy nguyên thì Sentry không gắn header trace vào API thật.
- **(4) Fix đã verify:** dùng `localhost` và URL API thật từ `VITE_API_URL`. Commit `dc293ac`; event thật hiện trên Sentry (`evidence/hw3/sentry-*.png`).

### 4. [AI] CORS cứng `Content-Type, Authorization`: bật Sentry là mọi lời gọi API vỡ
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "ok giải thích mình còn cái gì mình cần làm vậy, sau đó làm tiếp hoàn thiện phần còn lại đi"
- **(2) Output sai:** middleware CORS (chép từ Exercise ở `e349bac`) chỉ cho `Content-Type, Authorization`.
- **(3) Root cause:** test CORS chỉ kiểm header `Authorization`. Khi có DSN, Sentry thêm `sentry-trace` và `baggage` vào request tới API, preflight bị chặn ("Request header field sentry-trace is not allowed"). Test xanh giả vì không bật Sentry.
- **(4) Fix đã verify:** thêm hai header vào `Access-Control-Allow-Headers` và test preflight mới. Commit `3530b9f`; lỗi lộ ra khi đo INP bằng Playwright trên bản build.

### 5. [AI] Mỗi hook mở một socket Pusher và `disconnect()` khi unmount
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "ok giải thích mình còn cái gì mình cần làm vậy, sau đó làm tiếp hoàn thiện phần còn lại đi"
- **(2) Output sai:** `usePusherEvent` và `useStreak` mỗi nơi `new Pusher(...)` rồi `pusher.disconnect()` ở cleanup.
- **(3) Root cause:** test cleanup bằng mock (đủ 3 bước unbind, unsubscribe, disconnect) nên xanh. Trên trình duyệt thật, chuyển Hub sang Streak đóng socket trước khi nó kịp kết nối: console báo "WebSocket is closed before the connection is established", e2e fail đều.
- **(4) Fix đã verify:** một kết nối dùng chung, đếm số người nghe mỗi channel, cleanup chỉ `unbind` handler của mình. Commit `c3145bb`; e2e 10/10, test unmount đổi thành "không disconnect".

### 6. [AI] Gửi trùng khi flush hàng đợi offline
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "mình nhớ homework có cả bonus lấy điểm cộng bạn làm luôn nhe"
- **(2) Output sai:** `flush()` đọc IndexedDB rồi gửi từng bài; sự kiện `online` và nút thử lại có thể chạy hai lần song song.
- **(3) Root cause:** thiếu guard chạy một lần nên hai lần flush cùng gửi một item (race condition).
- **(4) Fix đã verify:** ref `flushing` chặn chạy chồng; server vẫn idempotent nhờ `clientRequestId` unique (5 request song song chỉ tạo 1 bài). Test bắt lỗi ngay khi viết, sửa trước khi commit; code và test ở `5eda84b`. Bằng chứng `evidence/a1/tests.txt`.

### 7. [AI] Kỳ vọng sai trong test `delta` bảng xếp hạng
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "ok làm H3 đi, chạy model kịch bản luôn đi, mình kiếm không ra key rồi"
- **(2) Output sai:** test giả định thua trận thì luôn tụt hạng (`delta = -1`).
- **(3) Root cause:** AI tự nghĩ ra quy tắc mà không tính hiệu số; thua nhưng hiệu số vẫn hơn đội dưới thì giữ hạng.
- **(4) Fix đã verify:** sửa kỳ vọng và tách ba trường hợp +1, 0, -1. Lỗi bị bắt trước khi commit nên hash là bản đã đúng: `3fa314b` (`compute.test.ts`, test "delta: thắng lên hạng (+1), thua vẫn hơn hiệu số thì giữ hạng (0)...").

### 8. [AI] Comment chứa tên API cấm làm CI đỏ, và lệnh push không chặn theo kết quả gate
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "làm H2 luôn đi"
- **(2) Output sai:** comment trong `auditWcagRoute.ts` nhắc tên API Playwright đã gỡ; script `check-banned.sh` bắt chuỗi đó. AI vẫn `git push` vì lệnh không dừng khi gate báo FAIL.
- **(3) Root cause:** ghép `check && push` sai cách (đọc output thay vì exit code); comment mô tả được mà không cần gõ nguyên tên.
- **(4) Fix đã verify:** viết lại comment, commit `0cb6e7d`, CI xanh. Từ đó mọi commit chạy `bash scripts/check-banned.sh` và quét secret trong diff trước khi commit, dừng nếu có khớp.

### 9. [AI] Parser aria snapshot bỏ qua dòng bị YAML bọc nháy đơn
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "evidence nè tự lưu ik, U11 thì ok, mongodb thì lấy chuỗi cũ của lab05 bên.env bển đi, sau đó hoàn thiện tất cả còn lại cuối cùng hãy chỉ mình những gì còn lại cần mình làm"
- **(2) Output sai:** regex `NODE` chỉ khớp `- heading "Tên" [level=2]`.
- **(3) Root cause:** tên có dấu `:` thì YAML bọc cả dòng trong nháy đơn (`- 'heading "Hub: Civic" [level=2]'`), dòng bị bỏ qua nên h3 bị coi là nhảy từ h1, báo `heading-skip` giả. Unit test chỉ dùng snapshot không có dấu `:`.
- **(4) Fix đã verify:** bỏ nháy ngoài trước khi so khớp, thêm test (kể cả tên có `'`). Commit `e85e148`; bot review PR #1 chạy ✅ đúng, lỗi lộ ra khi chạy bot trên trang thật (`evidence/a3/pr-review.md`).

### 10. [AI] Prisma 8 không giống Prisma 7, và lệnh `migrate reset` bị chặn
- **Ngày:** 24/12/2026.
- **(1) Prompt:** "evidence nè tự lưu ik, U11 thì ok, mongodb thì lấy chuỗi cũ của lab05 bên.env bển đi, sau đó hoàn thiện tất cả còn lại cuối cùng hãy chỉ mình những gì còn lại cần mình làm"
- **(2) Output sai:** dùng `prisma init --datasource-provider postgresql` và `prisma migrate reset --force` trong test.
- **(3) Root cause:** `npm view` cho thấy CLI là 8.0.1 nhưng client vẫn 7.x. Prisma 8 đổi sang mô hình contract (`prisma orm init`, `@prisma/orm-*`), lệnh cũ báo `CLI.V7_FLAG`. Prisma còn từ chối `migrate reset` khi AI chạy mà người dùng chưa đồng ý, và log vốn không được xóa.
- **(4) Fix đã verify:** dùng Prisma 7.10 (generator `prisma-client` + `@prisma/adapter-pg`), test dùng `migrate deploy` với id riêng mỗi lần chạy. Commit `06378d3`; `evidence/a2/tests.txt` (9/9 test với PostgreSQL thật, trigger chặn UPDATE/DELETE).

### 11. [AI] Hạ tầng chọn theo thói quen: MinIO, Node 22, mongodb-memory-server
- **Ngày:** 11/12/2026 (Exercise Lab 06).
- **(1) Prompt:** "Làm tất cả ấy từ exercise, homework, bonus homework và cả project capstone, cái S3T thì bạn có thể làm đơn giản thôi đừng quá phức tạp, giờ chuẩn bị nền đi"; "ok giờ lên task decompostition chi tiết hơn cho ex3 đi, mình thấy nó đang hơi đơn giản"; "ok làm exercise 1 và 2 đi, LGTM"
- **(2) Output sai:** `compose.yaml` dùng `minio/minio:latest` (image không kéo được), tài liệu CI ghi Node 22, test API dùng `mongodb-memory-server` tự tải binary `mongod` hàng trăm MB dù Docker đã có `mongo:8.0`.
- **(3) Root cause:** chọn theo tên quen thuộc, không chạy `docker compose pull`, không đọc `engines` của dependency (`firebase` yêu cầu `>=24.12.0`, máy local chạy Node 26 nên không lộ), không xét hạ tầng sẵn có.
- **(4) Fix đã verify:** dùng Cloudinary (`36a5039`), CI và tài liệu dùng Node 24 (`25ad0bb`), gỡ `mongodb-memory-server`, test chạy trên MongoDB của compose (`5f2d1b3`, `a789cb8`). Kiểm: CI xanh trên Node 24, 9 test API chạy trên `mongo:8.0`.

### 12. [Slide] Mongoose `latest` là 9.x trong khi đề yêu cầu 8
- **Ngày:** 11/12/2026.
- **(1) Prompt:** không có; nguồn là đề (Mongoose 8) và lệnh cài không ghim.
- **(2) Output sai:** `npm i mongoose` không ghim sẽ lấy 9.x (Context §4 #11).
- **(3) Root cause:** AI mặc định bản `latest`, không đối chiếu phiên bản trong đề.
- **(4) Fix đã verify:** ghim `mongoose@^8` ngay lúc scaffold. Commit `20261d7` (`Exercise_Lab06/api/package.json`: `"mongoose": "^8.24.13"`).
