const AdminRepository = {
    async getStats(): Promise<string> {
        const result = new Promise<string>((resolve, reject) => {
            resolve('This is stats content');
        });
        return await result;
    },
};

export default AdminRepository;
