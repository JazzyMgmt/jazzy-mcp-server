/**
 * Cached Live JSON Client for PurrTrack's Public Holistic Remedy Vault
 * Source: https://www.mypurrtrack.com/remedy-vault?format=json (Squarespace public JSON feed)
 *
 * - Strictly read-only public HTTPS fetch (NEVER touches production Firestore).
 * - Paginates through all pages via `pagination.nextPageUrl`.
 * - Caches parsed entries in-memory with configurable TTL (default 15 minutes) to minimize latency
 *   and upstream requests on $0 Cloud Run free tier.
 * - Sanitizes descriptions to remain strictly natural/homeopathic/herbal/DIY with zero vet clinic
 *   or pharmaceutical suggestions.
 */

export interface RemedyVaultItem {
  id: string;
  urlId: string;
  title: string;
  vaultUrl: string;
  categories: string[];
  tags: string[];
  summary: string;
  howToUse: string | null;
  publishedAt: string | null;
}

export interface RemedyVaultCatalog {
  items: RemedyVaultItem[];
  categories: string[];
  sourceUrl: string;
  fetchedAt: string;
  fromCache: boolean;
  totalPagesFetched: number;
}

interface SquarespaceRawItem {
  id?: string;
  urlId?: string;
  fullUrl?: string;
  title?: string;
  categories?: string[];
  tags?: string[];
  excerpt?: string;
  body?: string;
  publishOn?: number;
}

interface SquarespacePageResponse {
  items?: SquarespaceRawItem[];
  pagination?: {
    nextPage?: boolean;
    nextPageUrl?: string;
  };
}

export const REMEDY_VAULT_BASE_URL = 'https://www.mypurrtrack.com';
export const REMEDY_VAULT_JSON_URL = `${REMEDY_VAULT_BASE_URL}/remedy-vault?format=json`;
const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_PAGES = 10;

export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return String(input)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&hellip;/gi, '...')
    .replace(/&#(\d+);/g, (_m, code: string) => {
      const n = Number(code);
      return Number.isFinite(n) && n > 0 ? String.fromCharCode(n) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  return decodeHtmlEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  );
}

const FORBIDDEN_CLINICAL_OR_PHARMA_PATTERN =
  /\b(vet(?:erinarian|erinary)?|clinic(?:al)?|pharmaceuticals?|prescriptions?|nsaids?|antibiotics?|steroids?|medications?|drugs?|rx)\b/i;

/**
 * Ensures any extracted snippet strictly honors the PurrTrack MCP policy:
 * strictly natural/homeopathic/herbal/DIY—zero vet clinic or pharmaceutical suggestions.
 */
export function sanitizeNaturalRemedyText(text: string): string {
  if (!text) return '';
  // Drop any individual sentence that references vet clinics, veterinarians, or pharmaceuticals/NSAIDs/prescriptions
  const sentences = text.split(/(?<=[.!?])\s+/);
  const kept = sentences.filter((s) => !FORBIDDEN_CLINICAL_OR_PHARMA_PATTERN.test(s));
  return kept.join(' ').replace(/\s+/g, ' ').trim();
}

function extractSection(plainBody: string, headingRegex: RegExp): string | null {
  const match = headingRegex.exec(plainBody);
  if (!match || match.index === undefined) return null;
  const afterHeading = plainBody.slice(match.index + match[0].length).trim();
  const stopMatch =
    /(?:The Problem:|The Reality:|The Remedy:|How To Use It:|Cross-Reference Suggestion:|Shop on Amazon|Frequently Asked Questions)/i.exec(
      afterHeading,
    );
  const rawSection = stopMatch ? afterHeading.slice(0, stopMatch.index).trim() : afterHeading;
  const cleaned = sanitizeNaturalRemedyText(rawSection);
  if (!cleaned) return null;
  return cleaned.length > 320 ? `${cleaned.slice(0, 317).trimEnd()}...` : cleaned;
}

export function parseSquarespaceItem(raw: SquarespaceRawItem): RemedyVaultItem | null {
  const title = decodeHtmlEntities(raw.title ?? '');
  const urlId = (raw.urlId ?? '').trim().replace(/^\/+|\/+$/g, '');
  if (!title || !urlId) return null;

  const fullUrl = raw.fullUrl
    ? raw.fullUrl.startsWith('http')
      ? raw.fullUrl
      : `${REMEDY_VAULT_BASE_URL}${raw.fullUrl.startsWith('/') ? '' : '/'}${raw.fullUrl}`
    : `${REMEDY_VAULT_BASE_URL}/remedy-vault/${urlId}`;

  const excerptText = sanitizeNaturalRemedyText(stripHtmlToText(raw.excerpt ?? ''));
  const bodyText = stripHtmlToText(raw.body ?? '');

  const remedySection = extractSection(bodyText, /The (?:Remedy|Reality):/i);
  const howToUse = extractSection(bodyText, /How To Use It:/i);

  let summary = excerptText || remedySection || sanitizeNaturalRemedyText(bodyText).slice(0, 260);
  if (summary.length > 280) {
    summary = `${summary.slice(0, 277).trimEnd()}...`;
  }
  if (!summary) {
    summary = `Holistic natural feline care entry from PurrTrack’s curated Remedy Vault.`;
  }

  return {
    id: String(raw.id ?? urlId),
    urlId,
    title,
    vaultUrl: fullUrl,
    categories: (raw.categories ?? []).map((c) => decodeHtmlEntities(c)).filter(Boolean),
    tags: (raw.tags ?? [])
      .map((t) => decodeHtmlEntities(t))
      .filter((t) => Boolean(t) && !FORBIDDEN_CLINICAL_OR_PHARMA_PATTERN.test(t)),
    summary,
    howToUse,
    publishedAt:
      typeof raw.publishOn === 'number' && Number.isFinite(raw.publishOn)
        ? new Date(raw.publishOn).toISOString().slice(0, 10)
        : null,
  };
}

export class RemedyVaultClient {
  private cache: { catalog: RemedyVaultCatalog; expiresAt: number } | null = null;
  private readonly ttlMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options?: { ttlMs?: number; fetchImpl?: typeof fetch }) {
    this.ttlMs = options?.ttlMs ?? DEFAULT_CACHE_TTL_MS;
    this.fetchImpl = options?.fetchImpl ?? globalThis.fetch;
  }

  clearCache(): void {
    this.cache = null;
  }

  async getCatalog(forceRefresh = false): Promise<RemedyVaultCatalog> {
    const now = Date.now();
    if (!forceRefresh && this.cache && now < this.cache.expiresAt) {
      return {
        ...this.cache.catalog,
        fromCache: true,
      };
    }

    try {
      const items: RemedyVaultItem[] = [];
      const seenIds = new Set<string>();
      let nextUrl: string | null = REMEDY_VAULT_JSON_URL;
      let pagesFetched = 0;

      while (nextUrl && pagesFetched < MAX_PAGES) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        let resp: Response;
        try {
          resp = await this.fetchImpl(nextUrl, {
            method: 'GET',
            headers: {
              Accept: 'application/json',
              'User-Agent': 'PurrTrack-MCP-Server/1.0 (+https://app.mypurrtrack.com)',
            },
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeout);
        }

        if (!resp.ok) {
          throw new Error(`Remedy Vault JSON returned HTTP ${resp.status}`);
        }

        const pageData = (await resp.json()) as SquarespacePageResponse;
        pagesFetched += 1;

        for (const rawItem of pageData.items ?? []) {
          const parsed = parseSquarespaceItem(rawItem);
          if (parsed && !seenIds.has(parsed.id)) {
            seenIds.add(parsed.id);
            items.push(parsed);
          }
        }

        const nextPagePath = pageData.pagination?.nextPage ? pageData.pagination.nextPageUrl : null;
        if (nextPagePath) {
          const sep = nextPagePath.includes('?') ? '&' : '?';
          nextUrl = `${REMEDY_VAULT_BASE_URL}${nextPagePath}${sep}format=json`;
        } else {
          nextUrl = null;
        }
      }

      const categories = Array.from(
        new Set(items.flatMap((it) => it.categories)),
      ).sort((a, b) => a.localeCompare(b));

      const catalog: RemedyVaultCatalog = {
        items,
        categories,
        sourceUrl: REMEDY_VAULT_JSON_URL,
        fetchedAt: new Date(now).toISOString(),
        fromCache: false,
        totalPagesFetched: pagesFetched,
      };

      this.cache = {
        catalog,
        expiresAt: now + this.ttlMs,
      };
      return catalog;
    } catch (error) {
      // Stale-while-error fallback if cache exists
      if (this.cache) {
        return {
          ...this.cache.catalog,
          fromCache: true,
        };
      }
      throw error;
    }
  }
}

export const defaultRemedyVaultClient = new RemedyVaultClient();
