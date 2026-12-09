import type { RequestHandler, Response } from "express";
import { prisma } from "../lib/prisma";
import { verifyToken } from "../lib/jwt";
import { asyncHandler, HttpError } from "../lib/http";
import type { AuthUser, Role } from "../types";

export const authenticate = asyncHandler(async (req, res, next) => {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get("Authorization") ?? "");
    if (!match) throw new HttpError(401, "Bearer token required");

    let id: number;
    try {
        id = verifyToken(match[1]!);
    } catch {
        throw new HttpError(401, "Invalid or expired token");
    }

    const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, role: true, passwordHash: true }
    });
    if (!user || !user.passwordHash) throw new HttpError(401, "Invalid account");
    res.locals.auth = { id: user.id, role: user.role } satisfies AuthUser;
    next();
});

export function currentUser(res: Response): AuthUser {
    const user = res.locals.auth as AuthUser | undefined;
    if (!user) throw new HttpError(401, "Authentication required");
    return user;
}

export function requireRole(role: Role): RequestHandler {
    return (_req, res, next) => {
        try {
            if (currentUser(res).role !== role) throw new HttpError(403, "Access denied");
            next();
        } catch (error) { next(error); }
    };
}
