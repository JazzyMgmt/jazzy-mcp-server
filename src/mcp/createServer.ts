import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { JAZZYBOOKS_URLS } from '../brands.js';
import { calculateAmazonMixedCardSplit } from '../calculators/amazonMixedCardSplitter.js';
import { calculateBillableHourLeakage } from '../calculators/billableHourLeakage.js';
import { calculateBrrrr } from '../calculators/brrrr.js';
import { calculateIntakeConversion } from '../calculators/intakeConversion.js';
import { calculateIoltaReconciliation } from '../calculators/ioltaReconciliation.js';
import { calculateJazzySendRoiAndPacing } from '../calculators/jazzySendRoiAndPacing.js';
import { calculateJudgmentInterest } from '../calculators/judgmentInterest.js';
import { calculateMaxAllowableOffer } from '../calculators/maxAllowableOffer.js';
import { calculateRentalCashFlow } from '../calculators/rentalCashFlow.js';
import { calculate2026ScheduleCAnd1040 } from '../calculators/scheduleCAnd1040Estimator.js';
import { defaultDataFeedsClient, buildFeedLinks, type DataFeedsClient } from '../feeds/dataFeedsClient.js';
import { calculateMultiCatCalories } from '../purrtrack/calorieCalculator.js';
import { calculatePetExpenses } from '../purrtrack/petExpenseCalculator.js';
import { defaultRemedyVaultClient, type RemedyVaultClient } from '../purrtrack/remedyVaultClient.js';
import { lookupRemedyVault } from '../purrtrack/remedyVaultLookup.js';

export const SERVER_NAME = 'io.github.JazzyMgmt/jazzy-mcp-server';
export const SERVER_VERSION = '1.3.0';

const READ_ONLY_LOCAL_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const READ_ONLY_LIVE_JSON_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
} as const;

function jsonToolResponse(payload: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}

function errorToolResponse(message: string) {
  return {
    isError: true as const,
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify({ error: message }, null, 2),
      },
    ],
  };
}

export interface CreateServerOptions {
  remedyVaultClient?: RemedyVaultClient;
  dataFeedsClient?: DataFeedsClient;
}

export function createJazzyMcpServer(options?: CreateServerOptions): McpServer {
  const remedyVaultClient = options?.remedyVaultClient ?? defaultRemedyVaultClient;
  const dataFeedsClient = options?.dataFeedsClient ?? defaultDataFeedsClient;

  const server = new McpServer(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  // =========================================================================
  // BRAND A: Jazzy Management LLC (7 Financial / Legal / Real-Estate Tools)
  // Self-serve calculators & JazzyBooks $79-$149 passes — zero calls/DFY
  // =========================================================================

  // Tool 1: Billable Hour Leakage Calculator
  server.registerTool(
    'jazzy_billable_hour_leakage',
    {
      title: 'Jazzy Management — Billable Hour Leakage Calculator',
      description:
        'Calculates annual billable revenue lost to manual data entry across 50 working weeks using the live Jazzy Management LLC formula (https://jazzymgmt.com/billable-hour-leakage-calculator). Read-only self-serve tool.',
      inputSchema: {
        billableRate: z
          .number()
          .positive()
          .describe('Average hourly billable rate in USD (e.g., 250).'),
        hoursWastedPerWeek: z
          .number()
          .min(0)
          .max(168)
          .describe('Hours spent on manual data entry per employee per week (e.g., 4).'),
        employeeCount: z
          .number()
          .positive()
          .describe('Number of employees performing manual data entry (e.g., 5).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculateBillableHourLeakage(args);
      return jsonToolResponse(result);
    },
  );

  // Tool 2: BRRRR Calculator
  server.registerTool(
    'jazzy_brrrr_calculator',
    {
      title: 'Jazzy Management — BRRRR Real Estate Refinance Calculator',
      description:
        'Calculates total capital invested, refinance loan amount, cash left in deal (trapped vs cash-out Perfect BRRRR), and post-refinance equity using the live Jazzy Management LLC BRRRR formula (https://jazzymgmt.com/brrrr-calculator).',
      inputSchema: {
        purchasePrice: z.number().min(0).describe('Property purchase price in USD.'),
        rehabCosts: z.number().min(0).describe('Total renovation/rehab costs in USD.'),
        arv: z.number().positive().describe('After Repair Value (ARV) appraised value in USD.'),
        ltvPercent: z
          .number()
          .gt(0)
          .lte(100)
          .describe('Refinance Loan-to-Value (LTV) percentage (typically 70 to 80).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculateBrrrr(args);
      return jsonToolResponse(result);
    },
  );

  // Tool 3: Client Intake Conversion Calculator
  server.registerTool(
    'jazzy_intake_conversion_calculator',
    {
      title: 'Jazzy Management — Client Intake Conversion Calculator',
      description:
        'Calculates monthly and annual revenue lost to slow manual lead follow-up using the live Jazzy Management LLC formula (https://jazzymgmt.com/intake-conversion-calculator).',
      inputSchema: {
        monthlyLeads: z.number().min(0).describe('Average number of inquiries/web leads per month.'),
        avgRevenuePerClient: z
          .number()
          .min(0)
          .describe('Average revenue per retained client in USD.'),
        dropOffRatePercent: z
          .number()
          .min(0)
          .max(100)
          .describe('Percentage of leads lost to slow follow-up (e.g., 20 for 20%).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculateIntakeConversion(args);
      return jsonToolResponse(result);
    },
  );

  // Tool 4: IOLTA 3-Way Reconciliation Calculator
  server.registerTool(
    'jazzy_iolta_three_way_reconciliation',
    {
      title: 'Jazzy Management — IOLTA 3-Way Reconciliation Checker',
      description:
        'Checks law firm IOLTA trust accounting three-way compliance by comparing Adjusted Bank Balance (Ending Bank + Uncleared Deposits - Outstanding Checks), Trust Book Balance, and Sum of Individual Client Ledgers (https://jazzymgmt.com/iolta-3-way-reconciliation-calculator).',
      inputSchema: {
        endingBankBalance: z.number().describe('Ending trust bank statement balance in USD.'),
        unclearedDeposits: z
          .number()
          .min(0)
          .default(0)
          .describe('Total uncleared deposits in transit in USD.'),
        outstandingChecks: z
          .number()
          .min(0)
          .default(0)
          .describe('Total outstanding trust checks not yet cleared in USD.'),
        bookBalance: z
          .number()
          .describe('Total trust book balance (trust journal / check register) in USD.'),
        clientLedgersSum: z
          .number()
          .describe('Sum of all individual client trust ledger balances in USD.'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculateIoltaReconciliation(args);
      return jsonToolResponse(result);
    },
  );

  // Tool 5: Judgment Interest Calculator
  server.registerTool(
    'jazzy_judgment_interest_calculator',
    {
      title: 'Jazzy Management — Statutory Judgment Per Diem Interest Calculator',
      description:
        'Calculates elapsed days, daily per diem statutory interest (365-day year), total accrued interest, and total judgment payoff using the live Jazzy Management LLC formula (https://jazzymgmt.com/judgment-interest-calculator).',
      inputSchema: {
        principalAmount: z.number().positive().describe('Principal judgment amount in USD.'),
        annualInterestRatePercent: z
          .number()
          .positive()
          .describe('Annual statutory interest rate percentage (e.g., 9 for 9%).'),
        startDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
          .describe('Judgment entry start date in YYYY-MM-DD format.'),
        endDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
          .describe('Calculation end date in YYYY-MM-DD format (must be after startDate).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      try {
        const result = calculateJudgmentInterest(args);
        return jsonToolResponse(result);
      } catch (err) {
        return errorToolResponse(err instanceof Error ? err.message : 'Invalid date range');
      }
    },
  );

  // Tool 6: Max Allowable Offer (MAO) Calculator
  server.registerTool(
    'jazzy_max_allowable_offer',
    {
      title: 'Jazzy Management — Max Allowable Offer (MAO) Calculator',
      description:
        'Underwrites fix-and-flip properties using the live Jazzy Management LLC Max Allowable Offer formula: (ARV * investorRulePercent%) - estimatedRepairCosts (default 70% rule, https://jazzymgmt.com/max-allowable-offer-calculator).',
      inputSchema: {
        arv: z.number().positive().describe('After Repair Value (ARV) in USD.'),
        estimatedRepairCosts: z.number().min(0).describe('Estimated repair/rehab costs in USD.'),
        investorRulePercent: z
          .number()
          .gt(0)
          .lte(100)
          .default(70)
          .describe('Investor rule percentage (default 70%).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculateMaxAllowableOffer(args);
      return jsonToolResponse(result);
    },
  );

  // Tool 7: Rental Property Cash Flow & NOI Calculator
  server.registerTool(
    'jazzy_rental_property_cash_flow',
    {
      title: 'Jazzy Management — Rental Property Cash Flow & NOI Calculator',
      description:
        'Calculates vacancy loss, effective gross income, monthly & annual Net Operating Income (NOI), monthly & annual cash flow, and DSCR using the live Jazzy Management LLC formula (https://jazzymgmt.com/rental-property-cash-flow-calculator).',
      inputSchema: {
        grossMonthlyRent: z.number().min(0).describe('Gross monthly rental income in USD.'),
        vacancyRatePercent: z
          .number()
          .min(0)
          .max(100)
          .default(0)
          .describe('Estimated vacancy rate percentage (e.g., 5 for 5%).'),
        monthlyOperatingExpenses: z
          .number()
          .min(0)
          .describe(
            'Total monthly operating expenses in USD (taxes, insurance, HOA, management, maintenance).',
          ),
        monthlyMortgagePayment: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly mortgage principal & interest payment in USD (0 if owned free and clear).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculateRentalCashFlow(args);
      return jsonToolResponse(result);
    },
  );

  // =========================================================================
  // BRAND B: PurrTrack Holistic Feline (2 Read-Only Holistic Cat Tools)
  // Strictly natural/homeopathic/herbal/DIY — zero vet clinic or pharma
  // =========================================================================

  // Tool 8: Multi-Cat Wet/Dry Calorie & Dry-Bag Portion Calculator
  server.registerTool(
    'purrtrack_multi_cat_calorie_calculator',
    {
      title: 'PurrTrack — Multi-Cat Wet/Dry Calorie & Dry-Bag Portion Calculator',
      description:
        'Calculates per-cat and multi-cat household daily calorie targets, wet can fractional meals (up to 5 items/cat), +5 kcal topper taps, dry kibble portions (cups/oz/g), and exact PurrTrack dry-bag pantry calorie totals, visual bag levels (Full to 1/4), low-stock alerts, and runway days (https://app.mypurrtrack.com).',
      inputSchema: {
        cats: z
          .array(
            z.object({
              name: z.string().min(1).max(60).describe('Cat name (e.g., "Mochi").'),
              weightLbs: z.number().positive().max(45).optional().describe('Cat weight in pounds.'),
              weightKg: z.number().positive().max(20).optional().describe('Cat weight in kilograms.'),
              lifeStage: z
                .enum([
                  'indoor_neutered',
                  'active_adult',
                  'senior',
                  'weight_loss',
                  'underweight_recovery',
                  'kitten',
                ])
                .default('indoor_neutered')
                .describe('Feline life stage / activity profile for baseline estimation.'),
              customDailyCalorieGoal: z
                .number()
                .positive()
                .max(1500)
                .optional()
                .describe('Optional known personal daily calorie baseline in kcal.'),
              wetMeals: z
                .array(
                  z.object({
                    label: z.string().max(80).optional().describe('Optional wet food name.'),
                    kcalPerCan: z.number().min(0).describe('Total calories in one full can/pouch.'),
                    portionFraction: z
                      .number()
                      .min(0)
                      .max(10)
                      .describe('Fraction of can fed (e.g., 0.5 for half can, 1.5 for 1.5 cans).'),
                    canSizeOz: z.number().positive().optional().describe('Optional can size in oz.'),
                  }),
                )
                .max(5)
                .optional()
                .describe('Up to 5 wet food items/cans fed to this cat.'),
              dryPortion: z
                .object({
                  amount: z.number().min(0).describe('Quantity of dry/freeze-dried food fed.'),
                  unit: z.enum(['cup', 'oz', 'g']).describe('Portion unit: cup, oz, or g.'),
                })
                .optional()
                .describe('Optional dry food portion fed to this cat.'),
              topperTaps: z
                .number()
                .int()
                .min(0)
                .max(50)
                .default(0)
                .describe('PurrTrack Multi-Tap +5 kcal topper count (each tap adds +5 kcal).'),
            }),
          )
          .min(1)
          .max(25)
          .describe('One or more cat profiles in the household.'),
        dryBag: z
          .object({
            bagWeightValue: z.number().positive().describe('Printed dry bag weight value (e.g., 7).'),
            bagWeightUnit: z.enum(['lb', 'kg', 'oz']).default('lb').describe('Weight unit on the bag.'),
            kcalPerCup: z.number().min(0).optional().describe('Printed kcal per cup.'),
            kcalPerLb: z.number().min(0).optional().describe('Printed kcal per pound.'),
            kcalPerOz: z.number().min(0).optional().describe('Printed kcal per ounce.'),
            kcalPerKg: z.number().min(0).optional().describe('Printed kcal per kilogram (ME).'),
            openBagFraction: z
              .number()
              .min(0)
              .max(1)
              .default(1)
              .describe('Estimated fraction left in open bag (1=Full, 0.75=3/4, 0.6667=2/3, 0.5=1/2, 0.3333=1/3, 0.25=1/4).'),
            unopenedBagsCount: z
              .number()
              .int()
              .min(0)
              .default(0)
              .describe('Number of unopened backup bags in pantry.'),
          })
          .optional()
          .describe('Optional dry/freeze-dried bag specification for exact PurrTrack pantry & runway math.'),
        dryFoodKcalPerCup: z
          .number()
          .positive()
          .optional()
          .describe('Optional kcal per cup if dryBag is not supplied.'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      try {
        const result = calculateMultiCatCalories(args);
        return jsonToolResponse(result);
      } catch (err) {
        return errorToolResponse(
          err instanceof Error ? err.message : 'Unable to calculate feline calories',
        );
      }
    },
  );

  // Tool 9: Holistic Remedy Vault Symptom Lookup
  server.registerTool(
    'purrtrack_remedy_vault_lookup',
    {
      title: 'PurrTrack — Holistic Remedy Vault Symptom Lookup',
      description:
        'Searches PurrTrack’s live cached Holistic Remedy Vault JSON (https://www.mypurrtrack.com/remedy-vault) by feline symptom or wellness category. Strictly natural, homeopathic, herbal, whole-food, and DIY remedies with feline toxicity/safety warnings (zero vet clinic or pharmaceutical suggestions).',
      inputSchema: {
        symptomQuery: z
          .string()
          .min(1)
          .max(240)
          .describe(
            'Feline symptom, keyword, or holistic topic (e.g., "sneezing runny nose", "hairballs", "picky eater low appetite", "red gums", "urinary straining", "senior kidney support").',
          ),
        category: z
          .string()
          .max(80)
          .optional()
          .describe(
            'Optional Remedy Vault category filter (e.g., "Respiratory Health", "Digestion and Gut", "Urinary Health", "Kidney and Liver", "Calming and Stress", "Dental and Oral").',
          ),
        maxResults: z
          .number()
          .int()
          .min(1)
          .max(20)
          .default(8)
          .describe('Maximum number of matching Remedy Vault entries to return (1–20, default 8).'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const result = await lookupRemedyVault(args, remedyVaultClient);
        return jsonToolResponse(result);
      } catch (err) {
        return errorToolResponse(
          err instanceof Error
            ? `Failed to fetch live Remedy Vault catalog: ${err.message}`
            : 'Failed to fetch live Remedy Vault catalog',
        );
      }
    },
  );

  // Tool 10: PurrTrack Pet Expense & Multi-Cat Budget Calculator
  server.registerTool(
    'purrtrack_pet_expense_calculator',
    {
      title: 'PurrTrack — Multi-Cat Pet Expense & Holistic Budget Calculator',
      description:
        'Calculates multi-cat monthly, annual, weekly, daily, and per-cat care budgets across wet/dry/raw food, Smart Pantry staples, holistic supplements, litter, treats, and everyday care supplies, with direct links to save a private browser ledger & free PDF report at https://pet-expenses.mypurrtrack.com.',
      inputSchema: {
        catCount: z
          .number()
          .int()
          .min(1)
          .max(50)
          .default(1)
          .describe('Number of cats in the household (default 1).'),
        wetFoodMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly wet canned/pouch food spend in USD.'),
        dryFoodMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly dry or freeze-dried bag food spend in USD.'),
        rawOrHomemadeMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly raw meat or homemade cat food ingredients spend in USD.'),
        smartPantryStaplesMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly Smart Pantry staples spend (broths, goat milk powder, toppers) in USD.'),
        holisticSupplementsMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe(
            'Monthly natural/holistic supplements, herbs, cell salts, mushrooms, and omega oils spend in USD.',
          ),
        litterMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly litter and litter-box supply spend in USD.'),
        treatsMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly treats and quick snacks spend in USD.'),
        everydayCareAndSuppliesMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Monthly everyday care, stainless bowls, fountain filters, grooming, and toys spend in USD.'),
        emergencyReserveMonthly: z
          .number()
          .min(0)
          .default(0)
          .describe('Optional monthly savings reserve set aside for unexpected care in USD.'),
        customItems: z
          .array(
            z.object({
              label: z.string().min(1).max(80).describe('Custom expense item label.'),
              monthlyAmount: z.number().min(0).describe('Monthly spend in USD.'),
            }),
          )
          .max(15)
          .optional()
          .describe('Optional additional custom monthly feline care expense items.'),
        monthlyBudgetCap: z
          .number()
          .positive()
          .optional()
          .describe('Optional target monthly household budget cap in USD for under/over budget comparison.'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculatePetExpenses(args);
      return jsonToolResponse(result);
    },
  );

  // =========================================================================
  // BRAND A (JazzyBooks): 2 Live December 2026 Deterministic Bookkeeping &
  // 2026 IRS Tax Prep Tools — $79/yr Single-Profile | $149/yr Multi-Entity
  // Zero Plaid/credentials, zero database writes, zero calls/DFY
  // =========================================================================

  // Tool 11: JazzyBooks Amazon & Mixed Credit-Card Splitter
  server.registerTool(
    'jazzybooks_amazon_mixed_card_splitter',
    {
      title: 'JazzyBooks — Amazon & Mixed Credit-Card Order Splitter ($0.00 Card Balance Change)',
      description:
        'Deterministically splits mixed credit-card and Amazon order items into penny-exact Business Expenses, Cross-Entity intercompany splits, Personal/Owner Draw, Partial Gift-Card offsets, $0.00 Card Balance Change journal reclassification entries (for already-reconciled card statements), and 2026 Personal 1040 Side-List subtotals. Returns direct links to the Free Zero-Login 75-Row Browser Tool (https://books.jazzymgmt.com/amazon-splitter) and Full JazzyBooks (https://books.jazzymgmt.com).',
      inputSchema: {
        items: z
          .array(
            z.object({
              description: z
                .string()
                .min(1)
                .max(200)
                .describe('Item description (e.g., "Brother Laser Printer Toner", "Omron Blood Pressure Monitor").'),
              amount: z
                .number()
                .positive()
                .describe('Gross item total in USD including proportional tax/shipping (e.g., 84.99).'),
              category: z
                .string()
                .max(100)
                .optional()
                .describe(
                  'Optional category label (e.g., "Office Supplies", "Software", "Owner Draw", "Medical / OTC Supplies", "Charity — Cash (501c3)", "Political — Merch (Non-Deductible)").',
                ),
              allocation: z
                .enum([
                  'business',
                  'cross_entity',
                  'personal',
                  'side_list_medical',
                  'side_list_charity_cash',
                  'side_list_charity_items',
                  'side_list_non_deductible',
                  'side_list_other',
                ])
                .optional()
                .describe(
                  'Optional explicit bucket flag (inferred cleanly from category/targetEntity if omitted).',
                ),
              targetEntity: z
                .string()
                .max(80)
                .optional()
                .describe(
                  'Optional secondary entity name for cross-entity intercompany splits (e.g., "Oakwood Rentals LLC").',
                ),
              giftCardApplied: z
                .number()
                .min(0)
                .optional()
                .describe('Optional item-specific partial gift-card amount applied in USD.'),
            }),
          )
          .min(1)
          .max(200)
          .describe('Mixed credit-card or Amazon order items to split deterministically to the penny.'),
        giftCardApplied: z
          .number()
          .min(0)
          .default(0)
          .describe(
            'Optional order-level partial Amazon Gift Card / promo balance applied in USD (apportioned penny-exact across items).',
          ),
        isCardStatementReconciled: z
          .boolean()
          .default(true)
          .describe(
            'Whether the credit card statement containing the charge is already reconciled (default true: activates $0.00 Card Balance Change reclassification mode).',
          ),
        primaryEntityName: z
          .string()
          .max(80)
          .optional()
          .describe('Optional paying business entity name (default "Primary Business").'),
        cardAccountName: z
          .string()
          .max(80)
          .optional()
          .describe('Optional credit card account name (default "Mixed Business/Personal Credit Card").'),
        reconciledSuspenseAccount: z
          .string()
          .max(100)
          .optional()
          .describe(
            'Optional clearing/suspense account credited in $0.00 Card Balance Change mode (default "Uncategorized Card Charges (Reclassification Offset)").',
          ),
        orderId: z
          .string()
          .max(60)
          .optional()
          .describe('Optional Amazon Order ID or statement reference.'),
        orderDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
          .optional()
          .describe('Optional order or charge date in YYYY-MM-DD format.'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
      _meta: { icon: JAZZYBOOKS_URLS.icon512 },
    },
    async (args) => {
      try {
        const result = calculateAmazonMixedCardSplit(args);
        return jsonToolResponse(result);
      } catch (err) {
        return errorToolResponse(
          err instanceof Error ? err.message : 'Unable to split mixed card order items',
        );
      }
    },
  );

  // Tool 12: JazzyBooks 2026 IRS Schedule C & Personal 1040 Side-List Estimator
  server.registerTool(
    'jazzybooks_2026_schedule_c_and_1040_estimator',
    {
      title: 'JazzyBooks — 2026 IRS Schedule C (Lines 8–27b) & Personal 1040 Side-List Estimator',
      description:
        'Deterministically maps categorized revenues/expenses, 2026 IRS split-year business mileage ($0.725/mi Jan–Jun H1 & $0.76/mi Jul–Dec H2), non-deductible exclusions (e.g., Political Contributions & 50% nondeductible meals), and 2026 Personal 1040 Side-Lists (Medical > 7.5% AGI threshold + permanent 2026 IRS $1,000 Single / $2,000 MFJ Standard Deduction Cash Charity rule) into exact 2026 Schedule C (Lines 8–27b) totals for Single-Member LLCs and non-LLC Sole Proprietors (https://books.jazzymgmt.com).',
      inputSchema: {
        entityType: z
          .enum(['single_member_llc', 'sole_prop_no_llc'])
          .default('sole_prop_no_llc')
          .describe(
            'Entity profile: "single_member_llc" or "sole_prop_no_llc" (no LLC required to file Schedule C).',
          ),
        filingStatus: z
          .enum([
            'single',
            'married_filing_jointly',
            'married_filing_separately',
            'head_of_household',
          ])
          .default('single')
          .describe(
            '2026 Form 1040 filing status (sets the permanent 2026 Standard Deduction Cash Charity cap: $1,000 Single / $2,000 MFJ).',
          ),
        deductionMethod: z
          .enum(['standard', 'itemized'])
          .default('standard')
          .describe(
            '2026 Form 1040 deduction method ("standard" applies $1k/$2k cash charity rule; "itemized" applies 0.5% AGI charity floor).',
          ),
        estimatedAgi: z
          .number()
          .min(0)
          .optional()
          .describe(
            'Optional estimated 2026 Adjusted Gross Income (AGI) in USD for the 7.5% Medical floor and 0.5% itemized charity floor (defaults to Schedule C Net Profit if omitted).',
          ),
        grossReceipts: z
          .number()
          .min(0)
          .optional()
          .describe('Optional Schedule C Line 1 gross receipts/sales in USD (added to revenues array).'),
        returnsAndAllowances: z
          .number()
          .min(0)
          .default(0)
          .describe('Optional Schedule C Line 2 returns and allowances in USD.'),
        costOfGoodsSold: z
          .number()
          .min(0)
          .default(0)
          .describe('Optional Schedule C Line 4 Cost of Goods Sold (COGS) in USD.'),
        otherBusinessIncome: z
          .number()
          .min(0)
          .optional()
          .describe('Optional Schedule C Line 6 other business income (e.g., cashback/grants) in USD.'),
        revenues: z
          .array(
            z.object({
              description: z.string().max(160).optional().describe('Revenue description.'),
              category: z.string().max(100).optional().describe('Revenue category.'),
              amount: z.number().min(0).describe('Revenue amount in USD.'),
              scheduleCLine: z
                .enum(['line_1', 'line_6'])
                .optional()
                .describe('Optional explicit Schedule C income line (line_1 or line_6).'),
            }),
          )
          .max(200)
          .optional()
          .describe('Optional categorized business revenue entries.'),
        expenses: z
          .array(
            z.object({
              description: z.string().max(160).optional().describe('Expense description.'),
              category: z
                .string()
                .min(1)
                .max(100)
                .describe(
                  'Expense category (e.g., "Advertising", "Contract Labor", "Office Supplies", "Software", "Business Meals", "Political Contributions").',
                ),
              amount: z.number().min(0).describe('Gross expense amount in USD (50% statutory limit auto-applied to Business Meals Line 24b).'),
              scheduleCLine: z
                .enum([
                  'line_8',
                  'line_9',
                  'line_10',
                  'line_11',
                  'line_12',
                  'line_13',
                  'line_14',
                  'line_15',
                  'line_16a',
                  'line_16b',
                  'line_17',
                  'line_18',
                  'line_19',
                  'line_20a',
                  'line_20b',
                  'line_21',
                  'line_22',
                  'line_23',
                  'line_24a',
                  'line_24b',
                  'line_25',
                  'line_26',
                  'line_27a',
                  'line_27b',
                  'non_deductible',
                ])
                .optional()
                .describe('Optional explicit Schedule C line override (Lines 8–27b) or non_deductible.'),
              isNonDeductible: z
                .boolean()
                .optional()
                .describe('Set true to force exclusion from Schedule C.'),
            }),
          )
          .max(250)
          .optional()
          .describe('Categorized business expense items mapped deterministically into Schedule C Lines 8–27b.'),
        mileage2026: z
          .object({
            h1BusinessMiles: z
              .number()
              .min(0)
              .default(0)
              .describe('Business miles driven Jan 1 – Jun 30, 2026 (2026 IRS H1 rate: $0.725/mile).'),
            h2BusinessMiles: z
              .number()
              .min(0)
              .default(0)
              .describe('Business miles driven Jul 1 – Dec 31, 2026 (2026 IRS H2 rate: $0.76/mile).'),
            medicalMilesH1: z
              .number()
              .min(0)
              .default(0)
              .describe('Optional medical miles driven Jan 1 – Jun 30, 2026 ($0.205/mile).'),
            medicalMilesH2: z
              .number()
              .min(0)
              .default(0)
              .describe('Optional medical miles driven Jul 1 – Dec 31, 2026 ($0.235/mile).'),
            charitableMiles: z
              .number()
              .min(0)
              .default(0)
              .describe('Optional charitable service miles driven in 2026 ($0.14/mile).'),
          })
          .optional()
          .describe('Optional 2026 split-year IRS standard mileage inputs.'),
        nonDeductibleItems: z
          .array(
            z.object({
              description: z.string().min(1).max(160).describe('Non-deductible item description.'),
              category: z.string().max(100).optional().describe('Category (e.g., "Political Contributions", "Owner Draw").'),
              amount: z.number().min(0).describe('Excluded amount in USD.'),
            }),
          )
          .max(100)
          .optional()
          .describe('Optional explicit non-deductible exclusions tracked outside Schedule C.'),
        homeOfficeDeduction: z
          .number()
          .min(0)
          .default(0)
          .describe('Optional Schedule C Line 30 Form 8829 / Simplified Home Office deduction in USD.'),
        personal1040SideLists: z
          .object({
            medicalOutOfPocket: z
              .number()
              .min(0)
              .default(0)
              .describe('Qualified out-of-pocket medical/dental/vision expenses in USD (tested against 7.5% AGI threshold).'),
            cashCharity501c3: z
              .number()
              .min(0)
              .default(0)
              .describe(
                'Qualifying 2026 cash/check/card donations to 501(c)(3) public charities in USD (eligible for permanent $1,000 Single / $2,000 MFJ Standard Deduction rule).',
              ),
            donatedItemsThriftValue: z
              .number()
              .min(0)
              .default(0)
              .describe('Non-cash donated goods thrift value in USD (Schedule A itemizers only).'),
            politicalContributions: z
              .number()
              .min(0)
              .default(0)
              .describe('Political contributions or campaign merch in USD (tracked for awareness; $0.00 deductible).'),
            personalGiftsOrCrowdfunding: z
              .number()
              .min(0)
              .default(0)
              .describe('Personal gifts or individual crowdfunding in USD ($0.00 deductible).'),
            saltAndPropertyTax: z
              .number()
              .min(0)
              .default(0)
              .describe('Optional state/local & property taxes tracked on Personal 1040 Side-List in USD.'),
          })
          .optional()
          .describe('Optional 2026 Personal 1040 Side-List totals ($0.00 Schedule C business book impact).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
      _meta: { icon: JAZZYBOOKS_URLS.icon512 },
    },
    async (args) => {
      const result = calculate2026ScheduleCAnd1040(args);
      return jsonToolResponse(result);
    },
  );

  // =========================================================================
  // BRAND A (LIVE DATA FEEDS): 7 Public-Data & Financial Automation APIs
  // Powered by https://jazzymgmt-feeds.cloud.run with safe MCP preview caps
  // and direct API.market / Apify Store / Postman links for full volume.
  // =========================================================================

  // Tool 13: SEC EDGAR Company Filings & Form 4 Insider API
  server.registerTool(
    'jazzy_sec_edgar_filings',
    {
      title: 'Jazzy Management — SEC EDGAR Company Filings & Form 4 Insider Monitor',
      description:
        'Queries live SEC EDGAR 10-K, 10-Q, 8-K, S-1, 13F, and Form 4 insider filings by stock ticker, CIK, form type, or full-text search. Read-only preview slice with API.market and Apify Store links for full volume.',
      inputSchema: {
        tickers: z
          .string()
          .max(120)
          .default('AAPL,MSFT')
          .describe('Comma-separated U.S. stock ticker symbols (e.g., "AAPL,MSFT,NVDA").'),
        ciks: z
          .string()
          .max(120)
          .optional()
          .describe('Optional comma-separated SEC CIK numbers.'),
        searchQuery: z
          .string()
          .max(160)
          .optional()
          .describe('Optional full-text EFTS search query across SEC EDGAR filings.'),
        formTypes: z
          .string()
          .max(80)
          .default('10-K,10-Q,8-K,4')
          .describe('Comma-separated SEC form types (e.g., "10-K,10-Q,8-K,4,13F-HR,S-1").'),
        startDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
          .optional()
          .describe('Optional start date filter in YYYY-MM-DD format.'),
        maxResults: z
          .number()
          .int()
          .min(1)
          .max(15)
          .default(10)
          .describe('Maximum filings returned in MCP preview mode (1 to 15).'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const data = await dataFeedsClient.getJson('/v1/sec-filings', {
          tickers: args.tickers,
          ciks: args.ciks,
          searchQuery: args.searchQuery,
          formTypes: args.formTypes,
          startDate: args.startDate,
          maxResults: args.maxResults,
        });
        return jsonToolResponse({
          data,
          marketplaceAndBulkAccess: buildFeedLinks(
            'sec-edgar-filings-api',
            'jazzy-sec-edgar-filings-monitor',
          ),
        });
      } catch (err) {
        return errorToolResponse(err instanceof Error ? err.message : 'SEC EDGAR lookup failed');
      }
    },
  );

  // Tool 14: U.S. Federal Contracts, Awards & Grants API
  server.registerTool(
    'jazzy_us_gov_contracts_grants',
    {
      title: 'Jazzy Management — U.S. Federal Contracts, Awards & Grants Monitor',
      description:
        'Searches live SAM.gov solicitations, USASpending.gov federal contract awards, and Grants.gov open funding opportunities in one unified read-only query. Includes API.market and Apify Store links for high-volume usage.',
      inputSchema: {
        keyword: z
          .string()
          .min(1)
          .max(120)
          .default('software')
          .describe('Industry, capability, or topic keyword (e.g., "software", "cybersecurity", "solar").'),
        sources: z
          .string()
          .max(60)
          .default('sam,usaspending,grants')
          .describe('Comma-separated federal sources: sam, usaspending, grants.'),
        maxPerSource: z
          .number()
          .int()
          .min(1)
          .max(10)
          .default(5)
          .describe('Maximum records returned per federal source in MCP preview mode (1 to 10).'),
        startDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
          .default('2026-01-01')
          .describe('USASpending contract award start date in YYYY-MM-DD format.'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const data = await dataFeedsClient.getJson('/v1/us-gov-contracts', {
          keyword: args.keyword,
          sources: args.sources,
          maxPerSource: args.maxPerSource,
          startDate: args.startDate,
        });
        return jsonToolResponse({
          data,
          marketplaceAndBulkAccess: buildFeedLinks(
            'us-gov-contracts-grants-api',
            'jazzy-us-gov-contracts-monitor',
          ),
        });
      } catch (err) {
        return errorToolResponse(
          err instanceof Error ? err.message : 'Federal contracts & grants lookup failed',
        );
      }
    },
  );

  // Tool 15: ClinicalTrials.gov Live Study Monitor API (v2)
  server.registerTool(
    'jazzy_clinical_trials_v2',
    {
      title: 'Jazzy Management — ClinicalTrials.gov Live Study Monitor (v2)',
      description:
        'Queries live recruiting and completed ClinicalTrials.gov v2 studies by condition, search term, intervention, lead sponsor, location, and recruitment status. Read-only research feed with API.market and Apify Store links.',
      inputSchema: {
        condition: z
          .string()
          .max(120)
          .default('diabetes')
          .describe('Health condition or research area (e.g., "diabetes", "oncology", "asthma").'),
        term: z.string().max(120).optional().describe('Optional general search keyword.'),
        intervention: z
          .string()
          .max(120)
          .optional()
          .describe('Optional intervention or treatment filter.'),
        sponsor: z.string().max(120).optional().describe('Optional lead sponsor organization.'),
        location: z.string().max(120).optional().describe('Optional city, state, or country filter.'),
        statuses: z
          .string()
          .max(120)
          .default('RECRUITING')
          .describe('Comma-separated statuses (e.g., "RECRUITING,NOT_YET_RECRUITING,COMPLETED").'),
        maxResults: z
          .number()
          .int()
          .min(1)
          .max(15)
          .default(10)
          .describe('Maximum study records returned in MCP preview mode (1 to 15).'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const data = await dataFeedsClient.getJson('/v1/clinical-trials', {
          condition: args.condition,
          term: args.term,
          intervention: args.intervention,
          sponsor: args.sponsor,
          location: args.location,
          statuses: args.statuses,
          maxResults: args.maxResults,
        });
        return jsonToolResponse({
          data,
          marketplaceAndBulkAccess: buildFeedLinks(
            'clinical-trials-v2-api',
            'jazzy-clinical-trials-monitor',
          ),
        });
      } catch (err) {
        return errorToolResponse(err instanceof Error ? err.message : 'ClinicalTrials lookup failed');
      }
    },
  );

  // Tool 16: Apple Podcasts Directory & RSS Episode API
  server.registerTool(
    'jazzy_apple_podcasts_rss',
    {
      title: 'Jazzy Management — Apple Podcasts Directory & RSS Episode Monitor',
      description:
        'Searches Apple Podcasts shows by topic or collection ID and parses live public RSS feeds for public host emails, show descriptions, and recent episodes. Read-only feed with API.market and Apify Store links.',
      inputSchema: {
        searchTerms: z
          .string()
          .max(120)
          .default('entrepreneur')
          .describe('Comma-separated podcast topics or keywords.'),
        podcastIds: z
          .string()
          .max(120)
          .optional()
          .describe('Optional comma-separated Apple Podcasts collection IDs.'),
        country: z
          .string()
          .length(2)
          .default('us')
          .describe('2-letter Apple storefront country code (e.g., "us", "gb", "ca").'),
        maxShowsPerTerm: z
          .number()
          .int()
          .min(1)
          .max(10)
          .default(5)
          .describe('Maximum shows per search term (1 to 10).'),
        includeEpisodes: z
          .boolean()
          .default(true)
          .describe('Parse live RSS feeds for recent episodes and public host emails.'),
        maxEpisodesPerShow: z
          .number()
          .int()
          .min(1)
          .max(5)
          .default(3)
          .describe('Maximum recent episodes returned per show (1 to 5).'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const data = await dataFeedsClient.getJson('/v1/apple-podcasts', {
          searchTerms: args.searchTerms,
          podcastIds: args.podcastIds,
          country: args.country,
          maxShowsPerTerm: args.maxShowsPerTerm,
          includeEpisodes: args.includeEpisodes,
          maxEpisodesPerShow: args.maxEpisodesPerShow,
        });
        return jsonToolResponse({
          data,
          marketplaceAndBulkAccess: buildFeedLinks(
            'apple-podcasts-rss-api',
            'jazzy-apple-podcasts-monitor',
          ),
        });
      } catch (err) {
        return errorToolResponse(err instanceof Error ? err.message : 'Apple Podcasts lookup failed');
      }
    },
  );

  // Tool 17: Greenhouse, Lever & Ashby Tech Job Board API
  server.registerTool(
    'jazzy_tech_jobs_board',
    {
      title: 'Jazzy Management — Greenhouse, Lever & Ashby Tech Job Board Monitor',
      description:
        'Fetches normalized live tech and startup job postings directly from Greenhouse, Lever, and Ashby public ATS boards with keyword, remote-only, and location filters. Read-only feed with API.market and Apify Store links.',
      inputSchema: {
        greenhouse: z
          .string()
          .max(120)
          .default('stripe')
          .describe('Comma-separated Greenhouse company board slugs (e.g., "stripe,airbnb").'),
        lever: z
          .string()
          .max(120)
          .default('palantir')
          .describe('Comma-separated Lever company board slugs.'),
        ashby: z
          .string()
          .max(120)
          .default('openai')
          .describe('Comma-separated Ashby company board slugs (e.g., "openai,ramp").'),
        keywords: z
          .string()
          .max(120)
          .optional()
          .describe('Optional comma-separated keyword filters.'),
        location: z
          .string()
          .max(120)
          .optional()
          .describe('Optional location filter (e.g., "New York", "Austin").'),
        remoteOnly: z
          .boolean()
          .default(false)
          .describe('Set true to return only remote-eligible roles.'),
        maxJobs: z
          .number()
          .int()
          .min(1)
          .max(25)
          .default(15)
          .describe('Maximum job postings returned in MCP preview mode (1 to 25).'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const data = await dataFeedsClient.getJson('/v1/tech-jobs', {
          greenhouse: args.greenhouse,
          lever: args.lever,
          ashby: args.ashby,
          keywords: args.keywords,
          location: args.location,
          remoteOnly: args.remoteOnly,
          maxJobs: args.maxJobs,
        });
        return jsonToolResponse({
          data,
          marketplaceAndBulkAccess: buildFeedLinks('tech-jobs-board-api', 'jazzy-tech-jobs-monitor'),
        });
      } catch (err) {
        return errorToolResponse(err instanceof Error ? err.message : 'Tech jobs lookup failed');
      }
    },
  );

  // Tool 18: Apple App Store Search & Customer Reviews API
  server.registerTool(
    'jazzy_apple_appstore_reviews',
    {
      title: 'Jazzy Management — Apple App Store Search & Customer Reviews Monitor',
      description:
        'Extracts live iOS and macOS App Store metadata, ratings, versions, and star-filtered customer reviews across global country storefronts. Read-only feed with API.market and Apify Store links.',
      inputSchema: {
        searchTerms: z
          .string()
          .max(120)
          .default('notion')
          .describe('Comma-separated App Store search keywords.'),
        appIds: z
          .string()
          .max(120)
          .optional()
          .describe('Optional comma-separated numeric Apple App IDs.'),
        country: z
          .string()
          .length(2)
          .default('us')
          .describe('2-letter Apple storefront country code (e.g., "us", "gb", "ca").'),
        maxAppsPerTerm: z
          .number()
          .int()
          .min(1)
          .max(10)
          .default(5)
          .describe('Maximum apps returned per search term (1 to 10).'),
        includeReviews: z
          .boolean()
          .default(true)
          .describe('Include recent customer reviews alongside app metadata.'),
        maxReviewsTotal: z
          .number()
          .int()
          .min(1)
          .max(20)
          .default(10)
          .describe('Maximum customer reviews returned in MCP preview mode (1 to 20).'),
        minReviewRating: z
          .number()
          .int()
          .min(1)
          .max(5)
          .default(1)
          .describe('Minimum star rating filter (1 to 5).'),
        maxReviewRating: z
          .number()
          .int()
          .min(1)
          .max(5)
          .default(5)
          .describe('Maximum star rating filter (1 to 5).'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const data = await dataFeedsClient.getJson('/v1/apple-appstore', {
          searchTerms: args.searchTerms,
          appIds: args.appIds,
          country: args.country,
          maxAppsPerTerm: args.maxAppsPerTerm,
          includeReviews: args.includeReviews,
          maxReviewsTotal: args.maxReviewsTotal,
          minReviewRating: args.minReviewRating,
          maxReviewRating: args.maxReviewRating,
        });
        return jsonToolResponse({
          data,
          marketplaceAndBulkAccess: buildFeedLinks(
            'apple-appstore-reviews-api',
            'jazzy-apple-appstore-monitor',
          ),
        });
      } catch (err) {
        return errorToolResponse(
          err instanceof Error ? err.message : 'Apple App Store lookup failed',
        );
      }
    },
  );

  // Tool 19: Bank CSV Reconciler & Amazon Receipt Splitter API
  server.registerTool(
    'jazzy_bank_csv_reconciler',
    {
      title: 'Jazzy Management — Bank CSV Reconciler & Amazon Receipt Splitter',
      description:
        'Penny-accurate integer-cent bank CSV bookkeeping and Amazon/Costco/Target mixed-order receipt splitter returning balanced IRS Schedule C category totals plus duplicate and large-outlier audit flags. Zero-storage stateless processing.',
      inputSchema: {
        bankCsv: z
          .string()
          .min(5)
          .max(40000)
          .describe(
            'Raw CSV string with transaction rows (e.g., "Date,Description,Amount,OrderId\\n2026-12-01,AMAZON MARKETPLACE,-124.50,AMZ-9910").',
          ),
        expensesArePositive: z
          .boolean()
          .default(false)
          .describe('Set true if your CSV formats expenses as positive numbers.'),
        largeOutlierThresholdUsd: z
          .number()
          .positive()
          .default(2500)
          .describe('Dollar threshold above which transactions are flagged as large outliers.'),
        mixedOrders: z
          .array(z.record(z.unknown()))
          .max(50)
          .optional()
          .describe('Optional array of mixed-cart order breakdowns to allocate across business and personal categories.'),
      },
      annotations: READ_ONLY_LIVE_JSON_ANNOTATIONS,
    },
    async (args) => {
      try {
        const data = await dataFeedsClient.postJson('/v1/csv-reconciler', {
          bankCsv: args.bankCsv,
          expensesArePositive: args.expensesArePositive,
          largeOutlierThresholdUsd: args.largeOutlierThresholdUsd,
          mixedOrders: args.mixedOrders ?? [],
        });
        return jsonToolResponse({
          data,
          marketplaceAndBulkAccess: buildFeedLinks(
            'bank-csv-reconciler-api',
            'jazzy-csv-reconciler',
          ),
        });
      } catch (err) {
        return errorToolResponse(
          err instanceof Error ? err.message : 'Bank CSV reconciliation failed',
        );
      }
    },
  );

  // Tool 20: JazzySend Email Marketing Cost Savings, Plan & Daily Send Pacing Calculator
  server.registerTool(
    'jazzysend_email_roi_and_pacing_calculator',
    {
      title: 'JazzySend — Email Marketing Cost Savings, Plan & Daily Send Pacing Calculator',
      description:
        'Calculates exact annual savings vs. Mailchimp, Constant Contact, ConvertKit, ActiveCampaign, or Klaviyo, recommends the right JazzySend self-serve tier (1 to 3 isolated brand workspaces, Resend BYOK delivery), and builds an automatic daily send pacing schedule (e.g., 90 emails/day spaced 24h 15m apart). Includes direct links to https://jazzysend.com and the zero-signup dashboard preview.',
      inputSchema: {
        contacts: z
          .number()
          .int()
          .positive()
          .max(100000)
          .describe('Total active email contacts across your workspace(s) (e.g., 2500).'),
        monthlyEmails: z
          .number()
          .int()
          .positive()
          .max(500000)
          .optional()
          .describe('Estimated total emails sent per month (defaults to contacts * 4).'),
        brands: z
          .number()
          .int()
          .min(1)
          .max(3)
          .default(1)
          .describe('Number of separate LLCs or brands needing isolated workspaces (1 to 3).'),
        needsAutomationsAndDrips: z
          .boolean()
          .default(true)
          .describe('Set true if you need tag-triggered welcome emails and multi-step drip sequences.'),
        dailySendLimit: z
          .number()
          .int()
          .positive()
          .max(50000)
          .default(90)
          .describe('Optional daily send cap for domain warm-up or Resend free-tier pacing (default 90/day).'),
        currentProvider: z
          .enum([
            'mailchimp',
            'constant_contact',
            'convertkit',
            'activecampaign',
            'klaviyo',
            'generic_legacy',
          ])
          .default('mailchimp')
          .describe('Legacy email marketing provider to compare annual costs against.'),
        billingCycle: z
          .enum(['annual', 'monthly'])
          .default('annual')
          .describe('Preferred JazzySend billing cycle (annual saves 2 months free).'),
      },
      annotations: READ_ONLY_LOCAL_ANNOTATIONS,
    },
    async (args) => {
      const result = calculateJazzySendRoiAndPacing(args);
      return jsonToolResponse(result);
    },
  );

  return server;
}
