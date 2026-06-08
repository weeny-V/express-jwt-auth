const PublicRepository = {
    async getNews(): Promise<string> {
        const promise = new Promise<string>((resolve, reject) => {
            resolve('Public content');
        });
        return await promise;
    },
};

export default PublicRepository;
