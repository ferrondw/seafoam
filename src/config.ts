import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config();

interface Config {
    port: number;
    rootDir: string;
}

const config: Config = {
    port: Number(process.env.PORT) || 3000,
    rootDir: path.dirname(fileURLToPath(import.meta.url))
};

export default config;