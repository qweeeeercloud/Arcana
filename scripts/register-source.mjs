import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';

// Node 24 strips types when running sources. Published JS still uses the same ESM specifiers.
const sourceScope = new URL('../src/', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL && specifier.startsWith('.')) {
      const target = new URL(specifier, context.parentURL);
      if (target.href.startsWith(sourceScope)) {
        const source = new URL(target.href.replace(/(?:\.js)?$/u, '.ts'));
        if (existsSync(source)) return next(source.href, context);
      }
    }
    return next(specifier, context);
  },
});
