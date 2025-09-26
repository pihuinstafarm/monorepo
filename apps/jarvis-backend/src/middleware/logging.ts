import type { Response, Request, NextFunction } from "express";
import * as winston from "winston";

const myFormat = winston.format.printf(({ level, message, timestamp }) => {
  const date = new Date();
  return `${date.toDateString().substring(4, 15)} ${date
    .toTimeString()
    .substring(0, 8)} ${Array(10 - level.length)
    .map(() => " ")
    .join()}[${level.toUpperCase()}]: ${message}`;
});

export const logger = winston.createLogger({
  level: "info", // Adjust log level as needed (e.g., 'debug', 'warn', 'error')
  format: winston.format.combine(winston.format.simple(), myFormat),
  transports: [
    new winston.transports.Console(),
    // Optionally add file transport for persistent logs
    // new winston.transports.File({ filename: 'combined.log' })
  ],
});

export const logRequest = (req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.baseUrl}${req.url}`);
  next();
};
