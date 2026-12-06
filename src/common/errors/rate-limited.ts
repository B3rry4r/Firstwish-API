import { HttpStatus } from "@nestjs/common";
import type { Response } from "express";
import { AppError } from "./app-error";

/** The wait in minutes in words, rounded up ("1 minute", "38 minutes"); never seconds. */
export function waitInWords(seconds: number): string {
  const m = Math.max(1, Math.ceil(seconds / 60));
  return `${m} ${m === 1 ? "minute" : "minutes"}`;
}

/** 429 in the error envelope; withRetryAfter copies retryAfter into the Retry-After header. */
export class RateLimited extends AppError {
  constructor(
    readonly retryAfter: number,
    message = `Too many codes asked for. Try again in ${waitInWords(retryAfter)}.`,
  ) {
    super(HttpStatus.TOO_MANY_REQUESTS, "too_many_requests", message);
  }
}

/** Sets Retry-After when the error is a rate limit, then lets the error go on to the envelope filter. */
export function withRetryAfter(res: Response, e: unknown): never {
  if (e instanceof RateLimited) res.setHeader("Retry-After", String(e.retryAfter));
  throw e;
}
