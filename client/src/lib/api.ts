import type {
  CategorySlug, Contact, ContactRole, Course, Faq, HelpCategory, RecommendationResult, ServerConfig, SupportType,
} from './types';

const BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '') + '/api';

/** An error with a message that is safe and friendly to show to students. */
export class ApiError extends Error {
  constructor(
    message: string,
    public kind: 'network' | 'timeout' | 'not-found' | 'invalid' | 'server',
    public status?: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}, timeoutMs = 10_000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const outerSignal = init.signal;
  outerSignal?.addEventListener('abort', () => controller.abort());
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...init,
      signal: controller.signal,
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
    });
  } catch (err) {
    if (outerSignal?.aborted) throw err;
    if (controller.signal.aborted) throw new ApiError('The server is taking too long to respond.', 'timeout');
    throw new ApiError('We could not reach the help directory. Check your connection and try again.', 'network');
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const message = body?.error?.message as string | undefined;
    if (res.status === 404) throw new ApiError(message ?? 'We could not find what you were looking for.', 'not-found', 404);
    if (res.status >= 400 && res.status < 500) throw new ApiError(message ?? 'Some information was not valid.', 'invalid', res.status);
    // Vite's proxy answers 5xx when the API process is not running.
    throw new ApiError('The help directory is not available right now. Please try again in a moment.', 'server', res.status);
  }
  return res.json() as Promise<T>;
}

const qs = (params: Record<string, string | undefined>) => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return s ? `?${s}` : '';
};

export interface ContactQuery { q?: string; category?: CategorySlug; department?: string; role?: ContactRole; course?: string }

export const api = {
  config: (signal?: AbortSignal) => request<ServerConfig>('/config', { signal }),
  categories: (signal?: AbortSignal) => request<{ data: HelpCategory[] }>('/categories', { signal }).then((r) => r.data),
  courses: (signal?: AbortSignal) => request<{ data: Course[] }>('/courses', { signal }).then((r) => r.data),
  contacts: (query: ContactQuery = {}, signal?: AbortSignal) =>
    request<{ data: Contact[] }>(`/contacts${qs({ ...query })}`, { signal }).then((r) => r.data),
  contact: (id: string, signal?: AbortSignal) =>
    request<{ data: Contact }>(`/contacts/${encodeURIComponent(id)}`, { signal }).then((r) => r.data),
  departments: (signal?: AbortSignal) => request<{ data: string[] }>('/departments', { signal }).then((r) => r.data),
  faqs: (signal?: AbortSignal) => request<{ data: Faq[] }>('/faqs', { signal }).then((r) => r.data),
  /** Only structured fields are sent — never the student's description or message. */
  recommend: (
    input: { category: CategorySlug; courseCode?: string; issueType?: string; supportType?: SupportType },
    signal?: AbortSignal,
  ) =>
    request<{ data: RecommendationResult }>('/recommendations', { method: 'POST', body: JSON.stringify(input), signal }).then(
      (r) => r.data,
    ),
  logRequest: (input: { category: CategorySlug; issueType?: string; supportType?: SupportType; contactId?: string }) =>
    request<{ data: { stored: boolean } }>('/requests', { method: 'POST', body: JSON.stringify(input) }),
};
