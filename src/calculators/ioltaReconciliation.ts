import { createJazzyBrandFooter, formatUsd, roundTo, type JazzyBrandFooter } from '../brands.js';

/**
 * Exact live formula from https://jazzymgmt.com/iolta-3-way-reconciliation-calculator:
 *   adjustedBankBalance = endingBankBalance + unclearedDeposits - outstandingChecks
 *   bankToBookVariance = Math.abs(adjustedBankBalance - bookBalance)
 *   bookToLedgersVariance = Math.abs(bookBalance - clientLedgersSum)
 *   isCompliant = bankToBookVariance < 0.01 && bookToLedgersVariance < 0.01
 *   maxVariance = Math.max(bankToBookVariance, bookToLedgersVariance)
 */
export interface IoltaReconciliationInput {
  endingBankBalance: number;
  unclearedDeposits: number;
  outstandingChecks: number;
  bookBalance: number;
  clientLedgersSum: number;
}

export interface IoltaReconciliationResult {
  inputs: IoltaReconciliationInput;
  metrics: {
    adjustedBankBalance: number;
    bookBalance: number;
    clientLedgersSum: number;
    bankToBookVariance: number;
    bookToLedgersVariance: number;
    bankToLedgersVariance: number;
    maxVariance: number;
    isCompliant: boolean;
    status: 'In Balance & Compliant' | 'Out of Balance (Compliance Risk)';
    summary: string;
    formattedAdjustedBankBalance: string;
    formattedBookBalance: string;
    formattedClientLedgersSum: string;
    formattedMaxVariance: string;
  };
  formula: string;
  brand: JazzyBrandFooter;
}

export function calculateIoltaReconciliation(
  input: IoltaReconciliationInput,
): IoltaReconciliationResult {
  const adjustedBankBalance =
    input.endingBankBalance + input.unclearedDeposits - input.outstandingChecks;
  const bankToBookVariance = Math.abs(adjustedBankBalance - input.bookBalance);
  const bookToLedgersVariance = Math.abs(input.bookBalance - input.clientLedgersSum);
  const bankToLedgersVariance = Math.abs(adjustedBankBalance - input.clientLedgersSum);
  const maxVariance = Math.max(bankToBookVariance, bookToLedgersVariance);

  // Match exact live tolerance (< $0.01 for JS floating-point precision)
  const isCompliant = bankToBookVariance < 0.01 && bookToLedgersVariance < 0.01;

  const formattedAdjustedBankBalance = formatUsd(adjustedBankBalance, 2);
  const formattedBookBalance = formatUsd(input.bookBalance, 2);
  const formattedClientLedgersSum = formatUsd(input.clientLedgersSum, 2);
  const formattedMaxVariance = formatUsd(maxVariance, 2);

  return {
    inputs: input,
    metrics: {
      adjustedBankBalance: roundTo(adjustedBankBalance, 2),
      bookBalance: roundTo(input.bookBalance, 2),
      clientLedgersSum: roundTo(input.clientLedgersSum, 2),
      bankToBookVariance: roundTo(bankToBookVariance, 2),
      bookToLedgersVariance: roundTo(bookToLedgersVariance, 2),
      bankToLedgersVariance: roundTo(bankToLedgersVariance, 2),
      maxVariance: roundTo(maxVariance, 2),
      isCompliant,
      status: isCompliant ? 'In Balance & Compliant' : 'Out of Balance (Compliance Risk)',
      summary: isCompliant
        ? `Adjusted Bank Balance, Trust Book Balance, and Sum of Individual Client Ledgers all match at ${formattedAdjustedBankBalance}.`
        : `Three-way trust balances do not match (max variance: ${formattedMaxVariance}). Review uncleared items, check register entries, and individual client trust ledgers.`,
      formattedAdjustedBankBalance,
      formattedBookBalance,
      formattedClientLedgersSum,
      formattedMaxVariance,
    },
    formula:
      'adjustedBankBalance = endingBankBalance + unclearedDeposits - outstandingChecks; compliant when |adjustedBankBalance - bookBalance| < 0.01 and |bookBalance - clientLedgersSum| < 0.01',
    brand: createJazzyBrandFooter('/iolta-3-way-reconciliation-calculator'),
  };
}
