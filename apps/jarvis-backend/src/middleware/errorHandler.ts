import type { Request, Response, NextFunction } from "express";
import { logger } from "./logging.ts";// BUILD ERROR


export class HttpException extends Error {
  public status: number;
  public message: string;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.message = message;
  }

  toString() {
    return `[${this.status}] ${this.message}`;
  }
}

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(`${req.method} ${req.url} ${err}`);
  if (err instanceof HttpException) {
    res.status(err.status).json({ error: err.message });
  } else if (err instanceof Error) {
    res.status(400).json({ error: err.toString() });
  } else {
    res.status(500).json({ error: "Server error." });
  }
};
