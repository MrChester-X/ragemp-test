import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverPath = process.env.RAGEMP_SERVER_PATH;
const outDir = serverPath ? path.resolve(serverPath) : path.join(root, 'dist');

/** @type {import('esbuild').BuildOptions} */
const common = { bundle: true, charset: 'utf8', logLevel: 'info' };

/** @type {import('esbuild').BuildOptions[]} */
const targets = [
  {
    ...common,
    entryPoints: [path.join(root, 'src/server/index.ts')],
    outfile: path.join(outDir, 'packages/delivery/index.js'),
    platform: 'node',
    format: 'cjs',
    target: 'node14',
  },
  {
    ...common,
    entryPoints: [path.join(root, 'src/client/index.ts')],
    outfile: path.join(outDir, 'client_packages/index.js'),
    platform: 'neutral',
    format: 'iife',
    target: 'es2020',
  },
];

if (!serverPath) {
  await mkdir(outDir, { recursive: true });
  await copyFile(path.join(root, 'server/conf.json'), path.join(outDir, 'conf.json'));
}

if (process.argv.includes('--watch')) {
  for (const options of targets) {
    const context = await esbuild.context(options);
    await context.watch();
  }
} else {
  await Promise.all(targets.map((options) => esbuild.build(options)));
}
