# Jazzy Management & PurrTrack Read-Only Remote MCP Server

Stateless, read-only **Streamable HTTP** Model Context Protocol (MCP) server built for **$0.00 Google Cloud Run free-tier hosting** and automated publishing to the **Official MCP Registry** (`io.github.JazzyMgmt/jazzy-mcp-server` → syndicated by **Glama.ai**).

## Strict Brand Separation

### Brand A — Jazzy Management LLC
- **Website**: https://jazzymgmt.com
- **Contact**: `info@jazzymgmt.com`
- **Model**: Self-serve calculators & JazzyBooks self-serve passes ($79–$149). Zero calls, zero consultations, zero DFY retainers.

| # | Tool Name | Live Source Formula |
|---|---|---|
| 1 | `jazzy_billable_hour_leakage` | `rate * hoursPerWeek * employees * 50` ([calculator](https://jazzymgmt.com/billable-hour-leakage-calculator)) |
| 2 | `jazzy_brrrr_calculator` | `totalInvested = purchase + rehab`; `newLoan = arv * (ltv / 100)`; `cashLeft = totalInvested - newLoan` ([calculator](https://jazzymgmt.com/brrrr-calculator)) |
| 3 | `jazzy_intake_conversion_calculator` | `monthlyLoss = leads * (dropOff / 100) * clientValue`; `annualLoss = monthlyLoss * 12` ([calculator](https://jazzymgmt.com/intake-conversion-calculator)) |
| 4 | `jazzy_iolta_three_way_reconciliation` | `adjustedBank = bank + deposits - checks`; compliant when variances `< $0.01` ([calculator](https://jazzymgmt.com/iolta-3-way-reconciliation-calculator)) |
| 5 | `jazzy_judgment_interest_calculator` | `perDiem = (principal * rate%) / 365`; `totalInterest = perDiem * days` ([calculator](https://jazzymgmt.com/judgment-interest-calculator)) |
| 6 | `jazzy_max_allowable_offer` | `(arv * rule%) - repairs` (default 70% rule) ([calculator](https://jazzymgmt.com/max-allowable-offer-calculator)) |
| 7 | `jazzy_rental_property_cash_flow` | `EGI = rent * (1 - vacancy%)`; `monthlyNOI = EGI - expenses`; `cashFlow = monthlyNOI - mortgage` ([calculator](https://jazzymgmt.com/rental-property-cash-flow-calculator)) |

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
1. Runs typecheck, build, and all 10 tool tests.
2. Applies `infra/artifact-registry-cleanup-policy.json` (1-day auto-delete), builds the slim Alpine image, deploys to Cloud Run (`us-central1`), and runs a live smoke test.
3. Stamps the live `/mcp` URL into `server.json`, validates it, logs in via **GitHub OIDC** (`mcp-publisher login github-oidc`), and publishes `io.github.JazzyMgmt/jazzy-mcp-server` to the Official MCP Registry (automatically syndicated to Glama.ai).

### Required GitHub Repository Secrets (One-Time Setup)
- `GCP_PROJECT_ID` — your Google Cloud / Firebase project ID
- `GCP_SA_KEY` — JSON key for a deployment service account with *Cloud Run Admin*, *Artifact Registry Admin*, *Service Usage Consumer*, and *Service Account User* roles (or configure Workload Identity Federation with `GCP_WIF_PROVIDER` + `GCP_SERVICE_ACCOUNT`)
- *(Optional repository variable)* `MCP_PUBLIC_URL` — custom domain `/mcp` URL (e.g., `https://mcp.jazzymgmt.com/mcp`) if fronting Cloud Run with Firebase Hosting (`infra/firebase.json`).
