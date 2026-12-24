import { Schema, model } from 'mongoose';

const postSchema = new Schema(
  {
    authorUid: { type: String, required: true, index: true },
    username: { type: String, required: true },
    caption: { type: String, required: true },
    mediaUrl: { type: String, required: true },
  },
  { timestamps: true },
);
postSchema.index({ createdAt: -1 });

export const Post = model('Post', postSchema);
