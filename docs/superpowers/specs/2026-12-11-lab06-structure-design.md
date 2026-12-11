# Lab 06 — Cấu trúc repo và định hướng (design)

## Mục tiêu

Repo nộp Lab 6 gồm **tất cả**: Exercise 0–3 (Sprint 1–3), Homework 1–3, bonus A1–A4 (slide 36–39) và capstone S3T Pulse (slide 40–45) làm ở mức đơn giản. Bộ tài liệu nền phải đủ rõ để các lượt AI sau làm đồng nhất: cùng cấu trúc, cùng quy ước đặt tên, cùng cổng kiểm tra.

Ưu tiên của người dùng (kế thừa Lab05): bám yêu cầu kỹ thuật trong [docs/Context.md](../../Context.md), không over-engineer; không chuẩn bị riêng cho live defense, nhưng các item kỹ thuật trong challenge bank (slide 28) vẫn làm như feature bình thường.

## Approaches

| | Cách | Được | Mất |
|---|---|---|---|
| **A (chọn)** | 3 khối: `Exercise_Lab06/` (học từng bài) + `Homework_Lab06/` (monorepo theo slide 34, chứa HW1–3 + bonus A1–A4) + capstone = Homework mở rộng thêm Track A và trang hub | Bám repo tree slide 34/43; bonus và capstone mở rộng code có sẵn, không lặp; deploy một lần | Các phần phụ thuộc nhau; README phải ánh xạ rõ |
| B | Capstone ở folder riêng `Capstone_S3TPulse/` | Chấm capstone tách bạch | Chép lại gần hết homework, 2 bản và 2 CI |
| C | Một monorepo cho cả Exercise | Gọn nhất, 1 CI | Code luyện tập lẫn vào sản phẩm, khó chỉ bài nào ở đâu |

Người dùng chọn A (11/12/2026).

## Cấu trúc

```text
24520626_QuangPhuHung_MSIS207_Lab06/
├── AGENTS.md                  # luật cho agent (root, slide 6/15/27)
├── project-rules.md           # luật kỹ thuật chi tiết
├── AI_FAILURE_AUDIT.md        # 15% điểm
├── TASK_DECOMPOSITION.md      # WBS tổng
├── README.md                  # bài nào ở đâu
├── compose.yaml               # mongo replica set (+ postgres profile bonus)
├── .github/workflows/         # ci.yml (H3), pr-review.yml (A3)
├── docs/                      # Context.md, specs, prompt_logs
├── Exercise_Lab06/            # npm workspaces: web, api, mcp
│   ├── AGENTS.md              # luật riêng khối (ví dụ AGENTS.md phân cấp, Ex 3.1)
│   ├── web/src/ex0-feed-core/ | ex1-media-upload/
│   ├── api/src/               # Ex 1.2 (+ auth, posts cho Sprint 1–2)
│   ├── mcp/src/               # Ex 2.1 server, Ex 2.2 agent
│   ├── e2e/                   # Playwright (Sprint 3 snapshot audit)
│   ├── ex3-career/            # Ex 3.2 bảng kỹ năng → bằng chứng trong repo
│   └── evidence/
└── Homework_Lab06/            # npm workspaces theo slide 34
    ├── AGENTS.md
    ├── apps/web/src/features/ feed (HW1, A1) | streak (HW3) | pulse (capstone: hub + Track A) | agent-console (A4 INP)
    ├── apps/api/src/          # routes theo domain; prisma/ (A2); middleware/security (A4)
    ├── packages/mcp-audit-server/  # HW2 (stdio) + A3 (Streamable HTTP)
    ├── tests/e2e/             # Playwright
    └── evidence/hw1|hw2|hw3|a1..a4|capstone/
```

## Quyết định

- **Task ID:** `E0`–`E3` (Exercise), `H0` (nền homework dùng chung), `H1`–`H3`, `A1`–`A4` (bonus), `C` (capstone). Mỗi khối có WBS riêng; WBS tổng ở root.
- **Workspaces:** mỗi khối là một npm workspace root (một `package-lock.json`, một `npm ci`), giống `npm ci` ở root trong CI slide 32. Script thống nhất ở root của mỗi khối: `typecheck`, `lint`, `test`, `build`, `e2e`.
- **Schema dùng chung:** không tạo package `shared`. Mỗi app tự khai Zod schema ở biên của nó (api là nguồn sự thật, web parse lại response). Lý do: ít moving part; Zod ở cả hai biên đúng tinh thần slide 35.
- **CI** nằm ở root repo (GitHub chỉ đọc `.github/` ở root), mỗi khối một job với `working-directory`.
- **Capstone** = `Homework_Lab06` + feature `pulse` (trang hub `/`, Track A rút gọn: reels + petition `$inc` + 1 tool WebMCP có consent, port từ Lab05 sang TS) + Track B là tracker HW3. Không làm lại những gì homework đã có.

## Quyết định của Claude (người dùng kiểm lại)

- **Storage:** Cloudinary signed upload cho cả Exercise và Homework (người dùng chốt). Trước đó định dùng MinIO cho Exercise, nhưng image `minio/minio` không còn kéo được. Hệ quả: Ex 1 không theo đúng từng dòng code S3 Presigned PUT ở slide 24–25.
- **LLM cho ToolLoopAgent:** model lấy từ env (`QA_AGENT_MODEL`), mặc định Gemini qua `@ai-sdk/google` (có free tier, slide 14 nhắc Gemini). Test dùng mock model, CI không cần key.
- **Mongoose ghim `^8`** (npm latest đã là 9). **Node 22** trong CI thay cho 20 ở slide 32.
- **CSS Modules** thay Tailwind (như Lab 4–5).
- **Playwright a11y:** `ariaSnapshot()` thay `page.accessibility.snapshot()` (đã bị gỡ).
- **A2 Redis** (slide 37 ghi OPTIONAL): không làm.
- **Deploy** như Lab05: MongoDB Atlas M0 → Render (api) → Firebase Hosting (web); Sentry free.
- **TypeScript:** nếu `typescript@7` chưa tương thích với `typescript-eslint`, ghim bản 5.x/6.x mới nhất mà `typescript-eslint` hỗ trợ (ghi lý do vào `package.json` của khối). Quyết định lúc scaffold.

## Để lại cho lúc làm từng task

Chi tiết contract từng bài (state shape, payload, test case) viết vào WBS của khối ngay trước khi làm bài đó, như Lab05.
