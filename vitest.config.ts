import { defineConfig } from 'vitest/config';
import ts from 'typescript';

export default defineConfig({
  esbuild: false,
  resolve: { preserveSymlinks: true },
  plugins: [{
    name: 'typescript-test-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('.ts') || id.includes('/node_modules/')) return;
      const result = ts.transpileModule(code, { fileName: id, compilerOptions: {
        module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023, sourceMap: true,
      } });
      return { code: result.outputText, map: result.sourceMapText };
    },
  }],
  test: { environment: 'node', testTimeout: 30_000 },
});
