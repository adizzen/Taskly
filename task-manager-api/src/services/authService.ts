import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/http";
import { signToken } from "../lib/jwt";
import type { RegisterDto, LoginDto } from "../dto/auth.dto";

const publicFields = { id: true, name: true, email: true, role: true } as const;

export async function registerUser(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);//
    return prisma.user.create({
        data: { name: dto.name, email: dto.email, passwordHash },
        select: publicFields
    });
}

const dummyHash = bcrypt.hash("taskly-placeholder-not-an-account", 12);

export async function loginUser(dto: LoginDto) {
    const user = await prisma.user.findUnique({
        where: { email: dto.email },
        select: { ...publicFields, passwordHash: true }
    });
    const valid = await bcrypt.compare(dto.password, user?.passwordHash ?? await dummyHash);//
    if (!user || !user.passwordHash || !valid) {
        throw new HttpError(401, "Invalid email or password");
    }
    const { id, name, email, role } = user;
    return { token: signToken(id), user: { id, name, email, role } };
}
