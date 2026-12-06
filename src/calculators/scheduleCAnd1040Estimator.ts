import {
  createJazzyBooksBrandFooter,
  formatUsd,
  fromCents,
  JAZZYBOOKS_PRICING,
  JAZZYBOOKS_URLS,
  toCents,
  type JazzyBooksBrandFooter,
} from '../brands.js';

export const IRS_2026_MILEAGE_RATES = {
  businessH1: 0.725, // Jan 1 – Jun 30, 2026 (IRS Notice 2026-10)
  businessH2: 0.76, // Jul 1 – Dec 31, 2026 (IRS Announcement 2026-11)
  medicalH1: 0.205, // Jan 1 – Jun 30, 2026
  medicalH2: 0.235, // Jul 1 – Dec 31, 2026
  charitable: 0.14, // Full year 2026 (statutory)
} as const;

export const IRS_2026_STANDARD_CHARITY_CAPS = {
  single: 1000,
  married_filing_jointly: 2000,
  married_filing_separately: 1000,
  head_of_household: 1000,
} as const;

export const IRS_2026_MEDICAL_AGI_FLOOR_RATE = 0.075;
export const IRS_2026_ITEMIZED_CHARITY_AGI_FLOOR_RATE = 0.005;

export type EntityProfileType = 'single_member_llc' | 'sole_prop_no_llc';
export type FilingStatus2026 =
  | 'single'
  | 'married_filing_jointly'
  | 'married_filing_separately'
  | 'head_of_household';
export type DeductionMethod2026 = 'standard' | 'itemized';

export type ScheduleCExpenseLineKey =
  | 'line_8'
  | 'line_9'
  | 'line_10'
  | 'line_11'
  | 'line_12'
  | 'line_13'
  | 'line_14'
  | 'line_15'
  | 'line_16a'
  | 'line_16b'
  | 'line_17'
  | 'line_18'
  | 'line_19'
  | 'line_20a'
  | 'line_20b'
  | 'line_21'
  | 'line_22'
  | 'line_23'
  | 'line_24a'
  | 'line_24b'
  | 'line_25'
  | 'line_26'
  | 'line_27a'
  | 'line_27b';

export interface ScheduleCRevenueItemInput {
  description?: string;
  category?: string;
  amount: number;
  scheduleCLine?: 'line_1' | 'line_6';
}

export interface ScheduleCExpenseItemInput {
  description?: string;
  category: string;
  amount: number;
  scheduleCLine?: ScheduleCExpenseLineKey | 'non_deductible';
  isNonDeductible?: boolean;
}

export interface NonDeductibleItemInput {
  description: string;
  category?: string;
  amount: number;
}

export interface Mileage2026Input {
  h1BusinessMiles?: number;
  h2BusinessMiles?: number;
  medicalMilesH1?: number;
  medicalMilesH2?: number;
  charitableMiles?: number;
}

export interface Personal1040SideListsInput {
  medicalOutOfPocket?: number;
  cashCharity501c3?: number;
  donatedItemsThriftValue?: number;
  politicalContributions?: number;
  personalGiftsOrCrowdfunding?: number;
  saltAndPropertyTax?: number;
}

export interface ScheduleCAnd1040EstimatorInput {
  entityType?: EntityProfileType;
  filingStatus?: FilingStatus2026;
  deductionMethod?: DeductionMethod2026;
  estimatedAgi?: number;
  grossReceipts?: number;
  returnsAndAllowances?: number;
  costOfGoodsSold?: number;
  otherBusinessIncome?: number;
  revenues?: ScheduleCRevenueItemInput[];
  expenses?: ScheduleCExpenseItemInput[];
  mileage2026?: Mileage2026Input;
  nonDeductibleItems?: NonDeductibleItemInput[];
  homeOfficeDeduction?: number;
  personal1040SideLists?: Personal1040SideListsInput;
}

interface ScheduleCLineDefinition {
  key: ScheduleCExpenseLineKey;
  line: string;
  label: string;
}

const SCHEDULE_C_LINE_DEFINITIONS: readonly ScheduleCLineDefinition[] = [
  { key: 'line_8', line: 'Line 8', label: 'Advertising' },
  { key: 'line_9', line: 'Line 9', label: 'Car and truck expenses' },
  { key: 'line_10', line: 'Line 10', label: 'Commissions and fees' },
  { key: 'line_11', line: 'Line 11', label: 'Contract labor' },
  { key: 'line_12', line: 'Line 12', label: 'Depletion' },
  { key: 'line_13', line: 'Line 13', label: 'Depreciation and section 179' },
  { key: 'line_14', line: 'Line 14', label: 'Employee benefit programs' },
  { key: 'line_15', line: 'Line 15', label: 'Insurance (other than health)' },
  { key: 'line_16a', line: 'Line 16a', label: 'Interest — Mortgage' },
  { key: 'line_16b', line: 'Line 16b', label: 'Interest — Other' },
  { key: 'line_17', line: 'Line 17', label: 'Legal and professional services' },
  { key: 'line_18', line: 'Line 18', label: 'Office expense' },
  { key: 'line_19', line: 'Line 19', label: 'Pension and profit-sharing plans' },
  { key: 'line_20a', line: 'Line 20a', label: 'Rent or lease — Vehicles, machinery, equipment' },
  { key: 'line_20b', line: 'Line 20b', label: 'Rent or lease — Other business property' },
  { key: 'line_21', line: 'Line 21', label: 'Repairs and maintenance' },
  { key: 'line_22', line: 'Line 22', label: 'Supplies' },
  { key: 'line_23', line: 'Line 23', label: 'Taxes and licenses' },
  { key: 'line_24a', line: 'Line 24a', label: 'Travel' },
  { key: 'line_24b', line: 'Line 24b', label: 'Deductible meals (50% statutory limit)' },
  { key: 'line_25', line: 'Line 25', label: 'Utilities' },
  { key: 'line_26', line: 'Line 26', label: 'Wages' },
  { key: 'line_27a', line: 'Line 27a', label: 'Energy efficient commercial buildings deduction' },
  { key: 'line_27b', line: 'Line 27b', label: 'Other expenses (Part V — Software, Merchant/Bank Fees, etc.)' },
];

export interface ScheduleCLineBreakdown {
  key: ScheduleCExpenseLineKey;
  line: string;
  label: string;
  amount: number;
  formattedAmount: string;
  itemCount: number;
  notes?: string;
}

export interface ExcludedItemDetail {
  description: string;
  category: string;
  amount: number;
  formattedAmount: string;
  reason: string;
}

export interface ScheduleCAnd1040EstimatorResult {
  taxYear: 2026;
  entityProfile: {
    entityType: EntityProfileType;
    label: string;
    requiresLlc: false;
    filingNote: string;
  };
  scheduleC: {
    income: {
      line1GrossReceipts: number;
      line2ReturnsAndAllowances: number;
      line3NetReceipts: number;
      line4CostOfGoodsSold: number;
      line5GrossProfit: number;
      line6OtherIncome: number;
      line7GrossIncome: number;
      formattedLine7GrossIncome: string;
    };
    expensesLines8To27b: ScheduleCLineBreakdown[];
    activeExpenseLines: ScheduleCLineBreakdown[];
    partVOtherExpensesDetail: Array<{
      description: string;
      category: string;
      amount: number;
      formattedAmount: string;
    }>;
    line28TotalExpenses: number;
    line29TentativeProfitOrLoss: number;
    line30HomeOfficeDeduction: number;
    homeOfficeCarryoverTo2027: number;
    line31NetProfitOrLoss: number;
    formattedLine28TotalExpenses: string;
    formattedLine31NetProfitOrLoss: string;
    selfEmploymentTaxReference: {
      subjectToSeTax: boolean;
      seTaxableEarnings92Point35Percent: number;
      estimatedSelfEmploymentTax15Point3Percent: number;
      estimatedHalfSeTaxAdjustment: number;
      formattedEstimatedSelfEmploymentTax: string;
    };
  };
  mileage2026: {
    businessH1Miles: number;
    businessH1Rate: typeof IRS_2026_MILEAGE_RATES.businessH1;
    businessH1Deduction: number;
    businessH2Miles: number;
    businessH2Rate: typeof IRS_2026_MILEAGE_RATES.businessH2;
    businessH2Deduction: number;
    totalBusinessMiles: number;
    totalBusinessMileageDeduction: number;
    formattedTotalBusinessMileageDeduction: string;
    scheduleCLineApplied: 'Line 9';
    irsAuthority: string;
    actualAutoOverlapWarning?: string;
  };
  nonDeductibleExclusions: {
    totalExcludedAmount: number;
    formattedTotalExcludedAmount: string;
    items: ExcludedItemDetail[];
  };
  personal1040SideLists: {
    scheduleCImpact: 0;
    formattedScheduleCImpact: '$0.00';
    filingStatus: FilingStatus2026;
    deductionMethod: DeductionMethod2026;
    agiUsedForThresholds: number;
    agiSource: 'user_provided' | 'estimated_from_schedule_c_net_profit';
    medicalDeductionAnalysis: {
      medicalOutOfPocket: number;
      medicalMileageH1Miles: number;
      medicalMileageH2Miles: number;
      medicalMileageDeduction: number;
      totalQualifiedMedical: number;
      agiFloor7Point5Percent: number;
      deductibleMedicalAboveFloor: number;
      shortfallToReachThreshold: number;
      meets7Point5PercentThreshold: boolean;
      formattedTotalQualifiedMedical: string;
      formattedAgiFloor7Point5Percent: string;
      formattedDeductibleMedicalAboveFloor: string;
    };
    charity2026Analysis: {
      cashCharity501c3: number;
      donatedItemsThriftValue: number;
      charitableMiles: number;
      charitableMileageValue: number;
      permanent2026StandardDeductionRule: {
        filingStatusCap: number;
        eligibleCashCharityDeduction: number;
        excessCashCharityAboveCap: number;
        formattedEligibleCashCharityDeduction: string;
        note: string;
      };
      itemized2026Rule: {
        agiFloor0Point5Percent: number;
        totalQualifyingItemizedCharity: number;
        deductibleItemizedCharityAboveFloor: number;
        formattedDeductibleItemizedCharityAboveFloor: string;
      };
      activeEstimatedCharityDeduction: number;
      formattedActiveEstimatedCharityDeduction: string;
    };
    nonDeductiblePersonalAwareness: {
      politicalContributions: number;
      personalGiftsOrCrowdfunding: number;
      deductibleAmount: 0;
      formattedDeductibleAmount: '$0.00';
    };
    saltAndPropertyTaxTracked: number;
  };
  summary: string;
  actionLinks: {
    fullJazzyBooks: {
      name: string;
      url: typeof JAZZYBOOKS_URLS.app;
      freeTrial: string;
      pricing: typeof JAZZYBOOKS_PRICING.summary;
      iconUrl: typeof JAZZYBOOKS_URLS.icon512;
      description: string;
    };
    resources: {
      name: string;
      url: typeof JAZZYBOOKS_URLS.resources;
      description: string;
    };
    freeAmazonSplitter: {
      name: string;
      url: typeof JAZZYBOOKS_URLS.amazonSplitter;
    };
  };
  brand: JazzyBooksBrandFooter;
}

function classifyExpenseCategory(
  category: string,
  description = '',
  explicitLine?: ScheduleCExpenseLineKey | 'non_deductible',
  isNonDeductible?: boolean,
): { target: ScheduleCExpenseLineKey | 'non_deductible'; reason?: string } {
  if (isNonDeductible || explicitLine === 'non_deductible') {
    return {
      target: 'non_deductible',
      reason: 'Marked non-deductible; excluded from 2026 IRS Schedule C.',
    };
  }
  if (explicitLine) {
    return { target: explicitLine };
  }

  const combined = `${category} ${description}`.trim().toLowerCase();

  // Check strict non-deductible exclusions FIRST so they never sneak into Schedule C
  if (
    /political|\bpac\b|actblue|winred|lobbying|campaign contribution|campaign merch/.test(combined)
  ) {
    return {
      target: 'non_deductible',
      reason: 'IRC §162(e): Political contributions, campaign merch, and lobbying are strictly non-deductible on Schedule C and Form 1040.',
    };
  }
  if (/owner draw|personal expense|personal gift|crowdfunding|gofundme/.test(combined)) {
    return {
      target: 'non_deductible',
      reason: 'Personal expenses, owner draws, and personal gifts are strictly non-deductible on Schedule C.',
    };
  }
  if (/irs penalty|tax penalty|government fine|traffic ticket|parking ticket|federal income tax/.test(combined)) {
    return {
      target: 'non_deductible',
      reason: 'Government fines, penalties, and federal income taxes are non-deductible on Schedule C.',
    };
  }
  if (/\bcharity\b|\bcharitable\b|501\(?c\)?\(?3\)?|donation/.test(combined)) {
    return {
      target: 'non_deductible',
      reason: 'Charitable donations are NOT Schedule C business deductions for sole proprietors/SMLLCs — track on Personal 1040 Side-List instead.',
    };
  }

  // Deterministic mapping to Schedule C Lines 8–27b
  if (/advertis|marketing|google ads|meta ads|facebook ads|sponsorship|seo|promo/.test(combined)) {
    return { target: 'line_8' };
  }
  if (/auto|car |truck|vehicle|fuel|gasoline|mileage|oil change|parking|tolls/.test(combined)) {
    return { target: 'line_9' };
  }
  if (/commission|referral fee|broker fee|marketplace fee/.test(combined)) {
    return { target: 'line_10' };
  }
  if (/contract labor|contractor|freelancer|1099|subcontractor/.test(combined)) {
    return { target: 'line_11' };
  }
  if (/depletion/.test(combined)) {
    return { target: 'line_12' };
  }
  if (/depreciation|section 179|sec\.?\s*179|bonus depreciation/.test(combined)) {
    return { target: 'line_13' };
  }
  if (/employee benefit/.test(combined)) {
    return { target: 'line_14' };
  }
  if (/insurance|liability policy|e&o|errors and omissions|workers comp/.test(combined)) {
    return { target: 'line_15' };
  }
  if (/mortgage interest/.test(combined)) {
    return { target: 'line_16a' };
  }
  if (/interest|loan interest|credit card interest/.test(combined)) {
    return { target: 'line_16b' };
  }
  if (/legal|attorney|lawyer|accounting|bookkeeping|cpa|tax prep|professional service|consulting fee/.test(combined)) {
    return { target: 'line_17' };
  }
  if (/office expense|office supply|office supplies|stationery|printer ink|toner|postage|shipping supply/.test(combined)) {
    return { target: 'line_18' };
  }
  if (/pension|profit.?sharing|sep ira|solo 401/.test(combined)) {
    return { target: 'line_19' };
  }
  if (/vehicle lease|equipment lease|equipment rent|machinery rent/.test(combined)) {
    return { target: 'line_20a' };
  }
  if (/rent|coworking|office lease|studio lease|warehouse lease/.test(combined)) {
    return { target: 'line_20b' };
  }
  if (/repair|maintenance/.test(combined)) {
    return { target: 'line_21' };
  }
  if (/suppl|packaging|materials|consumables/.test(combined)) {
    return { target: 'line_22' };
  }
  if (/tax|license|permit|llc renewal|annual report|registration fee|payroll tax/.test(combined)) {
    return { target: 'line_23' };
  }
  if (/meal|lunch|dinner|coffee meeting|client dining|restaurant/.test(combined)) {
    return { target: 'line_24b' };
  }
  if (/travel|airfare|flight|hotel|lodging|uber|lyft|rideshare|train/.test(combined)) {
    return { target: 'line_24a' };
  }
  if (/utilit|internet|business phone|cell phone|electric|water bill|broadband/.test(combined)) {
    return { target: 'line_25' };
  }
  if (/wage|salary|payroll/.test(combined)) {
    return { target: 'line_26' };
  }
  if (/179d|energy efficient commercial/.test(combined)) {
    return { target: 'line_27a' };
  }

  // Software/SaaS, Merchant & Bank Fees, Education, Hosting, Dues, etc. -> Line 27b (Part V)
  return { target: 'line_27b' };
}

/**
 * Deterministic 2026 IRS Schedule C (Lines 8–27b) & Personal 1040 Side-List Estimator
 * matching JazzyBooks's December 2026 tax engine (https://books.jazzymgmt.com).
 */
export function calculate2026ScheduleCAnd1040(
  input: ScheduleCAnd1040EstimatorInput,
): ScheduleCAnd1040EstimatorResult {
  const entityType: EntityProfileType = input.entityType ?? 'sole_prop_no_llc';
  const filingStatus: FilingStatus2026 = input.filingStatus ?? 'single';
  const deductionMethod: DeductionMethod2026 = input.deductionMethod ?? 'standard';

  // --- 1. Schedule C Income ---
  let line1Cents = toCents(input.grossReceipts ?? 0);
  const line2Cents = toCents(input.returnsAndAllowances ?? 0);
  const line4Cents = toCents(input.costOfGoodsSold ?? 0);
  let line6Cents = toCents(input.otherBusinessIncome ?? 0);

  for (const rev of input.revenues ?? []) {
    const cents = toCents(rev.amount);
    const catLower = `${rev.category ?? ''} ${rev.description ?? ''}`.toLowerCase();
    const isLine6 =
      rev.scheduleCLine === 'line_6' ||
      (!rev.scheduleCLine && /other income|cashback|credit card reward|grant|interest income|misc/.test(catLower));
    if (isLine6) {
      line6Cents += cents;
    } else {
      line1Cents += cents;
    }
  }

  const line3Cents = line1Cents - line2Cents;
  const line5Cents = line3Cents - line4Cents;
  const line7Cents = line5Cents + line6Cents;

  // --- 2. 2026 IRS Split-Year Standard Mileage ---
  const h1BusinessMiles = Math.max(0, input.mileage2026?.h1BusinessMiles ?? 0);
  const h2BusinessMiles = Math.max(0, input.mileage2026?.h2BusinessMiles ?? 0);
  const businessH1DeductionCents = Math.round(h1BusinessMiles * IRS_2026_MILEAGE_RATES.businessH1 * 100);
  const businessH2DeductionCents = Math.round(h2BusinessMiles * IRS_2026_MILEAGE_RATES.businessH2 * 100);
  const totalBusinessMileageCents = businessH1DeductionCents + businessH2DeductionCents;
  const totalBusinessMiles = Math.round((h1BusinessMiles + h2BusinessMiles) * 100) / 100;

  // --- 3. Schedule C Expenses (Lines 8–27b) + Non-Deductible Exclusions ---
  const lineTotalsCents = new Map<ScheduleCExpenseLineKey, number>();
  const lineItemCounts = new Map<ScheduleCExpenseLineKey, number>();
  for (const def of SCHEDULE_C_LINE_DEFINITIONS) {
    lineTotalsCents.set(def.key, 0);
    lineItemCounts.set(def.key, 0);
  }

  const excludedItems: ExcludedItemDetail[] = [];
  const partVOtherExpensesDetail: Array<{
    description: string;
    category: string;
    amount: number;
    formattedAmount: string;
  }> = [];

  let actualLine9AutoCents = 0;
  let grossMealsCents = 0;
  let deductibleMealsCents = 0;

  for (const exp of input.expenses ?? []) {
    const grossCents = toCents(exp.amount);
    if (grossCents <= 0) continue;

    const classification = classifyExpenseCategory(
      exp.category,
      exp.description ?? '',
      exp.scheduleCLine,
      exp.isNonDeductible,
    );

    if (classification.target === 'non_deductible') {
      excludedItems.push({
        description: exp.description?.trim() || exp.category,
        category: exp.category,
        amount: fromCents(grossCents),
        formattedAmount: formatUsd(fromCents(grossCents), 2),
        reason: classification.reason ?? 'Excluded non-deductible expense.',
      });
      continue;
    }

    if (classification.target === 'line_24b') {
      // IRS 50% statutory limit on ordinary business meals
      const allowed50Cents = Math.round(grossCents / 2);
      const excluded50Cents = grossCents - allowed50Cents;
      grossMealsCents += grossCents;
      deductibleMealsCents += allowed50Cents;
      lineTotalsCents.set('line_24b', (lineTotalsCents.get('line_24b') ?? 0) + allowed50Cents);
      lineItemCounts.set('line_24b', (lineItemCounts.get('line_24b') ?? 0) + 1);
      if (excluded50Cents > 0) {
        excludedItems.push({
          description: `${exp.description?.trim() || exp.category} (50% nondeductible meal portion)`,
          category: 'Business Meals — 50% Statutory Disallowance',
          amount: fromCents(excluded50Cents),
          formattedAmount: formatUsd(fromCents(excluded50Cents), 2),
          reason: 'IRC §274(n): Ordinary business meals on Schedule C Line 24b are limited to 50% deductibility.',
        });
      }
      continue;
    }

    if (classification.target === 'line_9') {
      actualLine9AutoCents += grossCents;
    }

    if (classification.target === 'line_27b') {
      partVOtherExpensesDetail.push({
        description: exp.description?.trim() || exp.category,
        category: exp.category,
        amount: fromCents(grossCents),
        formattedAmount: formatUsd(fromCents(grossCents), 2),
      });
    }

    lineTotalsCents.set(
      classification.target,
      (lineTotalsCents.get(classification.target) ?? 0) + grossCents,
    );
    lineItemCounts.set(
      classification.target,
      (lineItemCounts.get(classification.target) ?? 0) + 1,
    );
  }

  // Add 2026 business standard mileage into Line 9
  if (totalBusinessMileageCents > 0) {
    lineTotalsCents.set('line_9', (lineTotalsCents.get('line_9') ?? 0) + totalBusinessMileageCents);
    lineItemCounts.set('line_9', (lineItemCounts.get('line_9') ?? 0) + 1);
  }

  // Explicit nonDeductibleItems
  for (const item of input.nonDeductibleItems ?? []) {
    const cents = toCents(item.amount);
    if (cents <= 0) continue;
    excludedItems.push({
      description: item.description.trim(),
      category: item.category?.trim() || 'Non-Deductible Exclusion',
      amount: fromCents(cents),
      formattedAmount: formatUsd(fromCents(cents), 2),
      reason: 'Explicitly excluded non-deductible item (e.g., Political Contributions, Owner Draw, Fines/Penalties).',
    });
  }

  const expensesLines8To27b: ScheduleCLineBreakdown[] = SCHEDULE_C_LINE_DEFINITIONS.map((def) => {
    const cents = lineTotalsCents.get(def.key) ?? 0;
    const itemCount = lineItemCounts.get(def.key) ?? 0;
    let notes: string | undefined;
    if (def.key === 'line_9' && totalBusinessMileageCents > 0) {
      notes = `Includes 2026 split-year business mileage: ${h1BusinessMiles} mi H1 @ $0.725 (${formatUsd(fromCents(businessH1DeductionCents), 2)}) + ${h2BusinessMiles} mi H2 @ $0.76 (${formatUsd(fromCents(businessH2DeductionCents), 2)}).`;
    } else if (def.key === 'line_24b' && grossMealsCents > 0) {
      notes = `50% of ${formatUsd(fromCents(grossMealsCents), 2)} gross business meals (${formatUsd(fromCents(deductibleMealsCents), 2)} deductible).`;
    }
    return {
      key: def.key,
      line: def.line,
      label: def.label,
      amount: fromCents(cents),
      formattedAmount: formatUsd(fromCents(cents), 2),
      itemCount,
      ...(notes ? { notes } : {}),
    };
  });

  const activeExpenseLines = expensesLines8To27b.filter((line) => line.amount > 0);
  const line28Cents = Array.from(lineTotalsCents.values()).reduce((sum, c) => sum + c, 0);
  const line29Cents = line7Cents - line28Cents;

  const requestedHomeOfficeCents = toCents(input.homeOfficeDeduction ?? 0);
  const allowedHomeOfficeCents =
    line29Cents > 0 ? Math.min(requestedHomeOfficeCents, line29Cents) : 0;
  const homeOfficeCarryoverCents = Math.max(0, requestedHomeOfficeCents - allowedHomeOfficeCents);
  const line31Cents = line29Cents - allowedHomeOfficeCents;

  // Informational Self-Employment Tax estimate (IRS Schedule SE: 92.35% * 15.3% if net profit >= $400)
  const subjectToSeTax = line31Cents >= 40_000;
  const seTaxableCents = subjectToSeTax ? Math.round(line31Cents * 0.9235) : 0;
  const seTaxCents = subjectToSeTax ? Math.round(seTaxableCents * 0.153) : 0;
  const halfSeTaxCents = Math.round(seTaxCents / 2);

  // --- 4. Personal 1040 Side-Lists ($0.00 Schedule C impact) ---
  const sideListInput = input.personal1040SideLists ?? {};
  const politicalSideListCents = toCents(sideListInput.politicalContributions ?? 0);
  const personalGiftsSideListCents = toCents(sideListInput.personalGiftsOrCrowdfunding ?? 0);
  const saltAndPropertyTaxCents = toCents(sideListInput.saltAndPropertyTax ?? 0);

  if (politicalSideListCents > 0) {
    excludedItems.push({
      description: 'Personal 1040 Side-List — Political Contributions',
      category: 'Political — Cash/Merch (Non-Deductible)',
      amount: fromCents(politicalSideListCents),
      formattedAmount: formatUsd(fromCents(politicalSideListCents), 2),
      reason: 'Political contributions are $0.00 deductible on both Schedule C and Form 1040.',
    });
  }
  if (personalGiftsSideListCents > 0) {
    excludedItems.push({
      description: 'Personal 1040 Side-List — Personal Gifts / Crowdfunding',
      category: 'Personal Gift / Crowdfunding (Non-Deductible)',
      amount: fromCents(personalGiftsSideListCents),
      formattedAmount: formatUsd(fromCents(personalGiftsSideListCents), 2),
      reason: 'Personal gifts and individual crowdfunding are $0.00 deductible on both Schedule C and Form 1040.',
    });
  }

  const totalExcludedCents = excludedItems.reduce((sum, item) => sum + toCents(item.amount), 0);

  const agiProvided = input.estimatedAgi !== undefined;
  const agiCents = agiProvided
    ? toCents(Math.max(0, input.estimatedAgi!))
    : Math.max(0, line31Cents);

  // Medical > 7.5% AGI threshold
  const medicalOopCents = toCents(sideListInput.medicalOutOfPocket ?? 0);
  const medicalMilesH1 = Math.max(0, input.mileage2026?.medicalMilesH1 ?? 0);
  const medicalMilesH2 = Math.max(0, input.mileage2026?.medicalMilesH2 ?? 0);
  const medicalMileageCents =
    Math.round(medicalMilesH1 * IRS_2026_MILEAGE_RATES.medicalH1 * 100) +
    Math.round(medicalMilesH2 * IRS_2026_MILEAGE_RATES.medicalH2 * 100);
  const totalQualifiedMedicalCents = medicalOopCents + medicalMileageCents;
  const medicalAgiFloorCents = Math.round(agiCents * IRS_2026_MEDICAL_AGI_FLOOR_RATE);
  const deductibleMedicalAboveFloorCents = Math.max(
    0,
    totalQualifiedMedicalCents - medicalAgiFloorCents,
  );
  const medicalShortfallCents = Math.max(0, medicalAgiFloorCents - totalQualifiedMedicalCents);

  // Permanent 2026 IRS Standard Deduction Cash Charity ($1,000 Single / $2,000 MFJ) + 0.5% AGI Itemized Floor
  const cashCharityCents = toCents(sideListInput.cashCharity501c3 ?? 0);
  const donatedItemsCents = toCents(sideListInput.donatedItemsThriftValue ?? 0);
  const charitableMiles = Math.max(0, input.mileage2026?.charitableMiles ?? 0);
  const charitableMileageCents = Math.round(charitableMiles * IRS_2026_MILEAGE_RATES.charitable * 100);

  const standardCharityCapCents = toCents(IRS_2026_STANDARD_CHARITY_CAPS[filingStatus]);
  const eligibleStandardCashCharityCents = Math.min(cashCharityCents, standardCharityCapCents);
  const excessStandardCashCharityCents = Math.max(0, cashCharityCents - standardCharityCapCents);

  const itemizedCharityFloorCents = Math.round(agiCents * IRS_2026_ITEMIZED_CHARITY_AGI_FLOOR_RATE);
  const totalQualifyingItemizedCharityCents =
    cashCharityCents + donatedItemsCents + charitableMileageCents;
  const deductibleItemizedCharityCents = Math.max(
    0,
    totalQualifyingItemizedCharityCents - itemizedCharityFloorCents,
  );

  const activeCharityDeductionCents =
    deductionMethod === 'standard'
      ? eligibleStandardCashCharityCents
      : deductibleItemizedCharityCents;

  const actualAutoOverlapWarning =
    actualLine9AutoCents > 0 && totalBusinessMileageCents > 0
      ? `Both actual auto expenses (${formatUsd(fromCents(actualLine9AutoCents), 2)}) and 2026 standard mileage (${formatUsd(fromCents(totalBusinessMileageCents), 2)}) were included in Line 9. Per IRS rules, choose either the Standard Mileage Rate OR Actual Expenses for a given vehicle (do not double-count both for the same car).`
      : undefined;

  const entityProfile =
    entityType === 'single_member_llc'
      ? {
          entityType,
          label: 'Single-Member LLC (Schedule C — Disregarded Entity)',
          requiresLlc: false as const,
          filingNote:
            'Single-Member LLCs report business income and Lines 8–27b deductions on IRS Schedule C attached to Form 1040.',
        }
      : {
          entityType,
          label: 'Sole Proprietor / Freelancer — No LLC Required (Schedule C)',
          requiresLlc: false as const,
          filingNote:
            'No LLC is required to file Schedule C or claim 2026 business expenses and split-year mileage ($0.725 H1 / $0.76 H2) under your own name and SSN.',
        };

  const summary = [
    `2026 Schedule C (${entityProfile.label}): Gross Income ${formatUsd(fromCents(line7Cents), 2)},`,
    `Lines 8–27b Total Expenses ${formatUsd(fromCents(line28Cents), 2)}`,
    totalBusinessMileageCents > 0
      ? `(including ${formatUsd(fromCents(totalBusinessMileageCents), 2)} 2026 split-year mileage)`
      : '',
    `→ Line 31 Net Profit/Loss ${formatUsd(fromCents(line31Cents), 2)}.`,
    totalExcludedCents > 0
      ? `Excluded ${formatUsd(fromCents(totalExcludedCents), 2)} in non-deductible items.`
      : '',
    `Personal 1040 Side-Lists ($0.00 Schedule C impact): Medical above 7.5% AGI = ${formatUsd(fromCents(deductibleMedicalAboveFloorCents), 2)},`,
    `2026 Charity deduction (${deductionMethod}) = ${formatUsd(fromCents(activeCharityDeductionCents), 2)}.`,
  ]
    .filter(Boolean)
    .join(' ');

  return {
    taxYear: 2026,
    entityProfile,
    scheduleC: {
      income: {
        line1GrossReceipts: fromCents(line1Cents),
        line2ReturnsAndAllowances: fromCents(line2Cents),
        line3NetReceipts: fromCents(line3Cents),
        line4CostOfGoodsSold: fromCents(line4Cents),
        line5GrossProfit: fromCents(line5Cents),
        line6OtherIncome: fromCents(line6Cents),
        line7GrossIncome: fromCents(line7Cents),
        formattedLine7GrossIncome: formatUsd(fromCents(line7Cents), 2),
      },
      expensesLines8To27b,
      activeExpenseLines,
      partVOtherExpensesDetail,
      line28TotalExpenses: fromCents(line28Cents),
      line29TentativeProfitOrLoss: fromCents(line29Cents),
      line30HomeOfficeDeduction: fromCents(allowedHomeOfficeCents),
      homeOfficeCarryoverTo2027: fromCents(homeOfficeCarryoverCents),
      line31NetProfitOrLoss: fromCents(line31Cents),
      formattedLine28TotalExpenses: formatUsd(fromCents(line28Cents), 2),
      formattedLine31NetProfitOrLoss: formatUsd(fromCents(line31Cents), 2),
      selfEmploymentTaxReference: {
        subjectToSeTax,
        seTaxableEarnings92Point35Percent: fromCents(seTaxableCents),
        estimatedSelfEmploymentTax15Point3Percent: fromCents(seTaxCents),
        estimatedHalfSeTaxAdjustment: fromCents(halfSeTaxCents),
        formattedEstimatedSelfEmploymentTax: formatUsd(fromCents(seTaxCents), 2),
      },
    },
    mileage2026: {
      businessH1Miles: h1BusinessMiles,
      businessH1Rate: IRS_2026_MILEAGE_RATES.businessH1,
      businessH1Deduction: fromCents(businessH1DeductionCents),
      businessH2Miles: h2BusinessMiles,
      businessH2Rate: IRS_2026_MILEAGE_RATES.businessH2,
      businessH2Deduction: fromCents(businessH2DeductionCents),
      totalBusinessMiles,
      totalBusinessMileageDeduction: fromCents(totalBusinessMileageCents),
      formattedTotalBusinessMileageDeduction: formatUsd(fromCents(totalBusinessMileageCents), 2),
      scheduleCLineApplied: 'Line 9',
      irsAuthority:
        'IRS Notice 2026-10 ($0.725/mi Jan 1–Jun 30, 2026) & IRS Announcement 2026-11 ($0.76/mi Jul 1–Dec 31, 2026).',
      ...(actualAutoOverlapWarning ? { actualAutoOverlapWarning } : {}),
    },
    nonDeductibleExclusions: {
      totalExcludedAmount: fromCents(totalExcludedCents),
      formattedTotalExcludedAmount: formatUsd(fromCents(totalExcludedCents), 2),
      items: excludedItems,
    },
    personal1040SideLists: {
      scheduleCImpact: 0,
      formattedScheduleCImpact: '$0.00',
      filingStatus,
      deductionMethod,
      agiUsedForThresholds: fromCents(agiCents),
      agiSource: agiProvided ? 'user_provided' : 'estimated_from_schedule_c_net_profit',
      medicalDeductionAnalysis: {
        medicalOutOfPocket: fromCents(medicalOopCents),
        medicalMileageH1Miles: medicalMilesH1,
        medicalMileageH2Miles: medicalMilesH2,
        medicalMileageDeduction: fromCents(medicalMileageCents),
        totalQualifiedMedical: fromCents(totalQualifiedMedicalCents),
        agiFloor7Point5Percent: fromCents(medicalAgiFloorCents),
        deductibleMedicalAboveFloor: fromCents(deductibleMedicalAboveFloorCents),
        shortfallToReachThreshold: fromCents(medicalShortfallCents),
        meets7Point5PercentThreshold: deductibleMedicalAboveFloorCents > 0,
        formattedTotalQualifiedMedical: formatUsd(fromCents(totalQualifiedMedicalCents), 2),
        formattedAgiFloor7Point5Percent: formatUsd(fromCents(medicalAgiFloorCents), 2),
        formattedDeductibleMedicalAboveFloor: formatUsd(
          fromCents(deductibleMedicalAboveFloorCents),
          2,
        ),
      },
      charity2026Analysis: {
        cashCharity501c3: fromCents(cashCharityCents),
        donatedItemsThriftValue: fromCents(donatedItemsCents),
        charitableMiles,
        charitableMileageValue: fromCents(charitableMileageCents),
        permanent2026StandardDeductionRule: {
          filingStatusCap: fromCents(standardCharityCapCents),
          eligibleCashCharityDeduction: fromCents(eligibleStandardCashCharityCents),
          excessCashCharityAboveCap: fromCents(excessStandardCashCharityCents),
          formattedEligibleCashCharityDeduction: formatUsd(
            fromCents(eligibleStandardCashCharityCents),
            2,
          ),
          note:
            'Permanent 2026 IRS rule: Non-itemizers taking the Standard Deduction can deduct up to $1,000 (Single/MFS/HOH) or $2,000 (Married Filing Jointly) in qualifying cash/check/card donations to 501(c)(3) public charities. Non-cash donated items and donor-advised funds do not qualify.',
        },
        itemized2026Rule: {
          agiFloor0Point5Percent: fromCents(itemizedCharityFloorCents),
          totalQualifyingItemizedCharity: fromCents(totalQualifyingItemizedCharityCents),
          deductibleItemizedCharityAboveFloor: fromCents(deductibleItemizedCharityCents),
          formattedDeductibleItemizedCharityAboveFloor: formatUsd(
            fromCents(deductibleItemizedCharityCents),
            2,
          ),
        },
        activeEstimatedCharityDeduction: fromCents(activeCharityDeductionCents),
        formattedActiveEstimatedCharityDeduction: formatUsd(
          fromCents(activeCharityDeductionCents),
          2,
        ),
      },
      nonDeductiblePersonalAwareness: {
        politicalContributions: fromCents(politicalSideListCents),
        personalGiftsOrCrowdfunding: fromCents(personalGiftsSideListCents),
        deductibleAmount: 0,
        formattedDeductibleAmount: '$0.00',
      },
      saltAndPropertyTaxTracked: fromCents(saltAndPropertyTaxCents),
    },
    summary,
    actionLinks: {
      fullJazzyBooks: {
        name: 'JazzyBooks — Privacy-First Living Ledger & 2026 Schedule C/E Export Pack',
        url: JAZZYBOOKS_URLS.app,
        freeTrial: '75-entry free trial',
        pricing: JAZZYBOOKS_PRICING.summary,
        iconUrl: JAZZYBOOKS_URLS.icon512,
        description:
          'Generate reconciled 2026 Schedule C (Lines 8–27b), Schedule E, Carryover Locker, and Personal 1040 Side-List PDF/CSV export packs directly in your browser. 75-entry free trial, then $79/yr Single-Profile or $149/yr Multi-Entity Annual Pass.',
      },
      resources: {
        name: 'JazzyBooks 2026 IRS Schedule C, Split-Year Mileage & 1040 Resources',
        url: JAZZYBOOKS_URLS.resources,
        description:
          'Step-by-step 2026 Schedule C line guide, split-year $0.725/$0.76 mileage tables, non-LLC sole proprietor checklist, and permanent $1,000/$2,000 cash charity rules.',
      },
      freeAmazonSplitter: {
        name: 'Free Zero-Login 75-Row Browser Amazon & Mixed-Card Splitter',
        url: JAZZYBOOKS_URLS.amazonSplitter,
      },
    },
    brand: createJazzyBooksBrandFooter(JAZZYBOOKS_URLS.app),
  };
}
