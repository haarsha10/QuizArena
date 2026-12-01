import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt, { JwtPayload } from "jsonwebtoken";
import { z } from "zod";
import { User, Question, Result } from "./models";

const app = express();
let connectionPromise: Promise<typeof mongoose> | null = null;
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://quiz-arena-virid-phi.vercel.app",
  ...(process.env.FRONTEND_URL || "").split(",").map(origin => origin.trim()).filter(Boolean)
]);
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));

const authSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().transform(value => value.toLowerCase()),
  password: z.string().min(6)
});

function signToken(id: string) {
  return jwt.sign({ sub: id }, getJwtSecret(), { expiresIn: "7d" });
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return secret;
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const payload = jwt.verify(token, getJwtSecret()) as JwtPayload;
    (req as express.Request & { userId: string }).userId = payload.sub as string;
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please log in again." });
  }
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/auth/register", async (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success || !parsed.data.name) {
    return res.status(400).json({ message: parsed.success ? "Name is required" : parsed.error.issues[0].message });
  }
  const { name, email, password } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: "An account with this email already exists" });
  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({ name, email, passwordHash });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    throw error;
  }
  res.status(201).json({ token: signToken(user.id), user: { id: user.id, name: user.name, email: user.email, xp: user.xp } });
});

app.post("/api/auth/login", async (req, res) => {
  const parsed = authSchema.pick({ email: true, password: true }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  const user = await User.findOne({ email: parsed.data.email });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.json({ token: signToken(user.id), user: { id: user.id, name: user.name, email: user.email, xp: user.xp } });
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const user = await User.findById(userId).select("name email xp streak");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});

app.get("/api/categories", (_req, res) => {
  res.json([
    "Minecraft", "GTA V / GTA Series", "PUBG / BGMI", "Fortnite",
    "Valorant", "Free Fire", "Roblox", "Gaming Universe"
  ]);
});

app.get("/api/questions", async (req, res) => {
  const category = String(req.query.category || "");
  const difficulty = String(req.query.difficulty || "");
  const questions = await Question.find()
    .where("category").equals(category)
    .where("difficulty").equals(difficulty)
    .select("category difficulty question options")
    .limit(10);
  if (questions.length !== 10) return res.status(404).json({ message: "Quiz not found" });
  res.json(questions);
});

app.post("/api/results", requireAuth, async (req, res) => {
  const schema = z.object({
    category: z.string(),
    difficulty: z.enum(["Easy", "Moderate", "Difficult"]),
    timeTakenSeconds: z.number().int().min(0).max(900),
    answers: z.array(z.object({
      questionId: z.string(),
      selectedAnswer: z.number().int().min(0).max(3).nullable()
    })).length(10)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });

  const { category, difficulty, timeTakenSeconds, answers } = parsed.data;
  const ids = answers.map(a => a.questionId);
  const questions = await Question.find({ _id: { $in: ids }, category, difficulty });
  if (questions.length !== 10) return res.status(400).json({ message: "Invalid quiz answers" });

  const map = new Map(questions.map(q => [q.id, q]));
  let score = 0;
  const review = answers.map(answer => {
    const question = map.get(answer.questionId);
    if (!question) throw new Error("Question missing");
    const correct = answer.selectedAnswer === question.correctAnswer;
    if (correct) score++;
    return {
      questionId: question.id,
      question: question.question,
      options: question.options,
      selectedAnswer: answer.selectedAnswer,
      correctAnswer: question.correctAnswer,
      correct,
      explanation: question.explanation
    };
  });
  const percentage = score * 10;
  const unanswered = review.filter(answer => answer.selectedAnswer === null).length;
  const wrong = review.filter(answer => answer.selectedAnswer !== null && !answer.correct).length;
  const passed = percentage >= 60;
  const xpEarned = score * 10 + (passed ? 50 : 0);
  const userId = (req as express.Request & { userId: string }).userId;
  await Result.create({ userId, category, difficulty, score, total: 10, percentage, passed, xpEarned, timeTakenSeconds, answers: review });
  await User.findByIdAndUpdate(userId, { $inc: { xp: xpEarned, streak: passed ? 1 : 0 } });
  res.status(201).json({ score, total: 10, percentage, wrong, unanswered, passed, xpEarned, timeTakenSeconds, answers: review });
});

app.get("/api/dashboard", requireAuth, async (req, res) => {
  const userId = (req as express.Request & { userId: string }).userId;
  const [user, results] = await Promise.all([
    User.findById(userId).select("name email xp streak"),
    Result.find({ userId }).sort({ createdAt: -1 }).limit(20)
  ]);
  if (!user) return res.status(404).json({ message: "User not found" });
  const completed = results.length;
  const average = completed ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / completed) : 0;
  const highest = completed ? Math.max(...results.map(r => r.percentage)) : 0;
  res.json({ user, completed, average, highest, recent: results.slice(0, 5) });
});

app.get("/api/leaderboard", async (_req, res) => {
  const users = await User.find().sort({ xp: -1 }).limit(10).select("name xp");
  res.json(users);
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
});

export function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return Promise.reject(new Error("MONGODB_URI is not configured"));
  if (!process.env.JWT_SECRET) return Promise.reject(new Error("JWT_SECRET is not configured"));
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri).catch(error => {
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}

export default app;
