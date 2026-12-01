import type { Request, Response } from "express";

export default async function handler(req: Request, res: Response) {
  try {
    const { default: app, connectToDatabase } = await import("../../backend/src/index");
    const requestUrl = req.url || "/";
    if (!requestUrl.startsWith("/api/") && requestUrl !== "/api") {
      req.url = `/api${requestUrl.startsWith("/") ? requestUrl : `/${requestUrl}`}`;
    }
    if (req.url?.split("?")[0] === "/api/health") return app(req, res);
    await connectToDatabase();
    return app(req, res);
  } catch (error) {
    console.error("Vercel API initialization failed:", error);
    if (!res.headersSent) {
      res.statusCode = 503;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ message: "API configuration is incomplete. Set MONGODB_URI and JWT_SECRET in Vercel project settings." }));
    }
  }
}
