import axios, { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

let inMemoryAuthToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

const network = axios.getAdapter(['xhr', 'fetch']);

/** Asks once whether the full HealthLens server is running behind this website. */
let serverCheck: Promise<boolean> | null = null;
export function hasServer(): Promise<boolean> {
  serverCheck ??= (async () => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 5000);
    try {
      const res = await fetch('/api/health', { signal: stop.signal });
      return res.ok && (await res.json())?.ok === true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  })();
  return serverCheck;
}

export interface AiSearch {
  terms: string[];
}

/** The AI helper needs GEMINI_API_KEY on the host. Returns null whenever it is not available. */
export async function askAi<T>(payload: Record<string, unknown>): Promise<T | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 20000);
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: stop.signal,
    });
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let aiCheck: Promise<boolean> | null = null;
export function hasAi(): Promise<boolean> {
  aiCheck ??= fetch('/api/ai')
    .then(async (r) => r.ok && (await r.json())?.enabled === true)
    .catch(() => false);
  return aiCheck;
}

async function fromLibrary(config: InternalAxiosRequestConfig): Promise<AxiosResponse | null> {
  const { answerLocally } = await import('./localLibrary');
  const body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : (config.data ?? {});
  const reply = answerLocally((config.method ?? 'get').toLowerCase(), config.url ?? '', config.params, body);
  if (!reply) return null;
  const response = { ...reply, statusText: '', headers: {}, config } as AxiosResponse;
  if (reply.status >= 400) throw new AxiosError('Not found', 'ERR_BAD_REQUEST', config, null, response);
  return response;
}

const adapter: AxiosAdapter = async (config) => {
  const isGet = (config.method ?? 'get').toLowerCase() === 'get';
  if (await hasServer()) {
    try {
      return await network(config);
    } catch (err) {
      // Keep reading guides if the server drops out. Requests that send data must not switch, because ids can differ.
      const status = (err as AxiosError).response?.status;
      if (axios.isCancel(err) || !isGet || (status && status < 500)) throw err;
      const local = await fromLibrary(config);
      if (local) return local;
      throw err;
    }
  }
  if (config.url === '/assistant/ask') {
    const { question, history, contextTitle } = JSON.parse(String(config.data));
    const ai = (await hasAi()) ? await askAi<{ reply?: string }>({ task: 'ask', question, history, contextTitle }) : null;
    if (ai?.reply) return { status: 200, statusText: '', headers: {}, config, data: { available: true, mode: 'ai', reply: ai.reply } };
  }
  const local = await fromLibrary(config);
  if (local) return local;
  const data = { error: 'Accounts, saved items and messages need the HealthLens server, which is not connected yet. Search, guides and first aid all work without it.' };
  throw new AxiosError('Server not connected', 'ERR_BAD_RESPONSE', config, null, { status: 503, statusText: '', headers: {}, config, data });
};

export const api = axios.create({
  baseURL: '/api',
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
  adapter,
});

api.interceptors.request.use((config) => {
  if (inMemoryAuthToken) {
    config.headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }
  return config;
});

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const serverMsg = error.response?.data?.error || error.response?.data?.message;
    if (typeof serverMsg === 'string' && serverMsg.trim()) {
      return serverMsg;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
