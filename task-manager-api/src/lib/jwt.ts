import "dotenv/config";
import jwt from "jsonwebtoken";

function getSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
        throw new Error("JWT_SECRET must contain at least 32 bytes");
    }
    return secret;
}

export function checkJwtConfig(): void {
    getSecret();
}

export function signToken(userId: number): string {
    return jwt.sign({}, getSecret(), {
        algorithm: "HS256",
        subject: String(userId),
        issuer: "taskly",
        audience: "taskly-api",
        expiresIn: "1h"
    });
} //

export function verifyToken(token: string): number {
    const payload = jwt.verify(token, getSecret(), {
        algorithms: ["HS256"],
        issuer: "taskly",
        audience: "taskly-api"
    });
    if (typeof payload === "string" || typeof payload.sub !== "string" ||
        !/^[1-9]\d*$/.test(payload.sub) || !Number.isInteger(payload.exp)) {
        throw new Error("Invalid token payload");
    }
    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id > 2147483647) {
        throw new Error("Invalid user ID");
    }
    return id;
}
