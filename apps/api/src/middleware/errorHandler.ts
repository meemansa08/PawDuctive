import type { NextFunction, Request, Response } from "express";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  const status =
    typeof (err as any)?.status === "number" ? (err as any).status : 500;

  const message =
    typeof (err as any)?.message === "string"
      ? (err as any).message
      : "Internal server error";

  // eslint-disable-next-line no-console
  if (status >= 500) console.error(err);

  res.status(status).json({ error: message });
}

