import type { Request, Response } from "express";

export function createApiHandler(routePath: string) {
  return async function handler(req: Request, res: Response) {
    try {
      const { default: app, connectToDatabase } = await import("../../backend/src/index");
      const requestUrl = req.url || "";
      const queryIndex = requestUrl.indexOf("?");
      const query = queryIndex >= 0 ? requestUrl.slice(queryIndex) : "";
      req.url = `${routePath}${query}`;

      if (routePath !== "/api/health") await connectToDatabase();
      return app(req, res);
    } catch (error) {
      console.error("Vercel API initialization failed:", error);
      if (!res.headersSent) {
        res.statusCode = 503;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ message: "API configuration is incomplete. Set MONGODB_URI and JWT_SECRET in Vercel project settings." }));
      }
    }
  };
}
