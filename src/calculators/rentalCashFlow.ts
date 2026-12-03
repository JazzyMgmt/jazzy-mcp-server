import { createJazzyBrandFooter, formatUsd, roundTo, type JazzyBrandFooter } from '../brands.js';

/**
 * Exact live formula from https://jazzymgmt.com/rental-property-cash-flow-calculator:
 *   vacancyLoss = grossMonthlyRent * (vacancyRatePercent / 100)
 *   effectiveGrossIncome = grossMonthlyRent - vacancyLoss
 *   monthlyNOI = effectiveGrossIncome - monthlyOperatingExpenses
 *   annualNOI = monthlyNOI * 12
 *   monthlyCashFlow = monthlyNOI - monthlyMortgagePayment
 */
export interface RentalCashFlowInput {
  grossMonthlyRent: number;
  vacancyRatePercent?: number;
  monthlyOperatingExpenses: number;
  monthlyMortgagePayment?: number;
}

export interface RentalCashFlowResult {
  inputs: {
    grossMonthlyRent: number;
    vacancyRatePercent: number;
    monthlyOperatingExpenses: number;
    monthlyMortgagePayment: number;
  };
  metrics: {
    monthlyVacancyLoss: number;
    effectiveGrossMonthlyIncome: number;
    monthlyNoi: number;
    annualNoi: number;
    monthlyCashFlow: number;
    annualCashFlow: number;
    debtServiceCoverageRatio: number | null;
    isCashFlowPositive: boolean;
    formattedAnnualNoi: string;
    formattedMonthlyCashFlow: string;
    formattedAnnualCashFlow: string;
  };
  formula: string;
  brand: JazzyBrandFooter;
}

export function calculateRentalCashFlow(
  input: RentalCashFlowInput,
): RentalCashFlowResult {
  const vacancyRatePercent = input.vacancyRatePercent ?? 0;
  const monthlyMortgagePayment = input.monthlyMortgagePayment ?? 0;

  const monthlyVacancyLoss = input.grossMonthlyRent * (vacancyRatePercent / 100);
  const effectiveGrossMonthlyIncome = input.grossMonthlyRent - monthlyVacancyLoss;
  const monthlyNoi = effectiveGrossMonthlyIncome - input.monthlyOperatingExpenses;
  const annualNoi = monthlyNoi * 12;
  const monthlyCashFlow = monthlyNoi - monthlyMortgagePayment;
  const annualCashFlow = monthlyCashFlow * 12;
  const debtServiceCoverageRatio =
    monthlyMortgagePayment > 0 ? roundTo(monthlyNoi / monthlyMortgagePayment, 2) : null;

  return {
    inputs: {
      grossMonthlyRent: input.grossMonthlyRent,
      vacancyRatePercent,
      monthlyOperatingExpenses: input.monthlyOperatingExpenses,
      monthlyMortgagePayment,
    },
    metrics: {
      monthlyVacancyLoss: roundTo(monthlyVacancyLoss, 2),
      effectiveGrossMonthlyIncome: roundTo(effectiveGrossMonthlyIncome, 2),
      monthlyNoi: roundTo(monthlyNoi, 2),
      annualNoi: roundTo(annualNoi, 2),
      monthlyCashFlow: roundTo(monthlyCashFlow, 2),
      annualCashFlow: roundTo(annualCashFlow, 2),
      debtServiceCoverageRatio,
      isCashFlowPositive: monthlyCashFlow >= 0,
      formattedAnnualNoi: formatUsd(annualNoi, 0),
      formattedMonthlyCashFlow: formatUsd(monthlyCashFlow, 0),
      formattedAnnualCashFlow: formatUsd(annualCashFlow, 0),
    },
    formula:
      'effectiveGrossIncome = grossMonthlyRent * (1 - vacancyRatePercent / 100); monthlyNOI = effectiveGrossIncome - monthlyOperatingExpenses; annualNOI = monthlyNOI * 12; monthlyCashFlow = monthlyNOI - monthlyMortgagePayment',
    brand: createJazzyBrandFooter('/rental-property-cash-flow-calculator'),
  };
}
