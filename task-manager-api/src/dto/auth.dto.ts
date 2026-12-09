import { z } from "zod";

const email = z.string().trim().email().max(254).transform(value => value.toLowerCase());

const password = z.string().min(8).refine(value => Buffer.byteLength(value, "utf8") <= 72,
    { message: "Password must not exceed 72 UTF-8 bytes" });

export const registerSchema = z.object({
    name: z.string().trim().min(1).max(100),
    email,
    password
}).strict();

export const loginSchema = z.object({
    email,
    password: z.string().min(1).refine(value => Buffer.byteLength(value, "utf8") <= 72,
        { message: "Password must not exceed 72 UTF-8 bytes" })
}).strict();

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
