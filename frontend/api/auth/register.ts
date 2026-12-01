import type { Request, Response } from "express";

export default async function handler(req: Request, res: Response) {
  try {
    const { default: app, connectToDatabase } = await import("../../../backend/src/index");
    const queryIndex = (req.url || "").indexOf("?");
    req.url = `/api/auth/register${queryIndex >= 0 ? req.url!.slice(queryIndex) : ""}`;
    await connectToDatabase();
    return app(req, res);
  } catch (error) {
    console.error("Vercel API initialization failed:", error);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ message: "API configuration is incomplete. Set MONGODB_URI and JWT_SECRET in Vercel project settings." }));
  }
}
