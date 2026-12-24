import { EnvSchema } from './env.js';

const base = { MONGODB_URI: 'mongodb://localhost:27017/x' };
const url = 'cloudinary://123456:s3cr3t_-x@demo-cloud';

describe('EnvSchema: Cloudinary', () => {
  it('tách CLOUDINARY_URL thành 3 giá trị', () => {
    expect(EnvSchema.parse({ ...base, CLOUDINARY_URL: url, CLOUDINARY_API_KEY: '' })).toMatchObject({
      CLOUDINARY_CLOUD_NAME: 'demo-cloud',
      CLOUDINARY_API_KEY: '123456',
      CLOUDINARY_API_SECRET: 's3cr3t_-x',
    });
  });

  it('biến tách rời được ưu tiên hơn URL', () => {
    expect(EnvSchema.parse({ ...base, CLOUDINARY_URL: url, CLOUDINARY_CLOUD_NAME: 'khac' }).CLOUDINARY_CLOUD_NAME).toBe('khac');
  });

  it('URL sai thì báo lỗi mà không in giá trị', () => {
    const result = EnvSchema.safeParse({ ...base, CLOUDINARY_URL: 'CLOUDINARY_URL=cloudinary://123456:s3cr3t@demo' });
    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('cloudinary://');
    expect(result.error?.message).not.toContain('s3cr3t');
  });
});
