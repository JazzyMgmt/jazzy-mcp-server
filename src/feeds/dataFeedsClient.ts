/**
 * Stateless, read-only HTTP client for the 7 live Jazzy Management LLC data feeds
 * hosted at https://jazzymgmt-feeds.cloud.run.
 *
 * Design guardrails:
 *  - Strictly read-only public data queries + deterministic stateless CSV math.
 *  - Zero database writes; zero PurrTrack brand commingling.
 *  - Conservative MCP preview caps protect $0 free-tier compute while every
 *    response links developers & AI agents to paid API.market / Apify / Postman pages.
 */

export const DEFAULT_DATA_FEEDS_BASE_URL =
  process.env.DATA_FEEDS_BASE_URL?.trim() || 'https://jazzymgmt-feeds.cloud.run';

export const JAZZY_DATA_API_LINKS = {
  apiMarketStore: 'https://api.market/store/jazzymgmt',
  apifyStore: 'https://apify.com/jazzymgmt',
  postmanNetwork: 'https://www.postman.com/jazzymgmtllc',
  softwarePortfolio: 'https://jazzymgmt.com/software-portfolio',
  contactEmail: 'info@jazzymgmt.com',
} as const;

export interface FeedMarketplaceLinks {
  readonly brand: 'Jazzy Management LLC';
  readonly apiMarketUrl: string;
  readonly apifyStoreUrl: string;
  readonly postmanCollectionUrl: string;
  readonly portfolioUrl: string;
  readonly contactEmail: 'info@jazzymgmt.com';
  readonly fullVolumeNote: string;
}

export function buildFeedLinks(apiMarketSlug: string, apifyActorSlug: string): FeedMarketplaceLinks {
  return {
    brand: 'Jazzy Management LLC',
    apiMarketUrl: `${JAZZY_DATA_API_LINKS.apiMarketStore}/${apiMarketSlug}`,
    apifyStoreUrl: `${JAZZY_DATA_API_LINKS.apifyStore}/${apifyActorSlug}`,
    postmanCollectionUrl: JAZZY_DATA_API_LINKS.postmanNetwork,
    portfolioUrl: JAZZY_DATA_API_LINKS.softwarePortfolio,
    contactEmail: JAZZY_DATA_API_LINKS.contactEmail,
    fullVolumeNote:
      'MCP responses return fast preview slices. For higher monthly quotas, pay-as-you-go API keys, or scheduled bulk cloud runs, subscribe on API.market or Apify Store.',
  };
}

export interface DataFeedsClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class DataFeedsClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options?: DataFeedsClientOptions) {
    this.baseUrl = (options?.baseUrl ?? DEFAULT_DATA_FEEDS_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = options?.timeoutMs ?? 15_000;
    this.fetchImpl = options?.fetchImpl ?? fetch;
  }

  async getJson(path: string, params: Record<string, string | number | boolean | undefined>): Promise<unknown> {
    const url = new URL(`${this.baseUrl}${path}`);
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === '') continue;
      url.searchParams.set(key, String(value));
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const resp = await this.fetchImpl(url.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      const text = await resp.text();
      let parsed: unknown;
      try {
        parsed = text ? JSON.parse(text) : {};
      } catch {
        parsed = { rawText: text.slice(0, 500) };
      }
      if (!resp.ok) {
        const errMsg =
          typeof parsed === 'object' && parsed !== null && 'error' in parsed
            ? String((parsed as { error: unknown }).error)
            : `Upstream feed returned HTTP ${resp.status}`;
        throw new Error(errMsg);
      }
      return parsed;
    } finally {
      clearTimeout(timer);
    }
  }

  async postJson(path: string, body: Record<string, unknown>): Promise<unknown> {
    const url = `${this.baseUrl}${path}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const resp = await this.fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await resp.text();
      let parsed: unknown;
      try {
        parsed = text ? JSON.parse(text) : {};
      } catch {
        parsed = { rawText: text.slice(0, 500) };
      }
      if (!resp.ok) {
        const errMsg =
          typeof parsed === 'object' && parsed !== null && 'error' in parsed
            ? String((parsed as { error: unknown }).error)
            : `Upstream feed returned HTTP ${resp.status}`;
        throw new Error(errMsg);
      }
      return parsed;
    } finally {
      clearTimeout(timer);
    }
  }
}

export const defaultDataFeedsClient = new DataFeedsClient();
