// Runs the Next.js CLI after loading .env, so PORT and NEXT_PUBLIC_* come from one file for dev, build and start.
// Variables already set in the environment (docker compose, CI) are not overwritten.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';

if (existsSync('.env')) process.loadEnvFile('.env');

const nextBin = createRequire(import.meta.url).resolve('next/dist/bin/next');
const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], { stdio: 'inherit', env: process.env });
child.on('exit', (code) => process.exit(code ?? 1));
