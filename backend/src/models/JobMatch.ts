import mongoose from "mongoose";

const { Schema } = mongoose;

export interface IJobMatch extends mongoose.Document {
  userId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  score: number;
  skillsMatch?: string[];
  experienceGap?: string;
  matchedAt: Date;
  notified: boolean;
  notifiedAt?: Date;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobMatchSchema = new Schema<IJobMatch>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    score: { type: Number, required: true, min: 0, max: 100, index: true },
    skillsMatch: [String],
    experienceGap: String,
    matchedAt: { type: Date, required: true, default: Date.now },
    notified: { type: Boolean, default: false, index: true },
    notifiedAt: Date,
    reason: String,
  },
  { timestamps: true }
);

// Composite index for efficient queries
JobMatchSchema.index({ userId: 1, jobId: 1 }, { unique: true });
JobMatchSchema.index({ userId: 1, score: -1 });

export const JobMatch = mongoose.model<IJobMatch>("JobMatch", JobMatchSchema);
