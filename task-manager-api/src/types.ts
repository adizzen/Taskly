export interface Task {
    id: number;
    title: string;
    date: string;
    completed: boolean;
    userId: number;
}

export type Role = "USER" | "ADMIN";
export interface AuthUser {
    id: number;
    role: Role;
}
