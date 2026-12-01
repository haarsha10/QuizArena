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

Deploy the backend as a Render Web Service with root directory `backend`, build command `npm install && npm run build`, and start command `npm start`. Set `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL` in Render (`FRONTEND_URL` should be your Vercel site origin). Set `VITE_API_URL` in Vercel to the Render service URL followed by `/api`, then redeploy the frontend. Keep secrets in hosting settings; do not commit `.env` files.

The backend inserts any missing quiz questions automatically on startup. The seed command only inserts missing questions and is safe to rerun manually with `npm run seed` from `backend`.
