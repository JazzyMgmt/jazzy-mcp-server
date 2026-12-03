import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { calculateBillableHourLeakage } from '../calculators/billableHourLeakage.js';
import { calculateBrrrr } from '../calculators/brrrr.js';
import { calculateIntakeConversion } from '../calculators/intakeConversion.js';
import { calculateIoltaReconciliation } from '../calculators/ioltaReconciliation.js';
import { calculateJudgmentInterest } from '../calculators/judgmentInterest.js';
import { calculateMaxAllowableOffer } from '../calculators/maxAllowableOffer.js';
import { calculateRentalCashFlow } from '../calculators/rentalCashFlow.js';
import { calculateMultiCatCalories } from '../purrtrack/calorieCalculator.js';
import { calculatePetExpenses } from '../purrtrack/petExpenseCalculator.js';
import { defaultRemedyVaultClient, type RemedyVaultClient } from '../purrtrack/remedyVaultClient.js';
import { lookupRemedyVault } from '../purrtrack/remedyVaultLookup.js';

export const SERVER_NAME = 'io.github.JazzyMgmt/jazzy-mcp-server';
export const SERVER_VERSION = '1.0.0';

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
}

export function createJazzyMcpServer(options?: CreateServerOptions): McpServer {
  const remedyVaultClient = options?.remedyVaultClient ?? defaultRemedyVaultClient;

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

  return server;
}
