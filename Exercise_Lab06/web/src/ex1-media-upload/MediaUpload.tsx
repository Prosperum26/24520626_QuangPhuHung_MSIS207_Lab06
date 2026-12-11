import { useState } from 'react';
import { EvidenceUploadForm } from '../ex0-feed-core/EvidenceUploadForm';
import { createPost, signUpload } from '../lib/api';
import { auth } from '../lib/firebase';
import type { Post } from '../types/post';
import { uploadWithProgress } from './uploadWithProgress';

// Slide 10: xin chữ ký → gửi ảnh thẳng lên kho → lưu bài.
export function MediaUpload({ onPosted }: { onPosted: (post: Post) => void }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function upload(data: FormData) {
    const file = data.get('media');
    const user = auth?.currentUser;
    if (!user) return setError('Hãy đăng nhập trước khi đăng bài.');
    if (!(file instanceof File)) return setError('Chọn một ảnh');
    setError('');
    setProgress(0);
    try {
      const token = await user.getIdToken();
      const { uploadUrl, fields } = await signUpload(token, file);
      const form = new FormData();
      for (const [key, value] of Object.entries(fields)) form.append(key, value);
      form.append('file', file);
      await uploadWithProgress(uploadUrl, form, setProgress);
      onPosted(await createPost(token, { caption: String(data.get('caption')), publicId: fields.public_id ?? '' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setProgress(null);
    }
  }

  return (
    <>
      <EvidenceUploadForm onUpload={(data) => void upload(data)} />
      {progress !== null && (
        <label>
          Đang tải lên {progress}% <progress value={progress} max={100} />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
