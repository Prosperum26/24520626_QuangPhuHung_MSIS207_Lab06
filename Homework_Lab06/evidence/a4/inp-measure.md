# A4-02: đo độ trễ tương tác trên /agent-console (24/12)

Lệnh: `node tests/e2e/inp-measure.mjs http://localhost:5173 3` với api dev ở :3001 (Mongo Docker) và bản build production của web (`vite preview`).
Mỗi lần chạy: chọn chế độ, bấm "Chạy stream" (1500 token từ `/api/v2/agent/stream`), trong lúc stream bấm "Bấm thử" 20 lần cách nhau 100 ms.
Đo bằng `PerformanceObserver` loại `event` (ngưỡng 16 ms) và `longtask`, CPU throttle 4x qua CDP.

/agent-console, 1500 token, CPU throttle 4x, 3 lần mỗi chế độ, 20 click "Bấm thử" mỗi lần

| Chế độ | Event dài nhất (ms) | Số event > 16 ms | Long task | Tổng long task (ms) | Thời gian stream (ms) |
|---|---|---|---|---|---|
| naive (setState mỗi chunk) | 64 | 136 | 0 | 0 | 4943 |
| batched (rAF + startTransition) | 48 | 116 | 1 | 56 | 5044 |

(giá trị trung vị; "event dài nhất" là cận trên của INP trong lần chạy đó)

Số liệu thô từng lần:

```
naive #1 {"max":64,"slowEvents":136,"longTasks":0,"longTotal":0,"elapsed":5138}
naive #2 {"max":48,"slowEvents":136,"longTasks":0,"longTotal":0,"elapsed":4943}
naive #3 {"max":64,"slowEvents":131,"longTasks":0,"longTotal":0,"elapsed":4873}
batched #1 {"max":48,"slowEvents":116,"longTasks":1,"longTotal":57,"elapsed":5209}
batched #2 {"max":48,"slowEvents":116,"longTasks":0,"longTotal":0,"elapsed":5044}
batched #3 {"max":56,"slowEvents":121,"longTasks":1,"longTotal":56,"elapsed":5028}
```

Nhận xét (ghi đúng như đo được):
- Gom token theo frame giảm event dài nhất từ 64 ms xuống 48 ms và giảm số event chậm khoảng 15%. Cả hai đều dưới ngưỡng INP "tốt" 200 ms vì server stream chậm (2 ms mỗi 5 token) nên mỗi chunk nhỏ.
- Chênh lệch rõ hơn ở số lần render: test Vitest `AgentConsolePage.test.tsx` đo bằng `<Profiler>` khẳng định naive commit ≥ 200 lần còn batched ít hơn một nửa số đó, với cùng số token.
- Batched có 1 long task khoảng 56 ms ở 2/3 lần: đó là frame gom nhiều token cuối cùng; startTransition cho phép React ngắt nó khi có click nên không làm event dài thêm.

Lỗi thật phát hiện khi đo: có `VITE_SENTRY_DSN` thì Sentry gắn header `sentry-trace`/`baggage` vào request tới API, preflight CORS bị chặn và mọi lời gọi API đều lỗi. Đã sửa `Access-Control-Allow-Headers` trong `apps/api/src/app.ts` và thêm test vào `cors.test.ts`.
