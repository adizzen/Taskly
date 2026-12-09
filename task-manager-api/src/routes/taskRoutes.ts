import { Router } from "express";
import { showTasks, showTask, addTask, editTask, removeTask } from "../controllers/taskController";
import { authenticate } from "../middleware/authMiddleware";
import { asyncHandler } from "../lib/http";

const router = Router();
router.use(authenticate);
router.get("/", asyncHandler(showTasks));
router.get("/:id", asyncHandler(showTask));
router.post("/", asyncHandler(addTask));
router.patch("/:id", asyncHandler(editTask));
router.delete("/:id", asyncHandler(removeTask));
export default router;
