import { createPost, signUpload } from '../../lib/api';
import { auth } from '../../lib/firebase';
import { uploadWithProgress } from '../../lib/uploadWithProgress';
import type { Post } from '../../types/post';

// Bài chưa gửi xong. clientRequestId sinh một lần lúc bấm gửi, giữ nguyên khi thử lại hay gửi từ hàng đợi offline (A1).
export interface Draft {
  clientRequestId: string;
  caption: string;
  file: File;
}

// Quá thời gian này mà API chưa trả thì coi là lỗi: thẻ tạm rollback, người dùng bấm thử lại.
export const CREATE_TIMEOUT_MS = 15_000;

// Slide 10, 19: xin chữ ký → ảnh đi thẳng lên Cloudinary → lưu bài (kèm clientRequestId để server chống trùng).
export async function publishDraft(draft: Draft, onProgress: (percent: number) => void): Promise<Post> {
  const user = auth?.currentUser;
  if (!user) throw new Error('Hãy đăng nhập trước khi đăng bài.');
  const token = await user.getIdToken();
  const { uploadUrl, fields } = await signUpload(token, draft.file);
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  form.append('file', draft.file);
  await uploadWithProgress(uploadUrl, form, onProgress);
  const body = { caption: draft.caption, publicId: fields.public_id ?? '', clientRequestId: draft.clientRequestId };
  return createPost(token, body, AbortSignal.timeout(CREATE_TIMEOUT_MS));
}
