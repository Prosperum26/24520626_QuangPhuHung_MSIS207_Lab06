# Bản nháp cho AI_FAILURE_AUDIT.md (E3-13)

Ba lỗi AI **thật** gặp khi làm Lab 06, dựng từ lịch sử git và phiên làm việc. Bạn đọc, tự kiểm, viết lại theo lời mình rồi mới chép vào `AI_FAILURE_AUDIT.md`. Chưa có `docs/prompt_logs/` nên prompt dưới đây lấy từ phiên chat; đối chiếu lại trước khi nộp.

## A. Chọn Docker image không kéo được (MinIO)

- **(1) Prompt:** "Làm tất cả ấy từ exercise, homework, bonus homework và cả project capstone, cái S3T thì bạn có thể làm đơn giản thôi đừng quá phức tạp, giờ chuẩn bị nền đi"
- **(2) Output sai:** `compose.yaml` dùng `minio/minio:latest` và `minio/mc:latest`, không kéo thử trước.
- **(3) Root cause:** AI coi tên image quen thuộc là còn dùng được, không chạy `docker compose pull` để kiểm.
- **(4) Fix:** bỏ MinIO, dùng Cloudinary. Commit `36a5039`. Kiểm: `docker compose up -d` chạy được.

## B. Chốt Node 22 cho CI mà không kiểm `engines`

- **(1) Prompt:** "ok giờ lên task decompostition chi tiết hơn cho ex3 đi, mình thấy nó đang hơi đơn giản"
- **(2) Output sai:** tài liệu và contract CI ghi "Node 22".
- **(3) Root cause:** suy từ lịch hỗ trợ của Node, không đọc `engines` của dependency đã cài; `firebase` yêu cầu `>=24.12.0`. Máy local chạy Node 26 nên không lộ ra.
- **(4) Fix:** CI và tài liệu dùng Node 24. Commit `25ad0bb`. Kiểm: tìm `">=24.12.0"` trong `Exercise_Lab06/package-lock.json`.

## C. Test tải binary MongoDB hàng trăm MB mà không hỏi

- **(1) Prompt:** "ok làm exercise 1 và 2 đi, LGTM"
- **(2) Output sai:** test API dùng `mongodb-memory-server`, tự tải `mongod` về máy dù Docker đã có image `mongo:8.0`.
- **(3) Root cause:** chọn thư viện test theo thói quen, không xét hạ tầng sẵn có (`compose.yaml`) và chi phí tải.
- **(4) Fix:** gỡ package, test dùng MongoDB của compose. Commit `5f2d1b3`, `a789cb8`. Kiểm: `npm run test -w api` (9 test).
