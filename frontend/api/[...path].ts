import type { Request, Response } from "express";
import app, { connectToDatabase } from "../../backend/src/index";

export default async function handler(req: Request, res: Response) {
  try {
    await connectToDatabase();
    const requestUrl = req.url || "/";
    if (!requestUrl.startsWith("/api/") && requestUrl !== "/api") {
      req.url = `/api${requestUrl.startsWith("/") ? requestUrl : `/${requestUrl}`}`;
    }
    return app(req, res);
  } catch (error) {
    console.error("Vercel API initialization failed:", error);
    return res.status(503).json({ message: "API configuration is incomplete. Set MONGODB_URI and JWT_SECRET in Vercel project settings." });
  }
}
