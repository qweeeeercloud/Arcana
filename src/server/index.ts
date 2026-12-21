import { createApp } from './app.js';

const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 3188);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT 必须在 1–65535 之间。');
const server = createApp({ dataDir: process.env.PALACE_DATA_DIR }).listen(port, host, () => {
  console.log(`ARCANA × 记忆殿堂 · http://${host}:${port}`);
});
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => server.close());
server.on('error', (error: NodeJS.ErrnoException) => {
  console.error(error.code === 'EADDRINUSE' ? `端口 ${port} 正在使用。` : error.message);
  process.exitCode = 1;
});
