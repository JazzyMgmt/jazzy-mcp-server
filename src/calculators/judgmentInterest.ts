import { createJazzyBrandFooter, formatUsd, roundTo, type JazzyBrandFooter } from '../brands.js';

/**
 * Exact live formula from https://jazzymgmt.com/judgment-interest-calculator:
 *   diffDays = Math.ceil(Math.abs(endDate - startDate) / (1000 * 60 * 60 * 24))
 *   perDiem = (principalAmount * (annualInterestRatePercent / 100)) / 365
 *   totalAccruedInterest = perDiem * diffDays
 *   totalPayoffAmount = principalAmount + totalAccruedInterest
 *   (365-day calendar year)
 */
export interface JudgmentInterestInput {
  principalAmount: number;
  annualInterestRatePercent: number;
  startDate: string;
  endDate: string;
}

export interface JudgmentInterestResult {
  inputs: JudgmentInterestInput & { dayCountBasis: 365 };
  metrics: {
    totalDays: number;
    perDiemRate: number;
    totalAccruedInterest: number;
    totalPayoffAmount: number;
    formattedPerDiemRate: string;
    formattedAccruedInterest: string;
    formattedTotalPayoff: string;
  };
  formula: string;
  brand: JazzyBrandFooter;
}

function parseIsoDateUtc(dateStr: string, fieldName: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`${fieldName} must be in YYYY-MM-DD format.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new Error(`${fieldName} ("${dateStr}") is not a valid calendar date.`);
  }
  return utcMs;
}

export function calculateJudgmentInterest(
  input: JudgmentInterestInput,
): JudgmentInterestResult {
  const startMs = parseIsoDateUtc(input.startDate, 'startDate');
  const endMs = parseIsoDateUtc(input.endDate, 'endDate');

  if (endMs <= startMs) {
    throw new Error('endDate must be strictly after startDate.');
  }

  const diffTime = Math.abs(endMs - startMs);
  const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const perDiemRate = (input.principalAmount * (input.annualInterestRatePercent / 100)) / 365;
  const totalAccruedInterest = perDiemRate * totalDays;
  const totalPayoffAmount = input.principalAmount + totalAccruedInterest;

  const formattedPerDiemRate = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(perDiemRate);

  return {
    inputs: {
      ...input,
      dayCountBasis: 365,
    },
    metrics: {
      totalDays,
      perDiemRate: roundTo(perDiemRate, 4),
      totalAccruedInterest: roundTo(totalAccruedInterest, 2),
      totalPayoffAmount: roundTo(totalPayoffAmount, 2),
      formattedPerDiemRate,
      formattedAccruedInterest: formatUsd(totalAccruedInterest, 2),
      formattedTotalPayoff: formatUsd(totalPayoffAmount, 2),
    },
    formula:
      'perDiem = (principalAmount * (annualInterestRatePercent / 100)) / 365; totalAccruedInterest = perDiem * totalDays; totalPayoffAmount = principalAmount + totalAccruedInterest',
    brand: createJazzyBrandFooter('/judgment-interest-calculator'),
  };
}
