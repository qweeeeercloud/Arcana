import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import ts from 'typescript';

const backend = 'http://127.0.0.1:' + (process.env.PORT ?? '3188');

// Build app modules in-process so the Windows build also works when child-process pipes are unavailable.
const productionTypeScript: Plugin = {
  name: 'palace-typescript',
  apply: 'build',
  enforce: 'pre',
  transform(code, id) {
    if (/[/\\]node_modules[/\\](?:react|react-dom|scheduler|lucide-react)[/\\]/u.test(id) &&
        code.includes('process.env.NODE_ENV')) {
      return code.replaceAll('process.env.NODE_ENV', '"production"');
    }
    if (!/[/\\]src[/\\].*\.tsx?$/u.test(id) || id.includes('node_modules')) return;
    const result = ts.transpileModule(code, {
      fileName: id,
      compilerOptions: {
        target: ts.ScriptTarget.ES2023,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.ReactJSX,
        sourceMap: true,
      },
    });
    return { code: result.outputText, map: result.sourceMapText };
  },
};

export default defineConfig(({ command, mode }) => ({
  plugins: [command === 'serve' ? react() : productionTypeScript, mode === 'pages' && {
    name: 'arcana-pages-art',
    // Vite prefixes HTML and CSS URLs, but not string literals inside the client.
    renderChunk(code) {
      return code.replace(/(["'`])\/(art\/|sfx\/|pixel-a\.svg|archive-chest\.svg)/g, '$1/Arcana/$2');
    },
  }],
  esbuild: command === 'build' ? false : undefined,
  keepProcessEnv: command === 'build',
  resolve: { preserveSymlinks: true },
  server: { proxy: { '/api': backend, '/assets': backend } },
  build: { outDir: 'dist/client', target: 'esnext', minify: false, cssMinify: 'lightningcss' },
}));
