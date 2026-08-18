import type {
  Article,
  ContactMethod,
  Faq,
  OpeningHour,
  Resource,
  Service,
  SiteBootstrap,
  SiteSettings,
  TeamMember,
} from './types';

const BASE =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

/** Error carrying the field map the backend returns, so forms can highlight inputs. */
export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface RequestOptions extends RequestInit {
  /** Server components opt into caching; interactive views stay fresh. */
  revalidate?: number;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { revalidate, headers, ...rest } = options;

  const response = await fetch(`${BASE}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...(headers ?? {}) },
    ...(revalidate === undefined
      ? { cache: 'no-store' as const }
      : { next: { revalidate } }),
  });

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    let fieldErrors: Record<string, string> = {};
    try {
      const body = await response.json();
      message = body.message ?? message;
      fieldErrors = body.fieldErrors ?? {};
    } catch {
      /* response had no JSON body; keep the generic message */
    }
    throw new ApiError(message, response.status, fieldErrors);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function query(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, value);
  }
  const serialised = search.toString();
  return serialised ? `?${serialised}` : '';
}

/** Read helpers shared by server components. */
export const api = {
  bootstrap: () => apiFetch<SiteBootstrap>('/site/bootstrap'),
  settings: () => apiFetch<SiteSettings>('/settings'),
  hours: () => apiFetch<OpeningHour[]>('/hours'),
  services: (params: { search?: string; core?: string } = {}) =>
    apiFetch<Service[]>(`/services${query(params)}`),
  faqs: (params: { category?: string; search?: string } = {}) =>
    apiFetch<Faq[]>(`/faqs${query(params)}`),
  faqCategories: () => apiFetch<string[]>('/faqs/categories'),
  resources: (params: { category?: string; search?: string; featured?: string } = {}) =>
    apiFetch<Resource[]>(`/resources${query(params)}`),
  resourceCategories: () => apiFetch<string[]>('/resources/categories'),
  articles: () => apiFetch<Article[]>('/articles'),
  team: () => apiFetch<TeamMember[]>('/team'),
  contactMethods: () => apiFetch<ContactMethod[]>('/contact-methods'),
};
