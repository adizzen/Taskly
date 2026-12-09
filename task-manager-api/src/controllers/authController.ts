import type { Request, Response } from "express";
import { loginSchema, registerSchema } from "../dto/auth.dto";
import { loginUser, registerUser } from "../services/authService";
import { currentUser } from "../middleware/authMiddleware";

export async function register(req: Request, res: Response) {
    const user = await registerUser(registerSchema.parse(req.body));
    res.status(201).json(user);
}

export async function login(req: Request, res: Response) {
    const result = await loginUser(loginSchema.parse(req.body));
    res.set("Cache-Control", "no-store").json(result);
}

export async function adminDemo(_req: Request, res: Response) {
    res.json({ message: "Admin access granted", user: currentUser(res) });
}
