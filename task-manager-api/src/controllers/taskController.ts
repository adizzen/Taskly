import type { Request, Response } from "express";
import { getTasks, getTaskById, createTask, updateTask, deleteTask } from "../services/taskService";
import { createTaskSchema, updateTaskSchema, taskIdSchema } from "../dto/task.dto";
import { currentUser } from "../middleware/authMiddleware";
import { HttpError } from "../lib/http";

export async function showTasks(_req: Request, res: Response) {
    res.json(await getTasks(currentUser(res).id));
}

export async function showTask(req: Request, res: Response) {
    const task = await getTaskById(taskIdSchema.parse(req.params.id), currentUser(res).id);
    if (!task) throw new HttpError(404, "Task not found");
    res.json(task);
}

export async function addTask(req: Request, res: Response) {
    const task = await createTask(currentUser(res).id, createTaskSchema.parse(req.body));
    res.status(201).json(task);
}

export async function editTask(req: Request, res: Response) {
    const task = await updateTask(taskIdSchema.parse(req.params.id), currentUser(res).id, updateTaskSchema.parse(req.body));
    if (!task) throw new HttpError(404, "Task not found");
    res.json(task);
}

export async function removeTask(req: Request, res: Response) {
    const deleted = await deleteTask(taskIdSchema.parse(req.params.id), currentUser(res).id);
    if (!deleted) throw new HttpError(404, "Task not found");
    res.status(204).send();
}
