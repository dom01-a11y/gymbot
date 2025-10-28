import 'dotenv/config.js';
import { initSchema } from './modules/schema.js';
import { startWeb } from './modules/web.js';
import { startBot } from './modules/bot.js';
initSchema();
if (process.env.DISABLE_WEB !== 'true') await startWeb();
await startBot();
console.log('✅ FitnessBot started');