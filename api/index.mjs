// Vercel entry point: runs the existing Express API as one serverless function.
import { createApp } from "../server/dist/app.js";
import { loadConfig } from "../server/dist/config.js";
import { initStore } from "../server/dist/store/index.js";

const config = loadConfig();
const store = await initStore(config);

export default createApp(store, config);
