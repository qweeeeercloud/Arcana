import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import multer from 'multer';
import { PalaceDataStore, PalaceError } from './storage/store.js';
import { maxImageSize } from './services/imageService.js';
import { buildSessionZipBuffer, previewSessionArchive, validateVault } from './services/obsidianExporter.js';
import { archiveBatch, changeAnchor, deleteBatch, getBatch, parseVaultConfig, replaceLibrary, replaceSpaces, uploadPhoto, upsertBatch } from './services/palace.js';

export function createApp(options: { dataDir?: string; publicDir?: string; clientDir?: string } = {}) {
  const store = new PalaceDataStore(options.dataDir);
  const app = express();
  const upload = multer({ limits: { fileSize: maxImageSize, files: 1 } }).single('image');
  app.disable('x-powered-by');
  app.use((_req, res, next) => { res.setHeader('X-Content-Type-Options', 'nosniff'); next(); });
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    const origin = req.get('origin');
    if (!/^(?:localhost|127\.0\.0\.1|\[::1\])$/iu.test(req.hostname) ||
        req.get('sec-fetch-site') === 'cross-site' ||
        (origin && !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/iu.test(origin))) {
      next(new PalaceError(403, '请从本机殿堂页面使用此接口。'));
    } else next();
  });
  app.use('/api', express.json({ limit: '10mb' }));
  app.get('/api/health', (_req, res) => { res.json({ ok: true }); });
  app.get('/api/state', async (_req, res) => { res.json(await store.state()); });
  app.put('/api/library', async (req, res) => { res.json(await replaceLibrary(store, req.body, req.get('If-Match'))); });
  app.put('/api/palace/spaces', async (req, res) => { res.json(await replaceSpaces(store, req.body, req.get('If-Match'))); });
  app.post('/api/palace/spaces/:spaceId/photo', upload, async (req, res) => {
    res.json(await uploadPhoto(store, req.params.spaceId, undefined, req.file?.buffer));
  });
  app.post('/api/palace/spaces/:spaceId/loci/:locusId/photo', upload, async (req, res) => {
    res.json(await uploadPhoto(store, req.params.spaceId, req.params.locusId, req.file?.buffer));
  });
  app.post('/api/palace/batches', async (req, res) => { res.json(await upsertBatch(store, req.body)); });
  app.delete('/api/palace/batches/:batchId', async (req, res) => {
    res.json(await deleteBatch(store, req.params.batchId, req.query.clearAnchors === 'true', req.get('If-Match')));
  });
  app.put('/api/library/:cardId/anchors/:anchorId', async (req, res) => {
    res.json(await changeAnchor(store, req.params.cardId, req.params.anchorId, req.body ?? null, req.get('If-Match')));
  });
  app.delete('/api/library/:cardId/anchors/:anchorId', async (req, res) => {
    res.json(await changeAnchor(store, req.params.cardId, req.params.anchorId, undefined, req.get('If-Match')));
  });
  app.put('/api/vault-config', async (req, res) => {
    const config = parseVaultConfig(req.body);
    await validateVault(config).catch(error => { throw new PalaceError(400, error.message); });
    res.json(await store.setConfig(config));
  });
  app.get('/api/archive/:batchId/preview', async (req, res) => {
    const state = await store.state();
    res.json(previewSessionArchive(getBatch(state, req.params.batchId), state.vaultConfig));
  });
  app.post('/api/archive/:batchId/vault', async (req, res) => {
    const record = await archiveBatch(store, req.params.batchId).catch(error => {
      throw error instanceof PalaceError ? error : new PalaceError(400, error.message);
    });
    res.json(record);
  });
  app.get('/api/archive/:batchId/zip', async (req, res) => {
    const state = await store.state();
    const batch = getBatch(state, req.params.batchId);
    const zip = await buildSessionZipBuffer(batch, state.vaultConfig, store);
    res.attachment(batch.id + '.zip').send(zip);
  });
  app.use('/api', (_req, res) => { res.status(404).json({ error: '没有找到这个接口。' }); });
  app.use('/assets', express.static(store.path('assets'), { index: false, redirect: false }));
  app.use(express.static(resolve(options.publicDir ?? 'public')));
  const client = resolve(options.clientDir ?? 'dist/client');
  if (existsSync(resolve(client, 'index.html'))) {
    app.use(express.static(client));
    app.get('/{*path}', (req, res, next) => {
      if (/^\/assets(?:\/|$)/iu.test(req.path) || !req.accepts('html') || /\.[^/]+$/u.test(req.path)) { next(); return; }
      res.sendFile(resolve(client, 'index.html'));
    });
  }
  const handleError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) { next(error); return; }
    if (error instanceof PalaceError) { res.status(error.status).json({ error: error.message }); return; }
    if (error instanceof multer.MulterError || error.status === 413) {
      const limited = error.code === 'LIMIT_FILE_SIZE' || error.status === 413;
      res.status(limited ? 413 : 400).json({ error: limited ? '文件超过 10 MB。' : '每次请通过 image 字段上传一张图片。' });
      return;
    }
    if (error.status === 400) { res.status(400).json({ error: '请求格式无效。' }); return; }
    console.error('Palace request failed', error);
    res.status(500).json({ error: '本地档案操作失败。' });
  };
  app.use(handleError);
  return app;
}
