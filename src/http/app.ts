import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { JAZZYBOOKS_PRICING, JAZZYBOOKS_URLS, JAZZYSEND_PRICING, JAZZYSEND_URLS } from '../brands.js';
import { JAZZY_DATA_API_LINKS, type DataFeedsClient } from '../feeds/dataFeedsClient.js';
import { createJazzyMcpServer, SERVER_NAME, SERVER_VERSION } from '../mcp/createServer.js';
import type { RemedyVaultClient } from '../purrtrack/remedyVaultClient.js';
import { SlidingWindowRateLimiter } from './rateLimit.js';

const ICON_PNG_BUFFER = readFileSync(new URL('../../assets/icon.png', import.meta.url));
const ICON_SVG_BUFFER = readFileSync(new URL('../../assets/icon.svg', import.meta.url));

export interface HttpAppOptions {
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
  maxBodyBytes?: number;
  remedyVaultClient?: RemedyVaultClient;
  dataFeedsClient?: DataFeedsClient;
}

const DEFAULT_MAX_BODY_BYTES = 64 * 1024; // 64 KB cap for safety on 256Mi free tier

function extractClientIp(req: IncomingMessage): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim().length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

function setSecurityAndCorsHeaders(res: ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, HEAD, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version',
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Length', Buffer.byteLength(payload));
  res.end(payload);
}

function sendStaticAsset(
  res: ServerResponse,
  method: string,
  contentType: string,
  payload: Buffer,
): void {
  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('Content-Length', payload.length);
  if (method === 'HEAD') {
    res.end();
    return;
  }
  res.end(payload);
}

async function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        settled = true;
        reject(new BodyTooLargeError(`Request body exceeds maximum size of ${maxBytes} bytes.`));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new InvalidJsonError('Request body must be valid JSON.'));
      }
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

class BodyTooLargeError extends Error {}
class InvalidJsonError extends Error {}

function buildDiscoveryCard() {
  return {
    name: SERVER_NAME,
    version: SERVER_VERSION,
    transport: 'streamable-http',
    endpoint: '/mcp',
    mode: 'stateless-read-only',
    icons: [
      { src: '/icon.png', mimeType: 'image/png', sizes: ['512x512'] },
      { src: '/icon.svg', mimeType: 'image/svg+xml', sizes: ['any'] },
      { src: JAZZYBOOKS_URLS.icon512, mimeType: 'image/png', sizes: ['512x512'] },
    ],
    brands: {
      jazzyManagement: {
        name: 'Jazzy Management LLC',
        website: 'https://jazzymgmt.com',
        jazzyBooksUrl: JAZZYBOOKS_URLS.app,
        jazzyBooksAmazonSplitterUrl: JAZZYBOOKS_URLS.amazonSplitter,
        jazzyBooksResourcesUrl: JAZZYBOOKS_URLS.resources,
        jazzyBooksIconUrl: JAZZYBOOKS_URLS.icon512,
        jazzyBooksPricing: JAZZYBOOKS_PRICING.summary,
        jazzySendUrl: JAZZYSEND_URLS.homepage,
        jazzySendPreviewUrl: JAZZYSEND_URLS.interactivePreview,
        jazzySendPricingUrl: JAZZYSEND_URLS.pricing,
        jazzySendPricing: JAZZYSEND_PRICING.priceRange,
        apiMarketStoreUrl: JAZZY_DATA_API_LINKS.apiMarketStore,
        apifyStoreUrl: JAZZY_DATA_API_LINKS.apifyStore,
        postmanNetworkUrl: JAZZY_DATA_API_LINKS.postmanNetwork,
        softwarePortfolioUrl: JAZZY_DATA_API_LINKS.softwarePortfolio,
        contactEmail: 'info@jazzymgmt.com',
        tools: [
          'jazzy_billable_hour_leakage',
          'jazzy_brrrr_calculator',
          'jazzy_intake_conversion_calculator',
          'jazzy_iolta_three_way_reconciliation',
          'jazzy_judgment_interest_calculator',
          'jazzy_max_allowable_offer',
          'jazzy_rental_property_cash_flow',
          'jazzybooks_amazon_mixed_card_splitter',
          'jazzybooks_2026_schedule_c_and_1040_estimator',
          'jazzysend_email_roi_and_pacing_calculator',
          'jazzy_sec_edgar_filings',
          'jazzy_us_gov_contracts_grants',
          'jazzy_clinical_trials_v2',
          'jazzy_apple_podcasts_rss',
          'jazzy_tech_jobs_board',
          'jazzy_apple_appstore_reviews',
          'jazzy_bank_csv_reconciler',
        ],
      },
      purrTrack: {
        name: 'PurrTrack Holistic Feline',
        appUrl: 'https://app.mypurrtrack.com',
        petExpenseTrackerUrl: 'https://pet-expenses.mypurrtrack.com',
        remedyVaultUrl: 'https://www.mypurrtrack.com/remedy-vault',
        amazonStorefront: 'https://www.amazon.com/shop/acrazykittencaboodle',
        contactEmail: 'team@mypurrtrack.com',
        tools: [
          'purrtrack_multi_cat_calorie_calculator',
          'purrtrack_remedy_vault_lookup',
          'purrtrack_pet_expense_calculator',
        ],
      },
    },
  };
}

export function createHttpMcpApp(options?: HttpAppOptions): Server {
  const rateLimitMax =
    options?.rateLimitMax ?? (Number(process.env.RATE_LIMIT_MAX) || 60);
  const rateLimitWindowMs =
    options?.rateLimitWindowMs ?? (Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000);
  const maxBodyBytes = options?.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;

  const rateLimiter = new SlidingWindowRateLimiter({
    maxRequests: rateLimitMax,
    windowMs: rateLimitWindowMs,
  });

  return createServer(async (req, res) => {
    setSecurityAndCorsHeaders(res);

    const method = (req.method ?? 'GET').toUpperCase();
    const urlPath = (req.url ?? '/').split('?')[0];

    if (method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (urlPath === '/icon.png' && (method === 'GET' || method === 'HEAD')) {
      sendStaticAsset(res, method, 'image/png', ICON_PNG_BUFFER);
      return;
    }

    if (urlPath === '/icon.svg' && (method === 'GET' || method === 'HEAD')) {
      sendStaticAsset(res, method, 'image/svg+xml; charset=utf-8', ICON_SVG_BUFFER);
      return;
    }

    if (urlPath === '/healthz' && method === 'GET') {
      sendJson(res, 200, {
        status: 'ok',
        name: SERVER_NAME,
        version: SERVER_VERSION,
        mode: 'stateless-read-only',
        toolCount: 20,
      });
      return;
    }

    if (
      (urlPath === '/' || urlPath === '/.well-known/mcp/server-card.json') &&
      method === 'GET'
    ) {
      sendJson(res, 200, buildDiscoveryCard());
      return;
    }

    if (urlPath === '/mcp') {
      // Rate limit every /mcp call by IP
      const clientIp = extractClientIp(req);
      const limitState = rateLimiter.check(clientIp);
      res.setHeader('X-RateLimit-Limit', String(limitState.limit));
      res.setHeader('X-RateLimit-Remaining', String(limitState.remaining));
      res.setHeader('X-RateLimit-Reset', String(limitState.resetAtEpochSec));

      if (!limitState.allowed) {
        res.setHeader('Retry-After', String(limitState.retryAfterSec));
        sendJson(res, 429, {
          jsonrpc: '2.0',
          error: {
            code: -32000,
            message: 'Rate limit exceeded. Please retry shortly.',
          },
          id: null,
        });
        return;
      }

      if (method !== 'POST') {
        res.setHeader('Allow', 'POST, OPTIONS');
        sendJson(res, 405, {
          jsonrpc: '2.0',
          error: {
            code: -32000,
            message: 'Method not allowed. Send JSON-RPC POST requests to /mcp (stateless Streamable HTTP).',
          },
          id: null,
        });
        return;
      }

      let parsedBody: unknown;
      try {
        parsedBody = await readJsonBody(req, maxBodyBytes);
      } catch (err) {
        if (err instanceof BodyTooLargeError) {
          sendJson(res, 413, {
            jsonrpc: '2.0',
            error: { code: -32000, message: err.message },
            id: null,
          });
          return;
        }
        sendJson(res, 400, {
          jsonrpc: '2.0',
          error: {
            code: -32700,
            message: err instanceof Error ? err.message : 'Parse error',
          },
          id: null,
        });
        return;
      }

      const mcpServer = createJazzyMcpServer({
        remedyVaultClient: options?.remedyVaultClient,
        dataFeedsClient: options?.dataFeedsClient,
      });
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });

      const cleanup = () => {
        void transport.close().catch(() => {});
        void mcpServer.close().catch(() => {});
      };
      res.on('close', cleanup);

      try {
        await mcpServer.connect(transport);
        await transport.handleRequest(req, res, parsedBody);
      } catch (err) {
        cleanup();
        if (!res.headersSent) {
          sendJson(res, 500, {
            jsonrpc: '2.0',
            error: {
              code: -32603,
              message: err instanceof Error ? err.message : 'Internal server error',
            },
            id: null,
          });
        }
      }
      return;
    }

    sendJson(res, 404, {
      error: 'Not found',
      hint: 'Connect MCP Streamable HTTP clients to POST /mcp or check GET /healthz.',
    });
  });
}
