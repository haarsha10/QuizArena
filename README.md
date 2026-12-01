# QuizArena

Full-stack gaming quiz platform with a React/Vite frontend and Express/MongoDB backend.

Some category cards use brand icons from the [Simple Icons](https://simpleicons.org/) collection (CC0 1.0). Trademarks remain the property of their respective owners; categories without an included mark use original QuizArena artwork.

## Run locally

Backend:
```powershell
cd backend
npm run dev
npm run seed
```

Frontend:
```powershell
cd frontend
npm run dev
```

The backend runs on `http://localhost:5000` and the frontend on `http://localhost:5173`.

## Deploying the frontend to Vercel

The Vercel frontend includes a catch-all API function that serves the backend routes on the same origin. Add `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL` in the Vercel project's Environment Variables (`FRONTEND_URL` should be `https://quiz-arena-virid-phi.vercel.app`), then redeploy. Keep secrets in Vercel settings; do not commit `.env` files.
