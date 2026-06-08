import AdminRepository from './admin.repository.ts';

const AdminService = {
    async getStats(): Promise<string> {
        return await AdminRepository.getStats();
    },
};

export default AdminService;
