const esbuild = require('esbuild');
const path = require('path');

const watchMode = process.argv.includes('--watch');

async function run() {
  const ctx = await esbuild.context({
    entryPoints: [path.join(__dirname, 'src', 'extension.ts')],
    bundle: true,
    outfile: path.join(__dirname, 'dist', 'extension.js'),
    external: ['vscode'],
    format: 'cjs',
    platform: 'node',
    target: 'node16',
    sourcemap: true,
    logLevel: 'info',
  });

  if (watchMode) {
    console.log('Watching for changes in extension/server...');
    await ctx.watch();
  } else {
    await ctx.rebuild();
    await ctx.dispose();
    console.log('Extension backend built successfully!');
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
