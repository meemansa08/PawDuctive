import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const COOKIE_NAME = process.env.JWT_COOKIE_NAME ?? "pawductive_auth";
const JWT_SECRET = process.env.JWT_SECRET ?? "dev_secret_change_me";

export interface AuthedRequest extends Request {
  userId?: string;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

export function getAuthCookieName() {
  return COOKIE_NAME;
}

