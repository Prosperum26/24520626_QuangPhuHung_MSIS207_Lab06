import { useState } from 'react';
import { createPost, signUpload } from '../../lib/api';
import { auth } from '../../lib/firebase';
import { uploadWithProgress } from '../../lib/uploadWithProgress';
import type { Post } from '../../types/post';
import { UploadForm } from './UploadForm';

interface Props {
  onPending: (temp: Post) => void;
  onPosted: (tempId: string, post: Post) => void;
  onFailed: (tempId: string) => void;
}

// Slide 10, 19: thẻ tạm hiện ngay → xin chữ ký → ảnh đi thẳng lên Cloudinary → lưu bài.
export function UploadComposer({ onPending, onPosted, onFailed }: Props) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function upload(data: FormData) {
    const file = data.get('media');
    const user = auth?.currentUser;
    if (!user) return setError('Hãy đăng nhập trước khi đăng bài.');
    if (!(file instanceof File)) return setError('Chọn một ảnh');
    const caption = String(data.get('caption'));
    const preview = URL.createObjectURL(file);
    const temp: Post = {
      _id: `pending-${crypto.randomUUID()}`,
      authorUid: user.uid,
      username: user.displayName ?? 'Bạn',
      caption,
      mediaUrl: preview,
      createdAt: new Date().toISOString(),
    };
    onPending(temp);
    setError('');
    setProgress(0);
    try {
      const token = await user.getIdToken();
      const { uploadUrl, fields } = await signUpload(token, file);
      const form = new FormData();
      for (const [key, value] of Object.entries(fields)) form.append(key, value);
      form.append('file', file);
      await uploadWithProgress(uploadUrl, form, setProgress);
      onPosted(temp._id, await createPost(token, { caption, publicId: fields.public_id ?? '' }));
    } catch (err) {
      onFailed(temp._id);
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setProgress(null);
      URL.revokeObjectURL(preview);
    }
  }

  return (
    <>
      <UploadForm onUpload={(data) => void upload(data)} />
      {progress !== null && (
        <label>
          Đang tải lên {progress}% <progress value={progress} max={100} />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
