# Jazzy Management & PurrTrack Read-Only Remote MCP Server

Stateless, read-only **Streamable HTTP** Model Context Protocol (MCP) server built for **$0.00 Google Cloud Run free-tier hosting** and automated publishing to the **Official MCP Registry** (`io.github.JazzyMgmt/jazzy-mcp-server` → syndicated by **Glama.ai**).

## Strict Brand Separation

### Brand A — Jazzy Management LLC, JazzySend & JazzyBooks
- **Company Website**: https://jazzymgmt.com
- **JazzySend Multi-Brand Email SaaS**: https://jazzysend.com ([Interactive Preview](https://jazzysend.com/app?preview=1) · [Pricing](https://jazzysend.com/b2b-email-pricing) — 14-day free trial; `$29–$99/mo` or 2 months free annually; up to 3 isolated workspaces & Resend BYOK)
- **JazzyBooks App**: https://books.jazzymgmt.com (75-entry free trial; `$79/yr` Single-Profile | `$149/yr` Multi-Entity Annual Pass)
- **Free Amazon & Mixed-Card Splitter**: https://books.jazzymgmt.com/amazon-splitter (Free zero-login 75-row browser tool)
- **JazzyBooks 2026 Tax Resources**: https://books.jazzymgmt.com/resources
- **JazzyBooks Icon**: https://books.jazzymgmt.com/logo-mark-512.png
- **Contact**: `info@jazzymgmt.com`
- **Model**: Self-serve calculators, JazzySend multi-brand email SaaS, & JazzyBooks self-serve passes (`$79/yr` Single-Profile | `$149/yr` Multi-Entity; `$79–$149`). Zero Plaid/bank passwords, zero calls, zero consultations, zero DFY retainers.

| # | Tool Name | Live Source Formula / Capability |
|---|---|---|
| 1 | `jazzy_billable_hour_leakage` | `rate * hoursPerWeek * employees * 50` ([calculator](https://jazzymgmt.com/billable-hour-leakage-calculator)) |
| 2 | `jazzy_brrrr_calculator` | `totalInvested = purchase + rehab`; `newLoan = arv * (ltv / 100)`; `cashLeft = totalInvested - newLoan` ([calculator](https://jazzymgmt.com/brrrr-calculator)) |
| 3 | `jazzy_intake_conversion_calculator` | `monthlyLoss = leads * (dropOff / 100) * clientValue`; `annualLoss = monthlyLoss * 12` ([calculator](https://jazzymgmt.com/intake-conversion-calculator)) |
| 4 | `jazzy_iolta_three_way_reconciliation` | `adjustedBank = bank + deposits - checks`; compliant when variances `< $0.01` ([calculator](https://jazzymgmt.com/iolta-3-way-reconciliation-calculator)) |
| 5 | `jazzy_judgment_interest_calculator` | `perDiem = (principal * rate%) / 365`; `totalInterest = perDiem * days` ([calculator](https://jazzymgmt.com/judgment-interest-calculator)) |
| 6 | `jazzy_max_allowable_offer` | `(arv * rule%) - repairs` (default 70% rule) ([calculator](https://jazzymgmt.com/max-allowable-offer-calculator)) |
| 7 | `jazzy_rental_property_cash_flow` | `EGI = rent * (1 - vacancy%)`; `monthlyNOI = EGI - expenses`; `cashFlow = monthlyNOI - mortgage` ([calculator](https://jazzymgmt.com/rental-property-cash-flow-calculator)) |
| 11 | `jazzybooks_amazon_mixed_card_splitter` | Penny-exact mixed credit-card / Amazon order splitter with Business Expenses, Cross-Entity intercompany mirroring, Personal/Owner Draw, Partial Gift-Card offsets, `$0.00 Card Balance Change` reconciled journal reclassification, and 2026 Personal 1040 Side-Lists ([free browser tool](https://books.jazzymgmt.com/amazon-splitter)) |
| 12 | `jazzybooks_2026_schedule_c_and_1040_estimator` | Deterministic 2026 IRS Schedule C (`Lines 8–27b`) estimator for LLCs & non-LLC Sole Proprietors with 2026 split-year business mileage (`$0.725/mi` H1 / `$0.76/mi` H2), non-deductible exclusions (Political Contributions, 50% meals), Medical > 7.5% AGI floor, and permanent 2026 `$1,000` Single / `$2,000` MFJ Standard Deduction Cash Charity rule ([JazzyBooks](https://books.jazzymgmt.com) · [resources](https://books.jazzymgmt.com/resources)) |
| 13 | `jazzy_sec_edgar_filings` | Live SEC EDGAR 10-K, 10-Q, 8-K, S-1, 13F & Form 4 insider filings by ticker, CIK, or keyword search ([API.market](https://api.market/store/jazzymgmt/sec-edgar-filings-api) · [Apify](https://apify.com/jazzymgmt/jazzy-sec-edgar-filings-monitor)) |
| 14 | `jazzy_us_gov_contracts_grants` | Unified live SAM.gov bids, USASpending contract awards & Grants.gov funding opportunities ([API.market](https://api.market/store/jazzymgmt/us-gov-contracts-grants-api) · [Apify](https://apify.com/jazzymgmt/jazzy-us-gov-contracts-monitor)) |
| 15 | `jazzy_clinical_trials_v2` | Live ClinicalTrials.gov v2 recruiting & completed studies by condition, sponsor, intervention & location ([API.market](https://api.market/store/jazzymgmt/clinical-trials-v2-api) · [Apify](https://apify.com/jazzymgmt/jazzy-clinical-trials-monitor)) |
| 16 | `jazzy_apple_podcasts_rss` | Apple Podcasts directory search + live RSS episode & public host email extraction ([API.market](https://api.market/store/jazzymgmt/apple-podcasts-rss-api) · [Apify](https://apify.com/jazzymgmt/jazzy-apple-podcasts-monitor)) |
| 17 | `jazzy_tech_jobs_board` | Normalized live tech & startup job postings across Greenhouse, Lever & Ashby ATS boards ([API.market](https://api.market/store/jazzymgmt/tech-jobs-board-api) · [Apify](https://apify.com/jazzymgmt/jazzy-tech-jobs-monitor)) |
| 18 | `jazzy_apple_appstore_reviews` | Apple App Store search, metadata, ratings & star-filtered customer reviews ([API.market](https://api.market/store/jazzymgmt/apple-appstore-reviews-api) · [Apify](https://apify.com/jazzymgmt/jazzy-apple-appstore-monitor)) |
| 19 | `jazzy_bank_csv_reconciler` | Penny-accurate bank CSV & Amazon/Costco/Target mixed-order receipt reconciler returning IRS Schedule C totals & audit flags ([API.market](https://api.market/store/jazzymgmt/bank-csv-reconciler-api) · [Apify](https://apify.com/jazzymgmt/jazzy-csv-reconciler)) |
| 20 | `jazzysend_email_roi_and_pacing_calculator` | Multi-brand email marketing cost-savings comparison (vs. Mailchimp, Constant Contact, ConvertKit, ActiveCampaign, Klaviyo), JazzySend tier & Resend BYOK estimator, and 24h 15m auto-batch daily send pacing schedule ([JazzySend](https://jazzysend.com) · [Preview](https://jazzysend.com/app?preview=1)) |

- **Live API Marketplaces**: [API.market Store](https://api.market/store/jazzymgmt) · [Apify Store](https://apify.com/jazzymgmt) · [Postman Public API Network](https://www.postman.com/jazzymgmtllc) · [Software Portfolio](https://jazzymgmt.com/software-portfolio)

### Brand B — PurrTrack Holistic Feline
- **Web App**: https://app.mypurrtrack.com ($0 7-day free trial → $4.99/mo or $39/yr)
- **Free Pet Expense Tracker**: https://pet-expenses.mypurrtrack.com ([overview](https://www.mypurrtrack.com/pet-expense-tracker))
- **Remedy Vault**: https://www.mypurrtrack.com/remedy-vault
- **Amazon Storefront**: https://www.amazon.com/shop/acrazykittencaboodle
- **Contact**: `team@mypurrtrack.com`
- **Policy**: Strictly natural, homeopathic, herbal, whole-food, and DIY feline guidance with feline safety & toxicity warnings. Zero vet clinic or pharmaceutical suggestions. Zero production Firestore access.

| # | Tool Name | Description |
|---|---|---|
| 8 | `purrtrack_multi_cat_calorie_calculator` | Multi-cat wet/dry daily calorie targets, fractional wet cans, Multi-Tap `+5 kcal` toppers, and exact PurrTrack dry-bag pantry density (`kcalPerLb`/`kcalPerOz`/`kcalPerCup`/`kcalPerGram`), bag levels (`Full` → `1/4`), low-stock alerts, and runway days. |
| 9 | `purrtrack_remedy_vault_lookup` | Live cached JSON search over `https://www.mypurrtrack.com/remedy-vault/feed.json` and `https://mypurrtrack-site.web.app/remedy-vault/feed.json` (with graceful fallback to legacy paginated `https://www.mypurrtrack.com/remedy-vault?format=json`) using PurrTrack's 14 holistic symptom blueprints, renal-only baking soda guardrail, constipation/urinary disambiguation, and feline toxicity warnings. |
| 10 | `purrtrack_pet_expense_calculator` | Multi-cat monthly, annual, weekly, daily, and per-cat budget calculator (wet/dry/raw food, Smart Pantry staples, holistic supplements, litter, treats, everyday care) with direct links to the free private browser ledger & PDF report at `https://pet-expenses.mypurrtrack.com`. |

---

## $0.00 Free-Tier Architecture

- **Stateless Streamable HTTP** (`POST /mcp`, `GET /healthz`, `GET /.well-known/mcp/server-card.json`)
- **Cloud Run Guardrails**: `min-instances=0`, `max-instances=2`, `memory=256Mi`, `cpu=1`, `--cpu-throttling`, `concurrency=40`, `timeout=30s`
- **In-Memory Protection**: Sliding-window IP rate limiter (`60 req/min/IP` default) + `64 KB` JSON payload cap
- **Artifact Registry Auto-Cleanup**: `infra/artifact-registry-cleanup-policy.json` automatically deletes container build images older than **1 day (`86400s`)** while keeping only the active latest image (`keepCount: 1`), keeping storage well below Google Cloud's **0.5 GB $0.00 free tier**.

---

## Local Development & Verification

```bash
npm ci
npm run typecheck
npm run build
npm test
npm start
```

Test locally over Streamable HTTP:

```bash
curl -s http://127.0.0.1:8080/healthz
curl -s -X POST http://127.0.0.1:8080/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

---

## Automated Cloud Run Deploy & Official MCP Registry Publish

On every push to `main`, `.github/workflows/deploy-and-publish.yml`:
1. Runs typecheck, build, and all 12 tool tests.
2. Applies `infra/artifact-registry-cleanup-policy.json` (1-day auto-delete), builds the slim Alpine image, deploys to Cloud Run (`us-central1`), and runs a live smoke test.
3. Stamps the live `/mcp` URL, icons, and unique semver into `server.json`, validates it, logs in via **GitHub OIDC** (`mcp-publisher login github-oidc`), and publishes `io.github.JazzyMgmt/jazzy-mcp-server` to the Official MCP Registry (automatically syndicated to Glama.ai).

### Required GitHub Repository Secrets (One-Time Setup)
- `GCP_PROJECT_ID` — your Google Cloud / Firebase project ID
- `GCP_SA_KEY` — JSON key for a deployment service account with *Cloud Run Admin*, *Artifact Registry Admin*, *Service Usage Consumer*, and *Service Account User* roles (or configure Workload Identity Federation with `GCP_WIF_PROVIDER` + `GCP_SERVICE_ACCOUNT`)
- *(Optional repository variable)* `MCP_PUBLIC_URL` — custom domain `/mcp` URL (e.g., `https://mcp.jazzymgmt.com/mcp`) if fronting Cloud Run with Firebase Hosting (`infra/firebase.json`).
