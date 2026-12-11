import { useId, useState, type FormEvent } from 'react';
import { z } from 'zod';
import styles from './Ex0.module.css';

const DraftSchema = z.object({
  caption: z.string().trim().min(1, 'Nhập mô tả').max(280, 'Mô tả tối đa 280 ký tự'),
  media: z
    .file('Chọn một ảnh')
    .min(1, 'Chọn một ảnh')
    .max(5 * 1024 * 1024, 'Ảnh tối đa 5MB')
    .mime(['image/jpeg', 'image/png', 'image/webp'], 'Chỉ nhận JPG, PNG, WebP'),
});

// Shell của Sprint 1: gom FormData native. Upload thật làm ở Ex 1.
export function EvidenceUploadForm({ onUpload }: { onUpload: (data: FormData) => void }) {
  const captionId = useId();
  const mediaId = useId();
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = DraftSchema.safeParse({ caption: data.get('caption'), media: data.get('media') });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
      return;
    }
    setError('');
    onUpload(data);
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={styles.form} aria-label="Gửi bằng chứng">
      <label htmlFor={captionId}>Mô tả</label>
      <input id={captionId} name="caption" type="text" />
      <label htmlFor={mediaId}>Ảnh (JPG, PNG, WebP, tối đa 5MB)</label>
      <input id={mediaId} name="media" type="file" accept="image/jpeg,image/png,image/webp" />
      {error && <p role="alert">{error}</p>}
      <button type="submit">Gửi bằng chứng</button>
    </form>
  );
}
