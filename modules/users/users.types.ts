import { Role } from '../../common/types/index.ts';

export interface User {
    id: number;
    name: string;
    email: string;
    password: string;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
}

export type PublicUser = Omit<User, 'password'>;
export type UserData = Pick<User, 'name' | 'email' | 'password'>;
