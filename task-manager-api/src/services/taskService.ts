import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import type { Task as DbTask } from "../generated/prisma/client";
import type { Task } from "../types";
import type { CreateTaskDto, UpdateTaskDto } from "../dto/task.dto";

function formatTask(task: DbTask): Task {
    return { ...task, date: task.date.toISOString().slice(0, 10) };
}

export async function getTasks(userId: number): Promise<Task[]> {
    const tasks = await prisma.task.findMany({ where: { userId } });
    return tasks.map(formatTask);
}

export async function getTaskById(id: number, userId: number): Promise<Task | undefined> {
    const task = await prisma.task.findUnique({ where: { id, userId } });
    return task ? formatTask(task) : undefined;
}

export async function createTask(userId: number, dto: CreateTaskDto): Promise<Task> {
    const task = await prisma.task.create({
        data: { title: dto.title, date: new Date(`${dto.date}T00:00:00.000Z`), userId }
    });
    return formatTask(task);
}

export async function updateTask(id: number, userId: number, updates: UpdateTaskDto): Promise<Task | undefined> {
    try {
        const task = await prisma.task.update({
           
            where: { id, userId },
            data: {
                ...(updates.title !== undefined && { title: updates.title }),
                ...(updates.completed !== undefined && { completed: updates.completed }),
                ...(updates.date !== undefined && { date: new Date(`${updates.date}T00:00:00.000Z`) })
            }
        });
        return formatTask(task);
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return undefined;
        throw error;
    }
}

export async function deleteTask(id: number, userId: number): Promise<boolean> {
    const result = await prisma.task.deleteMany({ where: { id, userId } });
    return result.count > 0;
}
