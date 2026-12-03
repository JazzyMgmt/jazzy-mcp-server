import { describe, expect, it, vi } from 'vitest';
import {
  REMEDY_VAULT_CUSTOM_DOMAIN_FEED_URL,
  REMEDY_VAULT_FEED_URLS,
  REMEDY_VAULT_FIREBASE_FEED_URL,
  REMEDY_VAULT_LEGACY_JSON_URL,
  RemedyVaultClient,
  sanitizeNaturalRemedyText,
} from '../src/purrtrack/remedyVaultClient.js';
import { lookupRemedyVault } from '../src/purrtrack/remedyVaultLookup.js';

const MOCK_PAGE_1 = {
  items: [
    {
      id: 'item-1',
      urlId: 'slippery-elm-bark-powder',
      fullUrl: '/remedy-vault/slippery-elm-bark-powder',
      title: 'Organic Slippery Elm Bark Powder for Cats',
      categories: ['Digestion and Gut', 'First-Response Cabinet'],
      tags: ['slippery elm', 'nausea', 'vomiting', 'acid reflux', 'hairballs'],
      excerpt: '<p>Soothing herbal inner-bark mucilage that coats irritated feline stomachs naturally.</p>',
      body: '<p>The Remedy: Pure organic slippery elm bark powder coats the stomach lining gently. How To Use It: Mix 1/8 tsp with warm water into wet food.</p>',
      publishOn: 1780000000000,
    },
    {
      id: 'item-2',
      urlId: 'baking-soda-nausea-relief-cats',
      fullUrl: '/remedy-vault/baking-soda-nausea-relief-cats',
      title: 'Bob’s Red Mill Pure Baking Soda (Sodium Bicarbonate): Quick Nausea Relief',
      categories: ['First-Response Cabinet', 'Digestion and Gut'],
      tags: ['nausea relief', 'acid reflux', 'upset stomach'],
      excerpt: '',
      body: '<p>The Reality: Micro-pinch sodium bicarbonate supports renal uremic acid balance. How To Use It: Use only a tiny renal micro-pinch in wet food.</p>',
      publishOn: 1780000100000,
    },
    {
      id: 'item-3',
      urlId: 'trulysine-the-respiratory-and-immune-shield',
      fullUrl: '/remedy-vault/trulysine-the-respiratory-and-immune-shield',
      title: 'Pure L-Lysine Powder: Respiratory &amp; Immune Shield',
      categories: ['Respiratory Health', 'Immune Support'],
      tags: ['L-Lysine', 'sneezing', 'URI', 'watery eyes'],
      excerpt: '<p>Essential amino acid powder supporting feline respiratory resilience. Never rely on vet clinic antibiotics when natural daily shields help.</p>',
      body: '<p>How To Use It: Sprinkle 1/4 tsp daily into strong-smelling wet pate.</p>',
      publishOn: 1780000200000,
    },
  ],
  pagination: {
    nextPage: true,
    nextPageUrl: '/remedy-vault?offset=1780000200000',
  },
};

const MOCK_PAGE_2 = {
  items: [
    {
      id: 'item-4',
      urlId: 'marshmallow-root-powder',
      fullUrl: '/remedy-vault/marshmallow-root-powder',
      title: 'Organic Marshmallow Root Powder',
      categories: ['Digestion and Gut', 'Urinary Health'],
      tags: ['marshmallow root', 'constipation', 'bladder', 'soothing herb'],
      excerpt: '<p>Gentle mucilaginous herbal root that lubricates dry stool and soothes urinary walls.</p>',
      body: '<p>How To Use It: Whisk 1/8 tsp into warm broth before stirring into wet food.</p>',
      publishOn: 1780000300000,
    },
    {
      id: 'item-5',
      urlId: 'prana-pets-urinary-tract',
      fullUrl: '/remedy-vault/prana-pets-urinary-tract',
      title: 'Prana Pets Urinary Tract Support',
      categories: ['Urinary Health', 'Kidney and Liver'],
      tags: ['uti', 'urinary straining', 'bladder'],
      excerpt: '<p>Gentle herbal drops formulated to soothe irritated bladder walls naturally.</p>',
      body: '<p>How To Use It: Add drops to wet food or shared water fountain.</p>',
      publishOn: 1780000400000,
    },
  ],
  pagination: {
    nextPage: false,
  },
};

const MOCK_FIREBASE_FEED = {
  generatedAt: '2026-12-03T03:16:37.157Z',
  items: [
    ...MOCK_PAGE_1.items.map((it) => ({
      ...it,
      vaultUrl: `https://www.mypurrtrack.com${it.fullUrl}`,
    })),
    ...MOCK_PAGE_2.items.map((it) => ({
      ...it,
      vaultUrl: `https://www.mypurrtrack.com${it.fullUrl}`,
    })),
  ],
  pagination: {
    nextPage: false,
    pageSize: 5,
  },
};

function createMockFetch() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const payload = url.includes('offset=') ? MOCK_PAGE_2 : MOCK_PAGE_1;
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as unknown as typeof fetch;
}

describe('Brand B — Tool 9: PurrTrack Holistic Remedy Vault Symptom Lookup', () => {
  it('orders live feed candidates with custom domain feed.json, Firebase web.app feed.json, then legacy ?format=json', () => {
    expect(REMEDY_VAULT_FEED_URLS).toEqual([
      'https://www.mypurrtrack.com/remedy-vault/feed.json',
      'https://mypurrtrack-site.web.app/remedy-vault/feed.json',
      'https://www.mypurrtrack.com/remedy-vault?format=json',
    ]);
  });

  it('prefers custom domain feed.json directly once cut over (single request)', async () => {
    const requestedUrls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      requestedUrls.push(url);
      return new Response(JSON.stringify(MOCK_FIREBASE_FEED), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const client = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: mockFetch });
    const catalog = await client.getCatalog();

    expect(requestedUrls).toEqual([REMEDY_VAULT_CUSTOM_DOMAIN_FEED_URL]);
    expect(catalog.sourceUrl).toBe(REMEDY_VAULT_CUSTOM_DOMAIN_FEED_URL);
    expect(catalog.items).toHaveLength(5);
    expect(catalog.totalPagesFetched).toBe(1);
    expect(catalog.items[0].vaultUrl).toBe(
      'https://www.mypurrtrack.com/remedy-vault/slippery-elm-bark-powder',
    );
  });

  it('falls back to Firebase Hosting feed.json when custom domain feed.json returns 404 (pre-cutover)', async () => {
    const requestedUrls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      requestedUrls.push(url);
      if (url === REMEDY_VAULT_CUSTOM_DOMAIN_FEED_URL) {
        return new Response('<html>404 Not Found</html>', {
          status: 404,
          headers: { 'Content-Type': 'text/html' },
        });
      }
      if (url === REMEDY_VAULT_FIREBASE_FEED_URL) {
        return new Response(JSON.stringify(MOCK_FIREBASE_FEED), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('unexpected', { status: 500 });
    }) as unknown as typeof fetch;

    const client = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: mockFetch });
    const result = await lookupRemedyVault({ symptomQuery: 'sneezing' }, client);

    expect(requestedUrls).toEqual([
      REMEDY_VAULT_CUSTOM_DOMAIN_FEED_URL,
      REMEDY_VAULT_FIREBASE_FEED_URL,
    ]);
    expect(result.catalogMetadata.sourceUrl).toBe(REMEDY_VAULT_FIREBASE_FEED_URL);
    expect(result.catalogMetadata.totalVaultRemediesIndexed).toBe(5);
  });

  it('falls back to legacy Squarespace paginated ?format=json if both feed.json endpoints fail or return HTML', async () => {
    const requestedUrls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      requestedUrls.push(url);
      if (url === REMEDY_VAULT_CUSTOM_DOMAIN_FEED_URL) {
        return new Response('<html>SPA fallback</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        });
      }
      if (url === REMEDY_VAULT_FIREBASE_FEED_URL) {
        return new Response('Service Unavailable', { status: 503 });
      }
      const payload = url.includes('offset=') ? MOCK_PAGE_2 : MOCK_PAGE_1;
      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const client = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: mockFetch });
    const catalog = await client.getCatalog();

    expect(requestedUrls).toEqual([
      REMEDY_VAULT_CUSTOM_DOMAIN_FEED_URL,
      REMEDY_VAULT_FIREBASE_FEED_URL,
      REMEDY_VAULT_LEGACY_JSON_URL,
      'https://www.mypurrtrack.com/remedy-vault?offset=1780000200000&format=json',
    ]);
    expect(catalog.sourceUrl).toBe(REMEDY_VAULT_LEGACY_JSON_URL);
    expect(catalog.items).toHaveLength(5);
    expect(catalog.totalPagesFetched).toBe(2);
  });

  it('returns stale cached catalog when all sources fail on refresh, and throws if no cache exists', async () => {
    let failAll = false;
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      if (failAll) {
        return new Response('Down', { status: 503 });
      }
      const url = String(input);
      if (url === REMEDY_VAULT_FIREBASE_FEED_URL) {
        return new Response(JSON.stringify(MOCK_FIREBASE_FEED), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('Not Found', { status: 404 });
    }) as unknown as typeof fetch;

    const client = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: mockFetch });
    const initial = await client.getCatalog();
    expect(initial.fromCache).toBe(false);
    expect(initial.items).toHaveLength(5);

    failAll = true;
    const stale = await client.getCatalog(true);
    expect(stale.fromCache).toBe(true);
    expect(stale.items).toHaveLength(5);

    const coldClient = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: mockFetch });
    await expect(coldClient.getCatalog()).rejects.toThrow(/All Remedy Vault JSON sources failed/);
  });

  it('paginates live JSON, caches reads within TTL, and enforces strict natural-only text sanitization', async () => {
    const mockFetch = createMockFetch();
    const client = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: mockFetch });

    const first = await lookupRemedyVault({ symptomQuery: 'sneezing runny nose' }, client);
    expect(first.catalogMetadata.totalVaultRemediesIndexed).toBe(5);
    expect(first.catalogMetadata.cachedRead).toBe(false);
    expect(mockFetch).toHaveBeenCalledTimes(2); // 2 paginated calls

    // Second call uses in-memory cache (0 additional network calls)
    const second = await lookupRemedyVault({ symptomQuery: 'sneezing' }, client);
    expect(second.catalogMetadata.cachedRead).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(2);

    // Check L-Lysine matched and forbidden clinic/antibiotic sentence was stripped
    expect(first.vaultRemedies.some((r) => r.urlId === 'trulysine-the-respiratory-and-immune-shield')).toBe(true);
    const serialized = JSON.stringify(first);
    expect(serialized).not.toMatch(/\b(vet(?:erinarian|erinary)?|clinic|pharmaceutical|prescription|nsaid|antibiotic)\b/i);
    expect(serialized).not.toMatch(/jazzymgmt\.com|JazzyBooks|info@jazzymgmt\.com|jazzyre\.com/i);
    expect(serialized).toContain('https://www.amazon.com/shop/acrazykittencaboodle');
    expect(serialized).toContain('team@mypurrtrack.com');
    expect(first.felineSafetyAndToxicityWarnings.length).toBeGreaterThanOrEqual(4);
  });

  it('enforces the exact PurrTrack renal-only baking soda safety guardrail', async () => {
    const client = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: createMockFetch() });

    // Non-renal nausea MUST NOT return baking soda
    const nonRenal = await lookupRemedyVault({ symptomQuery: 'nausea vomiting' }, client);
    expect(nonRenal.vaultRemedies.some((r) => r.urlId === 'slippery-elm-bark-powder')).toBe(true);
    expect(nonRenal.vaultRemedies.some((r) => r.urlId === 'baking-soda-nausea-relief-cats')).toBe(false);

    // Explicit CKD/renal context ALLOWS baking soda
    const renal = await lookupRemedyVault({ symptomQuery: 'kidney ckd uremic nausea' }, client);
    expect(renal.vaultRemedies.some((r) => r.urlId === 'baking-soda-nausea-relief-cats')).toBe(true);
  });

  it('disambiguates constipation from urinary straining so urinary drops are not misfired', async () => {
    const client = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: createMockFetch() });

    const constip = await lookupRemedyVault({ symptomQuery: 'constipated hard stool straining to poop' }, client);
    expect(constip.matchedSymptomProfiles.some((p) => p.id === 'constipation')).toBe(true);
    expect(constip.matchedSymptomProfiles.some((p) => p.id === 'urinary-uti-bladder')).toBe(false);
    expect(constip.vaultRemedies.some((r) => r.urlId === 'marshmallow-root-powder')).toBe(true);
    expect(constip.vaultRemedies.some((r) => r.urlId === 'prana-pets-urinary-tract')).toBe(false);
  });

  it('sanitizes stray pharmaceutical or vet clinic sentences cleanly', () => {
    const cleaned = sanitizeNaturalRemedyText(
      'Herbal chamomile soothes irritated skin. Always ask your vet clinic for prescription NSAIDs. Mix pure salmon oil into wet food.',
    );
    expect(cleaned).toBe('Herbal chamomile soothes irritated skin. Mix pure salmon oil into wet food.');
  });
});
