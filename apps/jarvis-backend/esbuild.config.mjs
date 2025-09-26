// apps/jarvis-backend/esbuild.config.mjs

import { build } from 'esbuild';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const appRoot = __dirname;
const monorepoRoot = path.resolve(appRoot, '../../');

// Corrected entry point path:
const entryPointPath = path.resolve(appRoot, 'server.ts'); // <--- REMOVED 'src/'
console.log('Resolved entryPointPath:', entryPointPath); // For verification

build({
  entryPoints: [entryPointPath], // Use the corrected variable
  bundle: true,
  platform: 'node',
  outfile: path.resolve(appRoot, 'dist/server.js'),
  target: 'node20',
  format: 'esm',
  sourcemap: true,
  plugins: [
    {
      name: 'monorepo-resolver',
      setup(build) {
        build.onResolve({ filter: /^@repo\// }, async (args) => {
          const packageName = args.path.split('/')[1];
          const relativePath = args.path.split('/').slice(2).join('/');

          const packagePath = path.resolve(monorepoRoot, 'packages', packageName);
          
          let resolvedPath;
          if (relativePath) {
            resolvedPath = path.resolve(packagePath, 'dist', relativePath + '.js');
          } else {
            resolvedPath = path.resolve(packagePath, 'dist', 'index.js');
          }
          
          return { path: resolvedPath };
        });
      },
    },
  ],
  logLevel: 'info',
}).catch(() => process.exit(1));