import { v2 as cloudinary } from 'cloudinary';

export const MAX_BYTES = 5 * 1024 * 1024;
export const FORMATS = ['jpg', 'png', 'webp'];
export const FOLDER = 'lab06-exercise';

export interface SignedUpload {
  uploadUrl: string;
  fields: Record<string, string>;
}

export interface StoredImage {
  url: string;
  bytes: number;
  format: string;
}

export interface MediaStore {
  signUpload(publicId: string): SignedUpload;
  getImage(publicId: string): Promise<StoredImage | null>;
  remove(publicId: string): Promise<void>;
  uploadBuffer(publicId: string, buffer: Buffer): Promise<string>;
}

export function cloudinaryStore(config: { cloudName: string; apiKey: string; apiSecret: string }): MediaStore {
  cloudinary.config({ cloud_name: config.cloudName, api_key: config.apiKey, api_secret: config.apiSecret, secure: true });

  return {
    signUpload(publicId) {
      // Ký cả public_id và overwrite=false: client không đổi được chỗ ghi hay ghi đè ảnh đã kiểm.
      const params = {
        allowed_formats: FORMATS.join(','),
        overwrite: 'false',
        public_id: publicId,
        timestamp: String(Math.round(Date.now() / 1000)),
      };
      const signature = cloudinary.utils.api_sign_request(params, config.apiSecret);
      return {
        uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
        fields: { ...params, api_key: config.apiKey, signature },
      };
    },
    async getImage(publicId) {
      try {
        const asset = await cloudinary.api.resource(publicId);
        return { url: String(asset.secure_url), bytes: Number(asset.bytes), format: String(asset.format) };
      } catch (err) {
        if ((err as { error?: { http_code?: number } }).error?.http_code === 404) return null;
        throw err;
      }
    },
    async remove(publicId) {
      await cloudinary.uploader.destroy(publicId);
    },
    uploadBuffer(publicId, buffer) {
      return new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ public_id: publicId, overwrite: false }, (err, result) => {
            if (result) resolve(result.secure_url);
            else reject(new Error(err?.message ?? 'Upload thất bại'));
          })
          .end(buffer);
      });
    },
  };
}
