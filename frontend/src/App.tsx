import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { BarChart3, Clock3, Gamepad2, Trophy, UserRound, Zap } from "lucide-react";
import { siFortnite, siPubg, siRoblox, siRockstargames, siValorant } from "simple-icons";
import "./App.css";

const gameMarks: Record<string, { mark: string; className: string }> = {
  "Minecraft": { mark: "MC", className: "mark-minecraft" },
  "GTA V": { mark: "GTA", className: "mark-gta" },
  "GTA V / GTA Series": { mark: "GTA", className: "mark-gta" },
  "PUBG / BGMI": { mark: "PBG", className: "mark-pubg" },
  "Fortnite": { mark: "FN", className: "mark-fortnite" },
  "Valorant": { mark: "V", className: "mark-valorant" },
  "Free Fire": { mark: "FF", className: "mark-freefire" },
  "Roblox": { mark: "R", className: "mark-roblox" },
  "Gaming Universe": { mark: "GU", className: "mark-universe" }
};

const officialGameIcons: Record<string, typeof siFortnite> = {
  "GTA V": siRockstargames,
  "GTA V / GTA Series": siRockstargames,
  "PUBG / BGMI": siPubg,
  "Fortnite": siFortnite,
  "Valorant": siValorant,
  "Roblox": siRoblox
};

function GameLogo({ name }: { name: string }) {
  const logo = gameMarks[name] || { mark: "GA", className: "mark-universe" };
  const icon = officialGameIcons[name];
  return (
    <div className={`game-logo ${logo.className}`} role="img" aria-label={`${name} logo`}>
      <span>{icon ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg> : logo.mark}</span>
    </div>
  );
}

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
const apiBaseUrl = configuredApiUrl
  ? configuredApiUrl.endsWith("/api") ? configuredApiUrl : `${configuredApiUrl}/api`
  : import.meta.env.PROD ? "/api" : "http://localhost:5000/api";
const api = axios.create({ baseURL: apiBaseUrl });
api.interceptors.request.use(config => {
  const token = localStorage.getItem("quizarena_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function getAuthErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<{ message?: string }>(error)) return "Authentication request failed. Please try again.";
  if (error.response?.data?.message) return error.response.data.message;
  if (!error.response) {
    return `Cannot reach the API at ${api.defaults.baseURL}. Check that the backend is running and its FRONTEND_URL includes this site's address.`;
  }
  return `Authentication failed with status ${error.response.status}. Please try again.`;
}

type AuthUser = { id: string; name: string; email: string; xp: number };
type Question = { _id: string; category: string; difficulty: string; question: string; options: string[] };

function Header({ user, logout }: { user: AuthUser | null; logout: () => void }) {
  return (
    <header className="nav">
      <Link className="brand" to="/"><Gamepad2 /> QUIZ<span>ARENA</span></Link>
      <nav>
        <Link to="/">Home</Link><Link to="/games">Explore Games</Link>
        {user ? <><Link to="/dashboard">Dashboard</Link><Link to="/leaderboard">Leaderboard</Link><button className="logout" onClick={logout}>Logout</button></> : <><Link to="/login">Login</Link><Link className="nav-cta" to="/register">Register</Link></>}
      </nav>
    </header>
  );
}

function Home({ user }: { user: AuthUser | null }) {
  const categories = ["Minecraft", "GTA V / GTA Series", "PUBG / BGMI", "Fortnite", "Valorant", "Free Fire", "Roblox", "Gaming Universe"];
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">THE ULTIMATE GAMING QUIZ</div>
          <h1>ENTER THE ARENA.<br /><em>PROVE YOUR SKILLS.</em></h1>
          <p>Challenge yourself across legendary games, climb the leaderboard, and become a true gaming champion.</p>
          <div className="actions"><Link className="primary" to={user ? "/games" : "/register"}>START PLAYING</Link><Link className="secondary" to="/games">EXPLORE GAMES</Link></div>
        </div>
        <div className="arena"><div className="arena-ring" /><div className="controller"><Gamepad2 /></div><div className="rank-chip"><Trophy /> TOP 1% ARENA</div></div>
      </section>
      <section className="section"><div className="section-title"><div><small>CHOOSE YOUR REALM</small><h2>Featured Games</h2></div><Link to="/games">View all &rarr;</Link></div>
        <div className="category-grid">{categories.map((name, i) => <Link className="game-card" key={name} to={`/games/${encodeURIComponent(name)}`}><div className={`game-art art-${i}`}><GameLogo name={name === "GTA V" ? "GTA V / GTA Series" : name} /></div><h3>{name}</h3><p>30 challenges &bull; 10 questions</p></Link>)}</div>
      </section>
      <section className="steps"><h2>How to Rule the Arena</h2><div>{[{n:"01",t:"Choose a game",d:"Pick a universe and difficulty."},{n:"02",t:"Answer 10 questions",d:"Beat the clock and prove your knowledge."},{n:"03",t:"Earn XP",d:"Unlock achievements and climb the ranks."}].map(s => <article key={s.n}><b>{s.n}</b><h3>{s.t}</h3><p>{s.d}</p></article>)}</div></section>
    </main>
  );
}

function Games() {
  const categories = ["Minecraft", "GTA V / GTA Series", "PUBG / BGMI", "Fortnite", "Valorant", "Free Fire", "Roblox", "Gaming Universe"];
  return <main className="page"><div className="page-heading"><small>CHOOSE YOUR CHALLENGE</small><h1>Explore Games</h1></div><div className="category-grid">{categories.map((name, i) => <Link className="game-card" key={name} to={`/games/${encodeURIComponent(name)}`}><div className={`game-art art-${i}`}><GameLogo name={name} /></div><h3>{name}</h3><p>Easy, Moderate & Difficult</p></Link>)}</div></main>;
}

function QuizSetup() {
  const { category = "" } = useParams();
  const decoded = decodeURIComponent(category);
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState("Easy");
  return <main className="page narrow"><div className="setup-card"><small>QUIZ ARENA</small><h1>{decoded}</h1><p>Select your difficulty</p><div className="difficulty">{["Easy","Moderate","Difficult"].map(d => <button className={difficulty === d ? "active" : ""} key={d} onClick={() => setDifficulty(d)}>{d}</button>)}</div><button className="primary wide" onClick={() => navigate(`/quiz/${encodeURIComponent(decoded)}/${difficulty}`)}>START QUIZ</button></div></main>;
}

function Quiz() {
  const { category = "", difficulty = "Easy" } = useParams();
  const decodedCategory = decodeURIComponent(category);
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [seconds, setSeconds] = useState(900);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    api.get("/questions", { params: { category: decodedCategory, difficulty } })
      .then(({ data }) => { setQuestions(data); setAnswers(Array(data.length).fill(null)); })
      .catch(() => navigate("/games"));
  }, [decodedCategory, difficulty, navigate]);

  useEffect(() => {
    if (!seconds || result) return;
    const timer = window.setInterval(() => setSeconds(v => v - 1), 1000);
    return () => window.clearInterval(timer);
  }, [seconds, result]);
  useEffect(() => { if (seconds === 0 && questions.length) submit(); }, [seconds]); // eslint-disable-line

  async function submit() {
    if (result) return;
    try {
      const { data } = await api.post("/results", {
        category: decodedCategory, difficulty, timeTakenSeconds: 900 - seconds,
        answers: questions.map((q, i) => ({ questionId: q._id, selectedAnswer: answers[i] }))
      });
      setResult(data);
    } catch (error: any) { alert(error.response?.data?.message || "Could not submit quiz"); }
  }

  if (result) {
    const unanswered = typeof result.unanswered === "number" ? result.unanswered : result.answers.filter((a: any) => a.selectedAnswer === null).length;
    const wrong = typeof result.wrong === "number" ? result.wrong : result.answers.filter((a: any) => a.selectedAnswer !== null && !a.correct).length;
    return (
      <main className="page result-page">
        <div className="result-card">
          <Trophy />
          <small>QUIZ COMPLETE</small>
          <h1>{result.percentage}%</h1>
          <p className="result-subtitle">Your percentage score</p>
          <div className="result-stats">
            <span className="correct-stat"><b>{result.score}</b>Correct</span>
            <span className="wrong-stat"><b>{wrong}</b>Wrong</span>
            <span className="unanswered-stat"><b>{unanswered}</b>Unanswered</span>
            <span><b>{result.passed ? "PASS" : "RETRY"}</b>Status</span>
            <span><b>{result.xpEarned} XP</b>Earned</span>
          </div>
          <div className="answer-review">
            <h3>Answer Review</h3>
            {result.answers.map((answer: any, index: number) => (
              <article className={answer.correct ? "review-correct" : "review-wrong"} key={answer.questionId}>
                <b>Q{index + 1}</b>
                <div>
                  <strong>{answer.question}</strong>
                  {answer.selectedAnswer !== null && <p>Your answer: {answer.options[answer.selectedAnswer]}</p>}
                  {answer.selectedAnswer === null && <p>Your answer: Unanswered</p>}
                  <p>Correct answer: {answer.options[answer.correctAnswer]}</p>
                  <small>{answer.explanation}</small>
                </div>
              </article>
            ))}
          </div>
          <Link className="primary" to="/dashboard">VIEW DASHBOARD</Link>
        </div>
      </main>
    );
  }
  if (!questions.length) return <main className="page"><p>Loading arena...</p></main>;
  const q = questions[current];
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return <main className="quiz-layout"><aside><h3>Question Map</h3><div className="question-map">{questions.map((_, i) => <button key={i} onClick={() => setCurrent(i)} className={`${current === i ? "current " : ""}${answers[i] !== null ? "answered" : ""}`}>{i + 1}</button>)}</div><button className="primary wide" onClick={submit}>SUBMIT QUIZ</button></aside><section className="quiz-card"><div className="quiz-top"><span>{decodedCategory}</span><span className="timer"><Clock3 /> {minutes}:{secs}</span></div><div className="progress"><i style={{ width: `${((current + 1) / questions.length) * 100}%` }} /></div><small>QUESTION {current + 1} OF {questions.length}</small><h2>{q.question}</h2><div className="options">{q.options.map((option, i) => <button key={option} className={answers[current] === i ? "selected" : ""} onClick={() => setAnswers(a => a.map((v, index) => index === current ? i : v))}><b>{String.fromCharCode(65 + i)}</b>{option}</button>)}</div><div className="quiz-nav"><button disabled={current === 0} onClick={() => setCurrent(v => v - 1)}>Previous</button><button disabled={current === questions.length - 1} onClick={() => setCurrent(v => v + 1)}>Next</button></div></section></main>;
}

function Dashboard() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get("/dashboard").then(r => setData(r.data)).catch(() => setData(null)); }, []);
  if (!data) return <main className="page"><p>Loading dashboard...</p></main>;
  const level = Math.floor(data.user.xp / 500) + 1;
  return <main className="page dashboard"><div className="page-heading"><small>PLAYER OVERVIEW</small><h1>Welcome back, Gamer!</h1></div><section className="stats"><article><Gamepad2 /><span><b>{data.completed}</b>Quizzes completed</span></article><article><BarChart3 /><span><b>{data.average}%</b>Average score</span></article><article><Trophy /><span><b>{data.highest}%</b>Highest score</span></article><article><Zap /><span><b>{data.user.xp}</b>Total XP</span></article></section><div className="dashboard-grid"><section className="panel"><h3>XP Progress</h3><p>Level {level} Gamer</p><div className="xpbar"><i style={{ width: `${(data.user.xp % 500) / 5}%` }} /></div><b>{500 - (data.user.xp % 500)} XP to next level</b></section><section className="panel"><h3>Recent Activity</h3>{data.recent.length ? data.recent.map((r: any) => <div className="activity" key={r._id}><span>{r.category}</span><b>{r.percentage}%</b></div>) : <p>No quizzes completed yet.</p>}</section></div></main>;
}

function Leaderboard() {
  const [leaders, setLeaders] = useState<any[]>([]);
  useEffect(() => { api.get("/leaderboard").then(r => setLeaders(r.data)); }, []);
  return <main className="page"><div className="page-heading"><small>TOP PLAYERS</small><h1>Leaderboard</h1></div><div className="leaderboard">{leaders.map((u, i) => <div key={u._id}><b className="rank">#{i + 1}</b><UserRound /><span>{u.name}</span><strong>{u.xp} XP</strong></div>)}</div></main>;
}

function AuthPage({ mode, onAuthenticated }: { mode: "login" | "register"; onAuthenticated: (user: AuthUser) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, mode === "login" ? { email, password } : { name, email, password });
      localStorage.setItem("quizarena_token", data.token);
      onAuthenticated(data.user);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) { setError(getAuthErrorMessage(err)); setLoading(false); }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><div className="brand auth-brand"><Gamepad2 /> QUIZ<span>ARENA</span></div><h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>{mode === "register" && <label>Name<input value={name} onChange={e => setName(e.target.value)} required /></label>}<label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required /></label>{error && <p className="error">{error}</p>}<button className="primary wide" type="submit" disabled={loading}>{loading ? "PLEASE WAIT..." : mode === "login" ? "LOGIN" : "REGISTER"}</button><p>{mode === "login" ? "New challenger?" : "Already registered?"} <Link to={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Create account" : "Login"}</Link></p></form></main>;
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("quizarena_token");
    if (!token) { setAuthLoading(false); return; }
    api.get("/auth/me")
      .then(r => setUser(r.data.user))
      .catch(() => localStorage.removeItem("quizarena_token"))
      .finally(() => setAuthLoading(false));
  }, []);
  const logout = () => { localStorage.removeItem("quizarena_token"); setUser(null); window.location.href = "/"; };
  if (authLoading) return <div className="auth-loader"><div className="loader-ring" /><p>Loading QuizArena...</p></div>;
  return <BrowserRouter><Header user={user} logout={logout} /><Routes><Route path="/" element={<Home user={user} />} /><Route path="/games" element={<Games />} /><Route path="/games/:category" element={<QuizSetup />} /><Route path="/quiz/:category/:difficulty" element={user ? <Quiz /> : <Navigate to="/login" />} /><Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} /><Route path="/leaderboard" element={<Leaderboard />} /><Route path="/login" element={user ? <Navigate to="/dashboard" /> : <AuthPage mode="login" onAuthenticated={setUser} />} /><Route path="/register" element={user ? <Navigate to="/dashboard" /> : <AuthPage mode="register" onAuthenticated={setUser} />} /></Routes></BrowserRouter>;
}
