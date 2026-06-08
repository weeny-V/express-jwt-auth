const ModerationRepository = {
    async getReports(): Promise<string> {
        const result = new Promise<string>((resolve, reject) => {
            resolve('List of reports');
        });
        return await result;
    },
};

export default ModerationRepository;
