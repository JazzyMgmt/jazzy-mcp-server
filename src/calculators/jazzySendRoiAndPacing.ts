import {
  createJazzySendBrandFooter,
  formatUsd,
  JAZZYSEND_PRICING,
  roundTo,
  type JazzySendBrandFooter,
} from '../brands.js';

export type LegacyEmailProvider =
  | 'mailchimp'
  | 'constant_contact'
  | 'convertkit'
  | 'activecampaign'
  | 'klaviyo'
  | 'generic_legacy';

export interface JazzySendRoiAndPacingInput {
  contacts: number;
  monthlyEmails?: number;
  brands?: number;
  needsAutomationsAndDrips?: boolean;
  dailySendLimit?: number;
  currentProvider?: LegacyEmailProvider;
  billingCycle?: 'annual' | 'monthly';
}

export interface JazzySendRoiAndPacingResult {
  inputs: {
    contacts: number;
    monthlyEmails: number;
    brands: number;
    needsAutomationsAndDrips: boolean;
    dailySendLimit: number;
    currentProvider: LegacyEmailProvider;
    billingCycle: 'annual' | 'monthly';
  };
  recommendedPlan: {
    id: 'starter' | 'growth' | 'multi';
    name: string;
    monthlyPriceUsd: number;
    annualTotalUsd: number;
    annualMonthlyEquivalentUsd: number;
    annualSavingsUsd: number;
    maxContacts: number;
    maxMonthlySends: number;
    maxWorkspaces: number;
    includesAutomationsAndDrips: boolean;
    fitsWithinPlanLimits: boolean;
    reason: string;
  };
  resendByokDelivery: {
    estimatedMonthlyResendUsd: number;
    tierNote: string;
    combinedAnnualCostUsd: number;
    formattedCombinedAnnualCost: string;
  };
  competitorComparison: {
    provider: LegacyEmailProvider;
    estimatedMonthlyCostPerBrandUsd: number;
    estimatedTotalMonthlyCostUsd: number;
    estimatedAnnualCostUsd: number;
    estimatedAnnualSavingsWithJazzySendUsd: number;
    formattedEstimatedAnnualSavings: string;
    multiBrandAdvantageNote: string;
  };
  dailySendPacingPlan: {
    dailySendLimit: number;
    totalBatches: number;
    daysToComplete: number;
    batchSpacingHours: number;
    firstBatchSize: number;
    lastBatchSize: number;
    pacingSummary: string;
  };
  brand: JazzySendBrandFooter;
}

/**
 * Conservative, transparent reference pricing brackets per brand for common legacy SaaS tools.
 */
function estimateLegacyMonthlyPerBrandUsd(
  contacts: number,
  provider: LegacyEmailProvider,
): number {
  const brackets: Record<LegacyEmailProvider, Array<{ max: number; monthly: number }>> = {
    mailchimp: [
      { max: 1500, monthly: 45 },
      { max: 2500, monthly: 60 },
      { max: 5000, monthly: 100 },
      { max: 10000, monthly: 135 },
      { max: 15000, monthly: 200 },
      { max: 25000, monthly: 270 },
    ],
    constant_contact: [
      { max: 1500, monthly: 55 },
      { max: 2500, monthly: 70 },
      { max: 5000, monthly: 95 },
      { max: 10000, monthly: 160 },
      { max: 15000, monthly: 220 },
      { max: 25000, monthly: 310 },
    ],
    convertkit: [
      { max: 1500, monthly: 39 },
      { max: 3000, monthly: 59 },
      { max: 5000, monthly: 79 },
      { max: 10000, monthly: 119 },
      { max: 15000, monthly: 149 },
      { max: 25000, monthly: 199 },
    ],
    activecampaign: [
      { max: 1500, monthly: 49 },
      { max: 2500, monthly: 79 },
      { max: 5000, monthly: 149 },
      { max: 10000, monthly: 249 },
      { max: 15000, monthly: 319 },
      { max: 25000, monthly: 419 },
    ],
    klaviyo: [
      { max: 1500, monthly: 45 },
      { max: 2500, monthly: 70 },
      { max: 5000, monthly: 100 },
      { max: 10000, monthly: 150 },
      { max: 15000, monthly: 240 },
      { max: 25000, monthly: 400 },
    ],
    generic_legacy: [
      { max: 1500, monthly: 45 },
      { max: 2500, monthly: 65 },
      { max: 5000, monthly: 100 },
      { max: 10000, monthly: 150 },
      { max: 15000, monthly: 220 },
      { max: 25000, monthly: 300 },
    ],
  };

  const table = brackets[provider] ?? brackets.generic_legacy;
  for (const row of table) {
    if (contacts <= row.max) return row.monthly;
  }
  const extraThousands = Math.ceil((contacts - 25000) / 5000);
  return table[table.length - 1].monthly + extraThousands * 55;
}

export function calculateJazzySendRoiAndPacing(
  input: JazzySendRoiAndPacingInput,
): JazzySendRoiAndPacingResult {
  const contacts = Math.max(1, Math.round(input.contacts));
  const monthlyEmails =
    typeof input.monthlyEmails === 'number' && input.monthlyEmails > 0
      ? Math.round(input.monthlyEmails)
      : contacts * 4;
  const brands = Math.min(3, Math.max(1, Math.round(input.brands ?? 1)));
  const needsAutomationsAndDrips = Boolean(input.needsAutomationsAndDrips ?? true);
  const dailySendLimit = Math.max(1, Math.round(input.dailySendLimit ?? 90));
  const currentProvider: LegacyEmailProvider = input.currentProvider ?? 'mailchimp';
  const billingCycle: 'annual' | 'monthly' = input.billingCycle ?? 'annual';

  const { starter, growth, multi } = JAZZYSEND_PRICING.tiers;

  let chosen: typeof starter | typeof growth | typeof multi;
  let reason: string;

  if (
    brands > 1 ||
    contacts > growth.maxContacts ||
    monthlyEmails > growth.maxMonthlySends
  ) {
    chosen = multi;
    reason =
      brands > 1
        ? `Includes ${multi.maxWorkspaces} completely isolated brand workspaces (lists, templates, sender domains, logs & suppressions) from one login for ${brands} brands.`
        : `Supports up to ${multi.maxContacts.toLocaleString()} contacts and ${multi.maxMonthlySends.toLocaleString()} monthly sends with automations and drip sequences.`;
  } else if (
    needsAutomationsAndDrips ||
    contacts > starter.maxContacts ||
    monthlyEmails > starter.maxMonthlySends
  ) {
    chosen = growth;
    reason = needsAutomationsAndDrips
      ? 'Includes single-tag Automated Welcome Emails and 24/7 Multi-Step Drip Sequences plus up to 10,000 contacts and 50,000 monthly sends.'
      : `Supports ${contacts.toLocaleString()} contacts and ${monthlyEmails.toLocaleString()} monthly sends comfortably.`;
  } else {
    chosen = starter;
    reason =
      'Covers up to 2,500 contacts and 10,000 monthly sends for instant & scheduled broadcasts, smart CSV import, and reusable templates.';
  }

  const fitsWithinPlanLimits =
    contacts <= chosen.maxContacts &&
    monthlyEmails <= chosen.maxMonthlySends &&
    brands <= chosen.maxWorkspaces;

  const jazzySendAnnualUsd =
    billingCycle === 'annual' ? chosen.annualUsd : chosen.monthlyUsd * 12;

  let estimatedMonthlyResendUsd = 0;
  let tierNote = 'Fits on Resend Free Tier ($0/mo up to 3,000 emails/mo, 100/day cap).';
  if (monthlyEmails > 50000) {
    estimatedMonthlyResendUsd = 90;
    tierNote = 'Estimated Resend Scale tier (~$90/mo for up to 100,000 emails/mo with dedicated BYOK domain reputation).';
  } else if (monthlyEmails > 3000) {
    estimatedMonthlyResendUsd = 20;
    tierNote = 'Estimated Resend Pro tier ($20/mo for up to 50,000 emails/mo, no daily cap, isolated BYOK reputation).';
  }

  const combinedAnnualCostUsd = roundTo(
    jazzySendAnnualUsd + estimatedMonthlyResendUsd * 12,
    2,
  );

  const perBrandContacts = Math.max(1, Math.ceil(contacts / brands));
  const estimatedMonthlyCostPerBrandUsd = estimateLegacyMonthlyPerBrandUsd(
    perBrandContacts,
    currentProvider,
  );
  const estimatedTotalMonthlyCostUsd = roundTo(
    estimatedMonthlyCostPerBrandUsd * brands,
    2,
  );
  const estimatedAnnualCostUsd = roundTo(estimatedTotalMonthlyCostUsd * 12, 2);
  const estimatedAnnualSavingsWithJazzySendUsd = roundTo(
    Math.max(0, estimatedAnnualCostUsd - combinedAnnualCostUsd),
    2,
  );

  const totalBatches = Math.ceil(contacts / dailySendLimit);
  const firstBatchSize = Math.min(contacts, dailySendLimit);
  const remainder = contacts % dailySendLimit;
  const lastBatchSize = remainder === 0 ? dailySendLimit : remainder;
  const batchSpacingHours = 24.25;
  const daysToComplete = totalBatches;

  const pacingSummary =
    totalBatches === 1
      ? `All ${contacts.toLocaleString()} contacts send in 1 single batch (within your ${dailySendLimit}/day limit).`
      : `Automatically splits ${contacts.toLocaleString()} contacts into ${totalBatches} daily batches of up to ${dailySendLimit} emails/day spaced 24h 15m apart (Batch 1: ${firstBatchSize}, Final Batch: ${lastBatchSize}) so free-tier caps and domain warm-up stay protected.`;

  const multiBrandAdvantageNote =
    brands > 1
      ? `Running ${brands} brands in legacy tools typically requires ${brands} separate paid subscriptions; JazzySend Multi-Brand Engine isolates up to 3 brands under 1 login.`
      : 'Upgrade anytime to Multi-Brand Engine to run up to 3 completely isolated LLCs or brands from a single login.';

  return {
    inputs: {
      contacts,
      monthlyEmails,
      brands,
      needsAutomationsAndDrips,
      dailySendLimit,
      currentProvider,
      billingCycle,
    },
    recommendedPlan: {
      id: chosen.id,
      name: chosen.name,
      monthlyPriceUsd: chosen.monthlyUsd,
      annualTotalUsd: chosen.annualUsd,
      annualMonthlyEquivalentUsd: chosen.annualMonthlyEquivalentUsd,
      annualSavingsUsd: chosen.annualSavingsUsd,
      maxContacts: chosen.maxContacts,
      maxMonthlySends: chosen.maxMonthlySends,
      maxWorkspaces: chosen.maxWorkspaces,
      includesAutomationsAndDrips: chosen.includesAutomationsAndDrips,
      fitsWithinPlanLimits,
      reason,
    },
    resendByokDelivery: {
      estimatedMonthlyResendUsd,
      tierNote,
      combinedAnnualCostUsd,
      formattedCombinedAnnualCost: formatUsd(combinedAnnualCostUsd, 0),
    },
    competitorComparison: {
      provider: currentProvider,
      estimatedMonthlyCostPerBrandUsd,
      estimatedTotalMonthlyCostUsd,
      estimatedAnnualCostUsd,
      estimatedAnnualSavingsWithJazzySendUsd,
      formattedEstimatedAnnualSavings: formatUsd(
        estimatedAnnualSavingsWithJazzySendUsd,
        0,
      ),
      multiBrandAdvantageNote,
    },
    dailySendPacingPlan: {
      dailySendLimit,
      totalBatches,
      daysToComplete,
      batchSpacingHours,
      firstBatchSize,
      lastBatchSize,
      pacingSummary,
    },
    brand: createJazzySendBrandFooter(),
  };
}
