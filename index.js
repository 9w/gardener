require('dotenv').config();
const gardenerBot = require("./gardener");

(async () => {
    try {
        // Validate required environment variables
        const requiredEnvVars = ['GITHUB_TOKEN', 'OWNER', 'REPO', 'APP_NAME'];
        const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

        if (missingVars.length > 0) {
            console.error('❌ Missing required environment variables:', missingVars.join(', '));
            console.error('Please set them in your .env file');
            process.exit(1);
        }

        const github_token = process.env.GITHUB_TOKEN;
        const owner = process.env.OWNER;
        const repo = process.env.REPO;
        const app_name = process.env.APP_NAME;
        const debug = process.env.DEBUG === 'gardener' || process.env.DEBUG === '*';

        console.log(`🌱 Starting gardener for ${owner}/${repo}...`);

        const gardener = new gardenerBot({
            github_token,
            owner,
            repo,
            app_name,
            debug
        });

        await gardener.run();

        console.log('✅ Gardener completed successfully!');
    } catch (error) {
        console.error('❌ Gardener failed:', error.message);
        if (process.env.DEBUG) {
            console.error(error.stack);
        }
        process.exit(1);
    }
})();