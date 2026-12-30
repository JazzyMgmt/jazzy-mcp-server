import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createHttpMcpApp } from '../src/http/app.js';
import { DataFeedsClient } from '../src/feeds/dataFeedsClient.js';
import { RemedyVaultClient } from '../src/purrtrack/remedyVaultClient.js';

const MOCK_VAULT_RESPONSE = {
  items: [
    {
      id: 'rv-1',
      urlId: 'slippery-elm-bark-powder',
      fullUrl: '/remedy-vault/slippery-elm-bark-powder',
      title: 'Organic Slippery Elm Bark Powder for Cats',
      categories: ['Digestion and Gut'],
      tags: ['hairballs', 'nausea', 'slippery elm'],
      excerpt: '<p>Pure herbal mucilage powder to soothe feline digestion naturally.</p>',
      body: '<p>How To Use It: Mix 1/8 tsp with warm water into wet food.</p>',
      publishOn: 1780000000000,
    },
  ],
  pagination: { nextPage: false },
};

describe('End-to-End Stateless Streamable HTTP MCP Server (All 20 Tools)', () => {
  const mockFetch = vi.fn(async () => {
    return new Response(JSON.stringify(MOCK_VAULT_RESPONSE), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as unknown as typeof fetch;

  const mockFeedFetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    return new Response(
      JSON.stringify({ ok: true, upstreamUrl: url, sampleCount: 1, items: [{ id: 'sample-1' }] }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }) as unknown as typeof fetch;

  const vaultClient = new RemedyVaultClient({ ttlMs: 60_000, fetchImpl: mockFetch });
  const feedsClient = new DataFeedsClient({
    baseUrl: 'https://jazzymgmt-feeds.cloud.run',
    fetchImpl: mockFeedFetch,
  });
  const server = createHttpMcpApp({
    rateLimitMax: 50,
    rateLimitWindowMs: 60_000,
    remedyVaultClient: vaultClient,
    dataFeedsClient: feedsClient,
  });

  let baseUrl = '';

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  async function mcpRpc(method: string, params: Record<string, unknown> = {}, id = 1) {
    const resp = await fetch(`${baseUrl}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    });
    expect(resp.status).toBe(200);
    return resp.json() as Promise<any>;
  }

  it('serves /healthz, discovery card, and rejects non-POST on /mcp with 405', async () => {
    const health = await fetch(`${baseUrl}/healthz`).then((r) => r.json() as Promise<any>);
    expect(health.status).toBe('ok');
    expect(health.version).toBe('1.3.0');
    expect(health.toolCount).toBe(20);
    expect(health.mode).toBe('stateless-read-only');

    const card = await fetch(`${baseUrl}/.well-known/mcp/server-card.json`).then(
      (r) => r.json() as Promise<any>,
    );
    expect(card.name).toBe('io.github.JazzyMgmt/jazzy-mcp-server');
    expect(card.version).toBe('1.3.0');
    expect(card.brands.jazzyManagement.tools).toHaveLength(17);
    expect(card.brands.jazzyManagement.jazzySendUrl).toBe('https://jazzysend.com');
    expect(card.brands.jazzyManagement.jazzySendPreviewUrl).toBe('https://jazzysend.com/app?preview=1');
    expect(card.brands.jazzyManagement.jazzySendPricingUrl).toBe('https://jazzysend.com/b2b-email-pricing');
    expect(card.brands.jazzyManagement.apiMarketStoreUrl).toBe('https://api.market/store/jazzymgmt');
    expect(card.brands.jazzyManagement.apifyStoreUrl).toBe('https://apify.com/jazzymgmt');
    expect(card.brands.jazzyManagement.postmanNetworkUrl).toBe('https://www.postman.com/jazzymgmtllc');
    expect(card.brands.jazzyManagement.jazzyBooksUrl).toBe('https://books.jazzymgmt.com');
    expect(card.brands.jazzyManagement.jazzyBooksAmazonSplitterUrl).toBe(
      'https://books.jazzymgmt.com/amazon-splitter',
    );
    expect(card.brands.jazzyManagement.jazzyBooksResourcesUrl).toBe(
      'https://books.jazzymgmt.com/resources',
    );
    expect(card.brands.jazzyManagement.jazzyBooksIconUrl).toBe(
      'https://books.jazzymgmt.com/logo-mark-512.png',
    );
    expect(card.brands.purrTrack.tools).toHaveLength(3);
    expect(card.brands.purrTrack.petExpenseTrackerUrl).toBe('https://pet-expenses.mypurrtrack.com');

    const getMcp = await fetch(`${baseUrl}/mcp`, { method: 'GET' });
    expect(getMcp.status).toBe(405);
  });

  it('serves 512x512 PNG and SVG server icons with CORS headers', async () => {
    const pngResp = await fetch(`${baseUrl}/icon.png`);
    expect(pngResp.status).toBe(200);
    expect(pngResp.headers.get('content-type')).toBe('image/png');
    expect(pngResp.headers.get('access-control-allow-origin')).toBe('*');
    const pngBytes = Buffer.from(await pngResp.arrayBuffer());
    // Valid PNG magic header + 512x512 IHDR dimensions
    expect(pngBytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
    expect(pngBytes.readUInt32BE(16)).toBe(512);
    expect(pngBytes.readUInt32BE(20)).toBe(512);

    const pngHead = await fetch(`${baseUrl}/icon.png`, { method: 'HEAD' });
    expect(pngHead.status).toBe(200);
    expect(pngHead.headers.get('content-type')).toBe('image/png');
    expect(pngHead.headers.get('access-control-allow-origin')).toBe('*');

    const svgResp = await fetch(`${baseUrl}/icon.svg`);
    expect(svgResp.status).toBe(200);
    expect(svgResp.headers.get('content-type')).toContain('image/svg+xml');
    expect(svgResp.headers.get('access-control-allow-origin')).toBe('*');
    const svgText = await svgResp.text();
    expect(svgText).toContain('<svg');
    expect(svgText).toContain('viewBox="0 0 512 512"');

    const svgHead = await fetch(`${baseUrl}/icon.svg`, { method: 'HEAD' });
    expect(svgHead.status).toBe(200);
    expect(svgHead.headers.get('content-type')).toContain('image/svg+xml');
  });

  it('completes MCP initialize and lists all 20 read-only tools', async () => {
    const init = await mcpRpc('initialize', {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'vitest-client', version: '1.3.0' },
    });
    expect(init.result.serverInfo.name).toBe('io.github.JazzyMgmt/jazzy-mcp-server');
    expect(init.result.serverInfo.version).toBe('1.3.0');

    const listed = await mcpRpc('tools/list', {}, 2);
    const tools: any[] = listed.result.tools;
    expect(tools).toHaveLength(20);

    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
      expect(tool.annotations?.destructiveHint).toBe(false);
    }
  });

  it('executes all 20 MCP tools cleanly over Streamable HTTP', async () => {
    const calls: Array<{ name: string; arguments: Record<string, unknown>; assert: (data: any) => void }> = [
      {
        name: 'jazzy_billable_hour_leakage',
        arguments: { billableRate: 200, hoursWastedPerWeek: 5, employeeCount: 3 },
        assert: (d) => expect(d.metrics.annualBillableLeakage).toBe(150000),
      },
      {
        name: 'jazzy_brrrr_calculator',
        arguments: { purchasePrice: 100000, rehabCosts: 30000, arv: 200000, ltvPercent: 75 },
        assert: (d) => {
          expect(d.metrics.newLoanAmount).toBe(150000);
          expect(d.metrics.isPerfectBrrrr).toBe(true);
        },
      },
      {
        name: 'jazzy_intake_conversion_calculator',
        arguments: { monthlyLeads: 40, avgRevenuePerClient: 2500, dropOffRatePercent: 25 },
        assert: (d) => expect(d.metrics.annualRevenueLeakage).toBe(300000),
      },
      {
        name: 'jazzy_iolta_three_way_reconciliation',
        arguments: {
          endingBankBalance: 50000,
          unclearedDeposits: 1000,
          outstandingChecks: 500,
          bookBalance: 50500,
          clientLedgersSum: 50500,
        },
        assert: (d) => expect(d.metrics.isCompliant).toBe(true),
      },
      {
        name: 'jazzy_judgment_interest_calculator',
        arguments: {
          principalAmount: 36500,
          annualInterestRatePercent: 10,
          startDate: '2026-01-01',
          endDate: '2026-01-31',
        },
        assert: (d) => {
          expect(d.metrics.totalDays).toBe(30);
          expect(d.metrics.perDiemRate).toBe(10);
          expect(d.metrics.totalAccruedInterest).toBe(300);
        },
      },
      {
        name: 'jazzy_max_allowable_offer',
        arguments: { arv: 250000, estimatedRepairCosts: 35000, investorRulePercent: 70 },
        assert: (d) => expect(d.metrics.maxAllowableOffer).toBe(140000),
      },
      {
        name: 'jazzy_rental_property_cash_flow',
        arguments: {
          grossMonthlyRent: 2000,
          vacancyRatePercent: 10,
          monthlyOperatingExpenses: 600,
          monthlyMortgagePayment: 900,
        },
        assert: (d) => {
          expect(d.metrics.monthlyNoi).toBe(1200);
          expect(d.metrics.monthlyCashFlow).toBe(300);
        },
      },
      {
        name: 'purrtrack_multi_cat_calorie_calculator',
        arguments: {
          cats: [
            {
              name: 'Luna',
              weightLbs: 10,
              wetMeals: [{ kcalPerCan: 90, portionFraction: 1 }],
              dryPortion: { amount: 0.25, unit: 'cup' },
              topperTaps: 2,
            },
          ],
          dryBag: {
            bagWeightValue: 5,
            bagWeightUnit: 'lb',
            kcalPerCup: 400,
            openBagFraction: 0.5,
            unopenedBagsCount: 0,
          },
        },
        assert: (d) => {
          expect(d.cats[0].totalFedKcal).toBe(200);
          expect(d.dryBagPantry.totalBagKcal).toBe(8000);
        },
      },
      {
        name: 'purrtrack_remedy_vault_lookup',
        arguments: { symptomQuery: 'hairballs' },
        assert: (d) => {
          expect(d.vaultRemedies).toHaveLength(1);
          expect(d.vaultRemedies[0].urlId).toBe('slippery-elm-bark-powder');
          expect(d.felineSafetyAndToxicityWarnings.length).toBeGreaterThan(0);
        },
      },
      {
        name: 'purrtrack_pet_expense_calculator',
        arguments: {
          catCount: 2,
          wetFoodMonthly: 120,
          dryFoodMonthly: 30,
          smartPantryStaplesMonthly: 20,
          holisticSupplementsMonthly: 35,
          litterMonthly: 40,
          treatsMonthly: 15,
          everydayCareAndSuppliesMonthly: 20,
          monthlyBudgetCap: 300,
        },
        assert: (d) => {
          expect(d.totals.monthlyHouseholdCost).toBe(280);
          expect(d.totals.annualHouseholdCost).toBe(3360);
          expect(d.totals.perCatMonthlyCost).toBe(140);
          expect(d.budgetComparison.isWithinBudget).toBe(true);
          expect(d.actionLinks.savePrivateLedgerAndExportPdf.url).toBe(
            'https://pet-expenses.mypurrtrack.com',
          );
        },
      },
      {
        name: 'jazzybooks_amazon_mixed_card_splitter',
        arguments: {
          isCardStatementReconciled: true,
          giftCardApplied: 25,
          items: [
            { description: 'Printer Toner', amount: 60, category: 'Office Supplies', allocation: 'business' },
            { description: 'Rental Smart Lock', amount: 100, category: 'Repairs', allocation: 'cross_entity', targetEntity: 'Rental LLC' },
            { description: 'HSA Blood Pressure Cuff', amount: 40, category: 'Medical / OTC Supplies', allocation: 'side_list_medical' },
          ],
        },
        assert: (d) => {
          expect(d.totals.grossOrderTotal).toBe(200);
          expect(d.totals.netCardCharge).toBe(175);
          expect(d.journalReclassification.cardBalanceChange).toBe(0);
          expect(d.journalReclassification.isBalanced).toBe(true);
          expect(d.actionLinks.freeZeroLoginBrowserTool.url).toBe(
            'https://books.jazzymgmt.com/amazon-splitter',
          );
        },
      },
      {
        name: 'jazzybooks_2026_schedule_c_and_1040_estimator',
        arguments: {
          entityType: 'sole_prop_no_llc',
          filingStatus: 'married_filing_jointly',
          deductionMethod: 'standard',
          estimatedAgi: 100000,
          grossReceipts: 95000,
          expenses: [
            { category: 'Software', amount: 2400 },
            { category: 'Business Meals', amount: 800 },
            { category: 'Political Contributions', amount: 300 },
          ],
          mileage2026: { h1BusinessMiles: 1000, h2BusinessMiles: 1000 },
          personal1040SideLists: { medicalOutOfPocket: 9000, cashCharity501c3: 2200 },
        },
        assert: (d) => {
          expect(d.mileage2026.totalBusinessMileageDeduction).toBe(1485); // 725 + 760
          expect(d.scheduleC.line28TotalExpenses).toBe(4285); // 2400 + 400 + 1485
          expect(d.nonDeductibleExclusions.totalExcludedAmount).toBe(700); // 300 political + 400 meals 50%
          expect(d.personal1040SideLists.medicalDeductionAnalysis.deductibleMedicalAboveFloor).toBe(1500); // 9000 - 7500
          expect(d.personal1040SideLists.charity2026Analysis.activeEstimatedCharityDeduction).toBe(2000);
          expect(d.actionLinks.resources.url).toBe('https://books.jazzymgmt.com/resources');
        },
      },
      {
        name: 'jazzy_sec_edgar_filings',
        arguments: { tickers: 'AAPL,MSFT', formTypes: '10-K,4', maxResults: 5 },
        assert: (d) => {
          expect(d.data.ok).toBe(true);
          expect(d.data.upstreamUrl).toContain('/v1/sec-filings');
          expect(d.marketplaceAndBulkAccess.apiMarketUrl).toBe(
            'https://api.market/store/jazzymgmt/sec-edgar-filings-api',
          );
        },
      },
      {
        name: 'jazzy_us_gov_contracts_grants',
        arguments: { keyword: 'software', sources: 'sam,grants', maxPerSource: 3 },
        assert: (d) => {
          expect(d.data.ok).toBe(true);
          expect(d.data.upstreamUrl).toContain('/v1/us-gov-contracts');
          expect(d.marketplaceAndBulkAccess.apiMarketUrl).toBe(
            'https://api.market/store/jazzymgmt/us-gov-contracts-grants-api',
          );
        },
      },
      {
        name: 'jazzy_clinical_trials_v2',
        arguments: { condition: 'diabetes', statuses: 'RECRUITING', maxResults: 5 },
        assert: (d) => {
          expect(d.data.ok).toBe(true);
          expect(d.data.upstreamUrl).toContain('/v1/clinical-trials');
          expect(d.marketplaceAndBulkAccess.apiMarketUrl).toBe(
            'https://api.market/store/jazzymgmt/clinical-trials-v2-api',
          );
        },
      },
      {
        name: 'jazzy_apple_podcasts_rss',
        arguments: { searchTerms: 'entrepreneur', country: 'us', maxShowsPerTerm: 3 },
        assert: (d) => {
          expect(d.data.ok).toBe(true);
          expect(d.data.upstreamUrl).toContain('/v1/apple-podcasts');
          expect(d.marketplaceAndBulkAccess.apiMarketUrl).toBe(
            'https://api.market/store/jazzymgmt/apple-podcasts-rss-api',
          );
        },
      },
      {
        name: 'jazzy_tech_jobs_board',
        arguments: { greenhouse: 'stripe', lever: 'palantir', ashby: 'openai', maxJobs: 5 },
        assert: (d) => {
          expect(d.data.ok).toBe(true);
          expect(d.data.upstreamUrl).toContain('/v1/tech-jobs');
          expect(d.marketplaceAndBulkAccess.apiMarketUrl).toBe(
            'https://api.market/store/jazzymgmt/tech-jobs-board-api',
          );
        },
      },
      {
        name: 'jazzy_apple_appstore_reviews',
        arguments: { searchTerms: 'notion', country: 'us', minReviewRating: 1, maxReviewRating: 5 },
        assert: (d) => {
          expect(d.data.ok).toBe(true);
          expect(d.data.upstreamUrl).toContain('/v1/apple-appstore');
          expect(d.marketplaceAndBulkAccess.apiMarketUrl).toBe(
            'https://api.market/store/jazzymgmt/apple-appstore-reviews-api',
          );
        },
      },
      {
        name: 'jazzy_bank_csv_reconciler',
        arguments: {
          bankCsv: 'Date,Description,Amount,OrderId\n2026-12-01,AMAZON MARKETPLACE,-124.50,AMZ-9910\n',
          expensesArePositive: false,
          largeOutlierThresholdUsd: 2500,
        },
        assert: (d) => {
          expect(d.data.ok).toBe(true);
          expect(d.data.upstreamUrl).toContain('/v1/csv-reconciler');
          expect(d.marketplaceAndBulkAccess.apiMarketUrl).toBe(
            'https://api.market/store/jazzymgmt/bank-csv-reconciler-api',
          );
        },
      },
      {
        name: 'jazzysend_email_roi_and_pacing_calculator',
        arguments: {
          contacts: 180,
          brands: 3,
          needsAutomationsAndDrips: true,
          dailySendLimit: 90,
          currentProvider: 'mailchimp',
          billingCycle: 'annual',
        },
        assert: (d) => {
          expect(d.recommendedPlan.id).toBe('multi');
          expect(d.dailySendPacingPlan.totalBatches).toBe(2);
          expect(d.dailySendPacingPlan.firstBatchSize).toBe(90);
          expect(d.brand.website).toBe('https://jazzysend.com');
        },
      },
    ];

    for (let i = 0; i < calls.length; i++) {
      const c = calls[i];
      const rpc = await mcpRpc('tools/call', { name: c.name, arguments: c.arguments }, 10 + i);
      expect(rpc.result.isError).not.toBe(true);
      const parsed = JSON.parse(rpc.result.content[0].text);
      c.assert(parsed);
    }
  });

  it('enforces IP rate limiting with HTTP 429 on burst traffic', async () => {
    const tightServer = createHttpMcpApp({
      rateLimitMax: 2,
      rateLimitWindowMs: 60_000,
      remedyVaultClient: vaultClient,
    });
    await new Promise<void>((resolve) => tightServer.listen(0, '127.0.0.1', () => resolve()));
    const port = (tightServer.address() as AddressInfo).port;
    const url = `http://127.0.0.1:${port}/mcp`;

    try {
      const payload = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
      const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };

      const r1 = await fetch(url, { method: 'POST', headers, body: payload });
      const r2 = await fetch(url, { method: 'POST', headers, body: payload });
      const r3 = await fetch(url, { method: 'POST', headers, body: payload });

      expect(r1.status).toBe(200);
      expect(r2.status).toBe(200);
      expect(r3.status).toBe(429);
      expect(r3.headers.get('retry-after')).toBeTruthy();
    } finally {
      await new Promise<void>((resolve) => tightServer.close(() => resolve()));
    }
  });
});
