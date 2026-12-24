// Cầu nối giữa client.requestUserInteraction (trong shim) và hộp thoại React.
// ConsentDialog đăng ký handler khi mount. Không có UI xác nhận thì mặc định TỪ CHỐI.
export interface ConsentRequest {
  tool: string;
  args: unknown;
  reason: string;
}

type Handler = (request: ConsentRequest) => Promise<true>;
let handler: Handler | null = null;

export function setConsentHandler(next: Handler | null) {
  handler = next;
}

export function requestConsent(request: ConsentRequest): Promise<true> {
  if (!handler) return Promise.reject(new Error('Không có giao diện xác nhận'));
  return handler(request);
}
