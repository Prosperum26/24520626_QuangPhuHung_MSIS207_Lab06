import { Schema, model } from 'mongoose';

// Trận của Man Dan FC (HW3). Các đội khác là bảng tĩnh trong streak/seed.ts.
const matchSchema = new Schema(
  {
    opponent: { type: String, required: true },
    scoreFor: { type: Number, required: true, min: 0 },
    scoreAgainst: { type: Number, required: true, min: 0 },
    playedAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
  },
  { timestamps: true },
);
matchSchema.index({ playedAt: -1 });

export const Match = model('Match', matchSchema);
