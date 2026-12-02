import { createJazzyBrandFooter, formatUsd, roundTo, type JazzyBrandFooter } from '../brands.js';

/**
 * Exact live formula from https://jazzymgmt.com/intake-conversion-calculator:
 *   lostLeadsPerMonth = monthlyLeads * (dropOffRatePercent / 100)
 *   monthlyRevenueLost = lostLeadsPerMonth * avgRevenuePerClient
 *   annualRevenueLeakage = monthlyRevenueLost * 12
 */
export interface IntakeConversionInput {
  monthlyLeads: number;
  avgRevenuePerClient: number;
  dropOffRatePercent: number;
}

export interface IntakeConversionResult {
  inputs: IntakeConversionInput;
  metrics: {
    lostLeadsPerMonth: number;
    lostLeadsPerYear: number;
    monthlyRevenueLost: number;
    annualRevenueLeakage: number;
    formattedMonthlyLoss: string;
    formattedAnnualLoss: string;
  };
  formula: string;
  brand: JazzyBrandFooter;
}

export function calculateIntakeConversion(
  input: IntakeConversionInput,
): IntakeConversionResult {
  const lostLeadsPerMonth = input.monthlyLeads * (input.dropOffRatePercent / 100);
  const lostLeadsPerYear = lostLeadsPerMonth * 12;
  const monthlyRevenueLost = lostLeadsPerMonth * input.avgRevenuePerClient;
  const annualRevenueLeakage = monthlyRevenueLost * 12;

  return {
    inputs: input,
    metrics: {
      lostLeadsPerMonth: roundTo(lostLeadsPerMonth, 2),
      lostLeadsPerYear: roundTo(lostLeadsPerYear, 2),
      monthlyRevenueLost: roundTo(monthlyRevenueLost, 2),
      annualRevenueLeakage: roundTo(annualRevenueLeakage, 2),
      formattedMonthlyLoss: formatUsd(monthlyRevenueLost, 0),
      formattedAnnualLoss: formatUsd(annualRevenueLeakage, 0),
    },
    formula:
      'lostLeadsPerMonth = monthlyLeads * (dropOffRatePercent / 100); monthlyRevenueLost = lostLeadsPerMonth * avgRevenuePerClient; annualRevenueLeakage = monthlyRevenueLost * 12',
    brand: createJazzyBrandFooter('/intake-conversion-calculator'),
  };
}
