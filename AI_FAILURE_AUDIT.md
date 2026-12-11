# AI Failure Audit — Lab 06

> Chiếm 15% điểm (slide 18, 29, 33). **Nội dung do bạn viết từ lỗi thật bạn đã gặp.** AI chỉ chỉnh câu chữ và định dạng, không bịa prompt, bằng chứng hay commit hash.
> Trạng thái: chưa có mục nào.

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

_(chưa có)_
