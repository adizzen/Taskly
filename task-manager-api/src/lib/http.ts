import type { Request, Response, NextFunction, RequestHandler } from "express";

export class HttpError extends Error {
    constructor(public readonly status: number, message: string) {
        super(message);
    }
}

export function asyncHandler(
    handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
    return (req, res, next) => {
        Promise.resolve(handler(req, res, next)).catch(next);
    };
}
