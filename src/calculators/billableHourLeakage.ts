import { createJazzyBrandFooter, formatUsd, roundTo, type JazzyBrandFooter } from '../brands.js';

/**
 * Exact live formula from https://jazzymgmt.com/billable-hour-leakage-calculator:
 *   annualLeakage = billableRate * hoursWastedPerWeekPerEmployee * employeeCount * 50
 */
export interface BillableHourLeakageInput {
  billableRate: number;
  hoursWastedPerWeek: number;
  employeeCount: number;
}

export interface BillableHourLeakageResult {
  inputs: BillableHourLeakageInput & { workingWeeksPerYear: 50 };
  metrics: {
    annualBillableLeakage: number;
    monthlyBillableLeakage: number;
    weeklyBillableLeakage: number;
    annualWastedHours: number;
    formattedAnnualLeakage: string;
    formattedMonthlyLeakage: string;
  };
  formula: string;
  brand: JazzyBrandFooter;
}

export function calculateBillableHourLeakage(
  input: BillableHourLeakageInput,
): BillableHourLeakageResult {
  const workingWeeksPerYear = 50 as const;
  const weeklyLeakage = input.billableRate * input.hoursWastedPerWeek * input.employeeCount;
  const annualLeakage = weeklyLeakage * workingWeeksPerYear;
  const monthlyLeakage = annualLeakage / 12;
  const annualWastedHours = input.hoursWastedPerWeek * input.employeeCount * workingWeeksPerYear;

  return {
    inputs: {
      ...input,
      workingWeeksPerYear,
    },
    metrics: {
      annualBillableLeakage: roundTo(annualLeakage, 2),
      monthlyBillableLeakage: roundTo(monthlyLeakage, 2),
      weeklyBillableLeakage: roundTo(weeklyLeakage, 2),
      annualWastedHours: roundTo(annualWastedHours, 2),
      formattedAnnualLeakage: formatUsd(annualLeakage, 0),
      formattedMonthlyLeakage: formatUsd(monthlyLeakage, 0),
    },
    formula: 'annualBillableLeakage = billableRate * hoursWastedPerWeek * employeeCount * 50',
    brand: createJazzyBrandFooter('/billable-hour-leakage-calculator'),
  };
}
