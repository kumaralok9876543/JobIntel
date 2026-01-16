import mongoose from "mongoose";

const { Schema } = mongoose;

export interface IResume extends mongoose.Document {
  userId: mongoose.Types.ObjectId;
  fileUrl: string;
  fileName: string;
  text: string;
  embedding?: number[];
  skills?: string[];
  experience?: {
    title?: string;
    company?: string;
    years?: number;
  };
  education?: string[];
  summary?: string;
  updatedAt: Date;
  createdAt: Date;
}

const ResumeSchema = new Schema<IResume>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    text: { type: String, required: true },
    embedding: {
      type: [Number],
      default: null,
      index: "2dsphere",
    },
    skills: [String],
    experience: {
      title: String,
      company: String,
      years: Number,
    },
    education: [String],
    summary: String,
  },
  { timestamps: true }
);

export const Resume = mongoose.model<IResume>("Resume", ResumeSchema);
