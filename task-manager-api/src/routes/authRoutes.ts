import { Router } from "express";
import { register, login, adminDemo } from "../controllers/authController";
import { authenticate, requireRole } from "../middleware/authMiddleware";
import { asyncHandler } from "../lib/http";

const router = Router();
router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.get("/admin", authenticate, requireRole("ADMIN"), asyncHandler(adminDemo));
export default router;
