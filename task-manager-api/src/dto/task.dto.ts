import { z } from "zod";

const title = z.string().trim().min(1).max(200);
const date = z.string().refine(value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, { message: "Use a real calendar date in YYYY-MM-DD format" });

export const taskIdSchema = z.string().regex(/^[1-9]\d*$/).transform(Number)
    .refine(value => Number.isSafeInteger(value) && value <= 2147483647,
        { message: "Invalid task ID" });

export const createTaskSchema = z.object({ title, date }).strict();
export const updateTaskSchema = z.object({
    title: title.optional(),
    date: date.optional(),
    completed: z.boolean().optional()
}).strict().refine(value => Object.keys(value).length > 0,
    { message: "No fields to update" });

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
