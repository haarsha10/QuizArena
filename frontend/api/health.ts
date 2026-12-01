import type { Request, Response } from "express";

export default async function handler(req: Request, res: Response) {
  try {
    const { default: app } = await import("../../backend/src/index");
    req.url = "/api/health";
    return app(req, res);
  } catch (error) {
    console.error("Vercel health handler failed:", error);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ ok: false }));
  }
}
