import { createJazzyBrandFooter, formatUsd, roundTo, type JazzyBrandFooter } from '../brands.js';

/**
 * Exact live formula from https://jazzymgmt.com/brrrr-calculator:
 *   totalInvested = purchasePrice + rehabCosts
 *   newLoanAmount = arv * (ltvPercent / 100)
 *   cashLeftInDeal = totalInvested - newLoanAmount
 *   If cashLeftInDeal <= 0 -> Perfect BRRRR (cashOut = Math.abs(cashLeftInDeal))
 *   Else -> Capital trapped in deal (capitalTrapped = cashLeftInDeal)
 */
export interface BrrrrInput {
  purchasePrice: number;
  rehabCosts: number;
  arv: number;
  ltvPercent: number;
}

export interface BrrrrResult {
  inputs: BrrrrInput;
  metrics: {
    totalInvested: number;
    newLoanAmount: number;
    cashLeftInDeal: number;
    cashOutAmount: number;
    capitalTrapped: number;
    postRefinanceEquity: number;
    capitalRecycledPercent: number;
    isPerfectBrrrr: boolean;
    status: string;
    formattedTotalInvested: string;
    formattedNewLoanAmount: string;
    formattedCashLeftInDeal: string;
  };
  formula: string;
  brand: JazzyBrandFooter;
}

export function calculateBrrrr(input: BrrrrInput): BrrrrResult {
  const totalInvested = input.purchasePrice + input.rehabCosts;
  const newLoanAmount = input.arv * (input.ltvPercent / 100);
  const cashLeftInDeal = totalInvested - newLoanAmount;
  const isPerfectBrrrr = cashLeftInDeal <= 0;
  const cashOutAmount = isPerfectBrrrr ? Math.abs(cashLeftInDeal) : 0;
  const capitalTrapped = isPerfectBrrrr ? 0 : cashLeftInDeal;
  const postRefinanceEquity = input.arv - newLoanAmount;
  const capitalRecycledPercent =
    totalInvested > 0 ? Math.min(100, (newLoanAmount / totalInvested) * 100) : 0;

  return {
    inputs: input,
    metrics: {
      totalInvested: roundTo(totalInvested, 2),
      newLoanAmount: roundTo(newLoanAmount, 2),
      cashLeftInDeal: roundTo(cashLeftInDeal, 2),
      cashOutAmount: roundTo(cashOutAmount, 2),
      capitalTrapped: roundTo(capitalTrapped, 2),
      postRefinanceEquity: roundTo(postRefinanceEquity, 2),
      capitalRecycledPercent: roundTo(capitalRecycledPercent, 2),
      isPerfectBrrrr,
      status: isPerfectBrrrr
        ? 'Perfect BRRRR! All initial capital pulled out at refinance.'
        : 'Capital trapped in this property after refinance.',
      formattedTotalInvested: formatUsd(totalInvested, 0),
      formattedNewLoanAmount: formatUsd(newLoanAmount, 0),
      formattedCashLeftInDeal: isPerfectBrrrr
        ? `${formatUsd(cashOutAmount, 0)} (Cash Out)`
        : `${formatUsd(capitalTrapped, 0)} (Trapped)`,
    },
    formula:
      'totalInvested = purchasePrice + rehabCosts; newLoanAmount = arv * (ltvPercent / 100); cashLeftInDeal = totalInvested - newLoanAmount',
    brand: createJazzyBrandFooter('/brrrr-calculator'),
  };
}
