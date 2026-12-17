import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
await build({
  entryPoints: ['src/app.js'],
  outfile: 'viewer.js',
  format: 'esm',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  target: 'es2020',
  logLevel: 'info',
});
const libraries = ['three', 'lucide', '@pixiv/three-vrm', '@pixiv/three-vrm-animation'];
writeFileSync(
  'licenses.txt',
  libraries
    .map((name) => name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
    .join('\n\n')
);
