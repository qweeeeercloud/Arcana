import type { StateSnapshot } from "../../server/storage/store";
import { parseLibrary } from "./storage";

const key = "arcana.pages.v1";

async function readState(): Promise<StateSnapshot> {
  const stored = localStorage.getItem(key);
  if (stored) return JSON.parse(stored);
  const response = await fetch(import.meta.env.BASE_URL + "starter.json");
  if (!response.ok) throw new Error("无法加载示例档案。");
  const starter = await response.json();
  const state: StateSnapshot = {
    ...starter, libraryRevision: "initial", palaceRevision: "initial",
    vaultConfig: { vaultPath: "", notesDir: "", imagesDir: "", spacedRepetitionTag: "", spacedRepetitionEnabled: false },
  };
  const existing = localStorage.getItem(key);
  if (existing) return JSON.parse(existing);
  localStorage.setItem(key, JSON.stringify(state));
  return state;
}

export async function browserRequest(url: string, options?: RequestInit) {
  if (url === "/api/state") return readState();
  const save = async () => {
    const state = await readState();
    const library = url === "/api/library";
    if ((!library && url !== "/api/palace/spaces") || options?.method !== "PUT" || typeof options.body !== "string") {
      throw new Error("此操作需要电脑版。");
    }
    const revision = library ? "libraryRevision" : "palaceRevision";
    if (new Headers(options.headers).get("If-Match") !== state[revision]) {
      throw new Error("其他页面已更新档案，请刷新后重试。");
    }
    if (library) state.library = parseLibrary(options.body);
    else state.palace.spaces = JSON.parse(options.body);
    state[revision] = crypto.randomUUID();
    localStorage.setItem(key, JSON.stringify(state));
    return state;
  };
  return navigator.locks ? navigator.locks.request(key, save) : save();
}
