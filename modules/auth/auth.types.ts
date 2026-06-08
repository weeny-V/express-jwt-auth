import type { PublicUser, User, UserData } from '../users/users.types.ts';

export type AuthUser = Pick<PublicUser, 'id' | 'name' | 'email' | 'role'>;

export type CreateAuthUserData = UserData & Pick<PublicUser, 'role'>;
export type LoginData = Pick<User, 'email' | 'password'>;

export type RegisterResponse = {
    accessToken: string;
    user: AuthUser;
};
