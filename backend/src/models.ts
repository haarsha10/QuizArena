import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  xp: number;
  streak: number;
  role: "player" | "admin";
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  xp: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  role: { type: String, enum: ["player", "admin"], default: "player" }
}, { timestamps: true });

export const User = mongoose.model<IUser>("User", userSchema);

export interface IQuestion extends Document {
  category: string;
  difficulty: "Easy" | "Moderate" | "Difficult";
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const questionSchema = new Schema<IQuestion>({
  category: { type: String, required: true, index: true },
  difficulty: { type: String, required: true, index: true },
  question: { type: String, required: true },
  options: { type: [String], required: true, validate: (v: string[]) => v.length === 4 },
  correctAnswer: { type: Number, required: true, min: 0, max: 3 },
  explanation: { type: String, required: true }
}, { timestamps: true });

export const Question = mongoose.model<IQuestion>("Question", questionSchema);

const resultSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  category: { type: String, required: true },
  difficulty: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  percentage: { type: Number, required: true },
  passed: { type: Boolean, required: true },
  xpEarned: { type: Number, required: true },
  timeTakenSeconds: { type: Number, required: true },
  answers: [{
    questionId: Schema.Types.ObjectId,
    question: String,
    options: [String],
    selectedAnswer: Number,
    correctAnswer: Number,
    correct: Boolean,
    explanation: String
  }]
}, { timestamps: true });

export const Result = mongoose.model("Result", resultSchema);
