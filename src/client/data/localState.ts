import { useCallback, useEffect, useRef, useState } from "react";
import type { StateSnapshot } from "../../server/storage/store.js";

export const browserOnly = import.meta.env.MODE === "pages";

export async function request<T>(url: string, options?: RequestInit): Promise<T> {
  if (browserOnly) {
    const { browserRequest } = await import("./browserState");
    return await browserRequest(url, options) as T;
  }
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new ApiError(data.error || "本地服务请求失败。", response.status);
  return data;
}

class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export function json(method: string, body?: unknown, revision?: string): RequestInit {
  return { method, headers: {
    ...(body !== undefined && { "Content-Type": "application/json" }),
    ...(revision && { "If-Match": revision }),
  }, ...(body !== undefined && { body: JSON.stringify(body) }) };
}

export function useLocalState() {
  const [state, setState] = useState<StateSnapshot>();
  const [problem, setProblem] = useState<string | null>(null);
  const pending = useRef(false);
  const sequence = useRef(0);

  const refresh = useCallback(async () => {
    if (pending.current) return false;
    const token = ++sequence.current;
    try {
      const next = await request<StateSnapshot>("/api/state");
      if (token !== sequence.current) return false;
      setState(next);
      setProblem(null);
      return true;
    } catch {
      if (token === sequence.current) setProblem(browserOnly ? "无法打开浏览器档案，请检查网络与网站存储权限。" : "无法连接本地档案服务。");
      return false;
    }
  }, []);

  useEffect(() => {
    const sync = () => { if (document.visibilityState === "visible") void refresh(); };
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    const timer = browserOnly ? undefined : window.setInterval(sync, 3500);
    if (browserOnly) window.addEventListener("storage", sync);
    return () => {
      ++sequence.current;
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(timer);
      window.removeEventListener("storage", sync);
    };
  }, [refresh]);

  async function run(task: () => Promise<StateSnapshot>) {
    if (pending.current) throw new Error("上一项操作正在保存，请稍后重试。");
    pending.current = true;
    ++sequence.current;
    try {
      setState(await task());
      setProblem(null);
    } catch (error) {
      pending.current = false;
      if (error instanceof ApiError && error.status === 409) await refresh();
      throw error;
    } finally {
      pending.current = false;
    }
  }

  return { state, problem, refresh, run };
}
