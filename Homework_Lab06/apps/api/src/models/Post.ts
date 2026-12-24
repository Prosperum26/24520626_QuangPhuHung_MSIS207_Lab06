import { Schema, model } from 'mongoose';

const postSchema = new Schema(
  {
    authorUid: { type: String, required: true, index: true },
    username: { type: String, required: true },
    caption: { type: String, required: true },
    mediaUrl: { type: String, required: true },
    // A1 (slide 36): id do client sinh (crypto.randomUUID) để gửi lại không tạo bài thứ hai.
    clientRequestId: { type: String },
    // A2: moderator xác minh bài (ai và khi nào); nhật ký chi tiết nằm ở PostgreSQL.
    verifiedBy: { type: String },
    verifiedAt: { type: Date },
  },
  { timestamps: true },
);
postSchema.index({ createdAt: -1 });
// Unique theo từng người; partial để bài cũ không có clientRequestId vẫn hợp lệ.
postSchema.index({ authorUid: 1, clientRequestId: 1 }, { unique: true, partialFilterExpression: { clientRequestId: { $type: 'string' } } });

export const Post = model('Post', postSchema);
