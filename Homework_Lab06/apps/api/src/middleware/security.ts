import helmet from 'helmet';

// A4 (slide 39): API chỉ trả JSON nên CSP chặn hết (default-src 'none'), không cho nhúng iframe.
// HSTS 1 năm + preload; helmet cũng đặt X-Content-Type-Options: nosniff, Referrer-Policy, bỏ X-Powered-By.
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"], baseUri: ["'none'"], formAction: ["'none'"] },
  },
  strictTransportSecurity: { maxAge: 31_536_000, includeSubDomains: true, preload: true },
  // Ảnh/clip do web tải trực tiếp từ Cloudinary và Firebase Hosting, API không phục vụ tài nguyên cho origin khác.
  crossOriginResourcePolicy: { policy: 'same-site' },
});
