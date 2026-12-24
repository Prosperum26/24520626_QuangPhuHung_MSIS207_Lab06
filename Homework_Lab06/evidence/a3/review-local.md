<!-- mcp-pr-review -->
## 🤖 MCP PR review (A3)

Không phát hiện vấn đề a11y hay secret trên các route chính. PR có thể review tiếp phần logic.

| Tool | Đối tượng | Kết quả | Chi tiết |
|---|---|---|---|
| `audit_wcag_route` | `/` | ✅ | – |
| `audit_wcag_route` | `/feed` | ✅ | – |
| `audit_wcag_route` | `/streak` | ✅ | – |
| `audit_wcag_route` | `/pulse/reels` | ✅ | – |
| `audit_wcag_route` | `/agent-console` | ✅ | – |
| `scan_env_secrets` | `apps/` (96 file) | ✅ | – |
| `scan_env_secrets` | `packages/` (23 file) | ✅ | – |

<sub>MCP server `mcp-audit-server` qua Streamable HTTP (127.0.0.1), tóm tắt bằng template (không dùng LLM).</sub>
