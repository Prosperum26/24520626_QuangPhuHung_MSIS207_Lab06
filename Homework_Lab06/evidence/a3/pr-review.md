# A3-03: bot review PR qua MCP (24/12)

PR thử: https://github.com/Prosperum26/24520626_QuangPhuHung_MSIS207_Lab06/pull/1 (đã đóng, không merge).
Workflow: `.github/workflows/pr-review.yml`, quyền `contents: read` + `pull-requests: write`, không dùng secret; PR từ fork chỉ ghi Job summary.

1. Commit đầu cố ý thêm nút chỉ có icon, không có tên truy cập được ở `/`. Bot comment ❌ và job `review` fail:

> <!-- mcp-pr-review -->
> ## 🤖 MCP PR review (A3)
> 
> Phát hiện **1** vấn đề. Xem bảng, sửa rồi push lại; bot sẽ chạy lại trên commit mới.
> 
> | Tool | Đối tượng | Kết quả | Chi tiết |
> |---|---|---|---|
> | `audit_wcag_route` | `/` | ❌ | button-no-name: button không có tên truy cập được |
> | `audit_wcag_route` | `/feed` | ✅ | – |
> | `audit_wcag_route` | `/streak` | ✅ | – |
> | `audit_wcag_route` | `/pulse/reels` | ✅ | – |
> | `audit_wcag_route` | `/agent-console` | ✅ | – |
> | `scan_env_secrets` | `apps/` (96 file) | ✅ | – |
> | `scan_env_secrets` | `packages/` (23 file) | ✅ | – |
> 
> <sub>MCP server `mcp-audit-server` qua Streamable HTTP (127.0.0.1), tóm tắt bằng template (không dùng LLM).</sub>
> 

2. Commit sau thêm `aria-label`. Bot chạy lại và **sửa chính comment cũ** (`gh pr comment --edit-last`, PR chỉ có 1 comment của bot), job pass. Ảnh: `pr1-bot-comment.png`.

3. Branch protection cho `main` (U-09, bật bằng `gh api`):

```json
{"allow_deletions":false,"allow_force_pushes":false,"enforce_admins":false,"required_status_checks":["Exercise_Lab06","Homework_Lab06","review"],"strict":false}
```

PR vào `main` phải pass 3 check: `Exercise_Lab06`, `Homework_Lab06` (CI) và `review` (bot MCP). `enforce_admins: false` để chủ repo vẫn push thẳng bài tập.

Ghi chú so với slide: slide dùng Gemini để viết nhận xét; không có key nên phần tóm tắt dùng template cố định, phần kiểm tra thật do tool MCP chạy qua Streamable HTTP. Lần chạy local trước PR: `review-local.md`. Khi viết bot, chính bot bắt được một lỗi của tool HW2: dòng aria snapshot bị YAML bọc nháy đơn (tên có dấu `:`) bị bỏ qua, gây báo `heading-skip` giả ở `/`; đã sửa và thêm test.
