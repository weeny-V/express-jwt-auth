import { PublicUser } from './users.types.ts';
import UsersRepository from './users.repository.ts';
import { Role } from '../../common/types/index.ts';

const UsersService = {
    async findAll(): Promise<PublicUser[]> {
        return await UsersRepository.findAll();
    },

    async findById(id: number): Promise<PublicUser | null> {
        return await UsersRepository.findById(id);
    },

    async changeRole(id: number, role: Role): Promise<PublicUser | null> {
        return await UsersRepository.changeRole(id, role);
    },

    async delete(id: number): Promise<boolean> {
        return await UsersRepository.delete(id);
    },
};

export default UsersService;
