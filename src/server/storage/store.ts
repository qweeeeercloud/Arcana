import { createHash } from 'node:crypto';
import { mkdir, open, rm, rmdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { initialState } from '../../client/data/seed.js';
import type { LibraryState } from '../../client/domain/types.js';
import type { PalaceState, VaultConfig } from '../../shared/types.js';
import { readJson, writeJson } from './atomicJson.js';

export const defaultVaultConfig: VaultConfig = {
  vaultPath: 'D:/obsidian/Literature',
  notesDir: '12_learning/记忆殿堂',
  imagesDir: '90_assets/记忆殿堂',
  spacedRepetitionTag: 'flashcards/记忆殿堂',
  spacedRepetitionEnabled: true,
};

interface Collection { library: LibraryState; palace: PalaceState }
const revision = (value: unknown) => '"' + createHash('sha256').update(JSON.stringify(value)).digest('hex') + '"';

export class PalaceError extends Error {
  readonly status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

export function requireRevision(received: string | undefined, expected: string) {
  if (!received) throw new PalaceError(428, '请先同步本地档案。');
  if (received !== expected) throw new PalaceError(409, '其他窗口或 M 先生已更新档案。已请求同步，请重试本次操作。');
}

export class PalaceDataStore {
  readonly dataDir: string;
  constructor(dataDir = 'data') { this.dataDir = resolve(dataDir); }
  path(...parts: string[]) { return join(this.dataDir, ...parts); }

  private async exclusive<T>(task: () => Promise<T>): Promise<T> {
    await mkdir(this.dataDir, { recursive: true });
    const lock = this.path('.palace-lock');
    const deadline = Date.now() + 30_000;
    while (true) {
      try {
        await mkdir(lock);
        break;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        if (Date.now() >= deadline) throw new PalaceError(503, '本地档案正忙。若进程异常退出，请关闭页面服务与 CLI 后检查 .palace-lock。');
        await setTimeout(35);
      }
    }
    try {
      const owner = await open(join(lock, 'owner'), 'w');
      try { await owner.writeFile(String(process.pid)); }
      finally { await owner.close(); }
      const journalPath = this.path('.palace-transaction.json');
      const journal = await readJson<Collection | null>(journalPath, null);
      if (journal) {
        await this.writeCollection(journal);
        await rm(journalPath);
      }
      return await task();
    } finally {
      await rm(join(lock, 'owner'), { force: true });
      await rmdir(lock);
    }
  }

  private async writeCollection(data: Collection) {
    await writeJson(this.path('library.json'), data.library);
    await writeJson(this.path('palace.json'), data.palace);
  }

  private async readCollection(): Promise<Collection> {
    return {
      library: await readJson<LibraryState>(this.path('library.json'), structuredClone({ ...initialState, version: 2 })),
      palace: await readJson(this.path('palace.json'), { spaces: [], batches: [] }),
    };
  }

  private getConfig() { return readJson(this.path('vault-config.json'), defaultVaultConfig); }

  private async snapshot({ library, palace }: Collection) {
    return { library, palace, vaultConfig: await this.getConfig(),
      libraryRevision: revision(library), palaceRevision: revision(palace) };
  }

  state() { return this.exclusive(async () => this.snapshot(await this.readCollection())); }

  change(task: (state: StateSnapshot) => void | Promise<void>) {
    return this.exclusive(async () => {
      const state = await this.snapshot(await this.readCollection());
      await task(state);
      const libraryChanged = revision(state.library) !== state.libraryRevision;
      const palaceChanged = revision(state.palace) !== state.palaceRevision;
      if (libraryChanged && palaceChanged) {
        const journalPath = this.path('.palace-transaction.json');
        const data = { library: state.library, palace: state.palace };
        await writeJson(journalPath, data);
        await this.writeCollection(data);
        await rm(journalPath);
      } else if (libraryChanged) await writeJson(this.path('library.json'), state.library);
      else if (palaceChanged) await writeJson(this.path('palace.json'), state.palace);
      return this.snapshot(state);
    });
  }

  setConfig(config: VaultConfig) {
    return this.exclusive(async () => {
      await writeJson(this.path('vault-config.json'), config);
      return this.snapshot(await this.readCollection());
    });
  }
}

export type StateSnapshot = Awaited<ReturnType<PalaceDataStore['state']>>;
