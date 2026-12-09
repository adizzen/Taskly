import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client";
import { HttpError } from "../lib/http";

export const notFound: RequestHandler = (_req, _res, next) => {
    next(new HttpError(404, "Route not found"));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) { next(error); return; }
    if (error instanceof HttpError) {
        res.status(error.status).json({ message: error.message });
        return;
    }
    if (error instanceof ZodError) {
        res.status(400).json({
            message: "Validation failed",
            errors: error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message }))
        });
        return;
    }
    if (error?.type === "entity.parse.failed") {
        res.status(400).json({ message: "Invalid JSON" });
        return;
    }
    if (error?.type === "entity.too.large") {
        res.status(413).json({ message: "Request body too large" });
        return;
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
            res.status(409).json({ message: "Email already exists" });
            return;
        }
        if (error.code === "P2025") {
            res.status(404).json({ message: "Resource not found" });
            return;
        }
    }
    
    console.error("Unhandled API error:", error instanceof Error ? error.name : "Unknown error");
    res.status(500).json({ message: "Internal server error" });
};
