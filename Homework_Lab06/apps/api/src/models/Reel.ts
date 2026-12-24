import { createHash } from 'node:crypto';
import { Schema, model } from 'mongoose';

// Capstone Track A (port từ Lab05 EvidenceReel, bỏ telemetry HUD cho gọn).
const reelSchema = new Schema(
  {
    title: { type: String, required: true },
    player: { type: String, required: true },
    videoUrl: { type: String, required: true },
    recordedAt: { type: Date, required: true },
    signatures: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);
reelSchema.index({ recordedAt: -1 });

export const Reel = model('Reel', reelSchema);

// Lưu hash uid thay vì uid thô để collection chữ ký không lộ danh tính người ký.
export const voterHashFor = (uid: string) => createHash('sha256').update(uid).digest('hex');

const signatureSchema = new Schema(
  {
    reelId: { type: Schema.Types.ObjectId, ref: 'Reel', required: true },
    voterHash: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
  },
  { timestamps: true },
);
// Mỗi người ký một lần cho mỗi reel; request đồng thời thứ hai bị E11000 ngay ở database.
signatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = model('AppealSignature', signatureSchema);
