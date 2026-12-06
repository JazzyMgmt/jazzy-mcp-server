import { describe, expect, it } from 'vitest';
import { calculateBillableHourLeakage } from '../src/calculators/billableHourLeakage.js';
import { calculateBrrrr } from '../src/calculators/brrrr.js';
import { calculateIntakeConversion } from '../src/calculators/intakeConversion.js';
import { calculateIoltaReconciliation } from '../src/calculators/ioltaReconciliation.js';
import { calculateJudgmentInterest } from '../src/calculators/judgmentInterest.js';
import { calculateMaxAllowableOffer } from '../src/calculators/maxAllowableOffer.js';
import { calculateRentalCashFlow } from '../src/calculators/rentalCashFlow.js';

function assertStrictJazzyBrandSeparation(result: unknown, expectedPath: string) {
  const serialized = JSON.stringify(result);
  expect(serialized).toContain('Jazzy Management LLC');
  expect(serialized).toContain(`https://jazzymgmt.com${expectedPath}`);
  expect(serialized).toContain('info@jazzymgmt.com');
  expect(serialized).toContain('JazzyBooks');
  expect(serialized).toContain('$79–$149');
  expect(serialized).toContain('$79/yr Single-Profile | $149/yr Multi-Entity');
  expect(serialized).toContain('https://books.jazzymgmt.com');
  expect(serialized).toContain('https://books.jazzymgmt.com/amazon-splitter');
  expect(serialized).toContain('https://books.jazzymgmt.com/resources');
  expect(serialized).toContain('https://books.jazzymgmt.com/logo-mark-512.png');

  // Strict policy: ZERO calls, ZERO workflow audits, ZERO DFY offers
  expect(serialized).not.toMatch(/book a (call|workflow audit|consultation)/i);
  expect(serialized).not.toMatch(/schedule a call/i);
  expect(serialized).not.toMatch(/\bdfy\b/i);

  // Strict brand isolation: ZERO PurrTrack or jazzyre.com leakage
  expect(serialized).not.toMatch(/purrtrack|mypurrtrack|acrazykittencaboodle|jazzyre\.com/i);
}

describe('Brand A — All 7 Jazzy Management LLC Calculators (Exact Live Formulas)', () => {
  it('1. Billable Hour Leakage matches rate * hours * employees * 50', () => {
    const res = calculateBillableHourLeakage({
      billableRate: 250,
      hoursWastedPerWeek: 4,
      employeeCount: 5,
    });
    expect(res.metrics.weeklyBillableLeakage).toBe(5000);
    expect(res.metrics.annualBillableLeakage).toBe(250000);
    expect(res.metrics.annualWastedHours).toBe(1000);
    expect(res.metrics.formattedAnnualLeakage).toBe('$250,000');
    assertStrictJazzyBrandSeparation(res, '/billable-hour-leakage-calculator');
  });

  it('2. BRRRR Calculator handles both capital-trapped and Perfect BRRRR cash-out deals', () => {
    const trapped = calculateBrrrr({
      purchasePrice: 150000,
      rehabCosts: 50000,
      arv: 250000,
      ltvPercent: 75,
    });
    expect(trapped.metrics.totalInvested).toBe(200000);
    expect(trapped.metrics.newLoanAmount).toBe(187500);
    expect(trapped.metrics.cashLeftInDeal).toBe(12500);
    expect(trapped.metrics.capitalTrapped).toBe(12500);
    expect(trapped.metrics.cashOutAmount).toBe(0);
    expect(trapped.metrics.isPerfectBrrrr).toBe(false);
    expect(trapped.metrics.formattedCashLeftInDeal).toBe('$12,500 (Trapped)');
    assertStrictJazzyBrandSeparation(trapped, '/brrrr-calculator');

    const perfect = calculateBrrrr({
      purchasePrice: 120000,
      rehabCosts: 40000,
      arv: 250000,
      ltvPercent: 75,
    });
    expect(perfect.metrics.totalInvested).toBe(160000);
    expect(perfect.metrics.newLoanAmount).toBe(187500);
    expect(perfect.metrics.cashLeftInDeal).toBe(-27500);
    expect(perfect.metrics.cashOutAmount).toBe(27500);
    expect(perfect.metrics.capitalTrapped).toBe(0);
    expect(perfect.metrics.isPerfectBrrrr).toBe(true);
    expect(perfect.metrics.formattedCashLeftInDeal).toBe('$27,500 (Cash Out)');
  });

  it('3. Intake Conversion Calculator matches leads * (dropOff/100) * value * 12', () => {
    const res = calculateIntakeConversion({
      monthlyLeads: 50,
      avgRevenuePerClient: 3500,
      dropOffRatePercent: 20,
    });
    expect(res.metrics.lostLeadsPerMonth).toBe(10);
    expect(res.metrics.monthlyRevenueLost).toBe(35000);
    expect(res.metrics.annualRevenueLeakage).toBe(420000);
    expect(res.metrics.formattedMonthlyLoss).toBe('$35,000');
    expect(res.metrics.formattedAnnualLoss).toBe('$420,000');
    assertStrictJazzyBrandSeparation(res, '/intake-conversion-calculator');
  });

  it('4. IOLTA 3-Way Reconciliation detects both compliant and out-of-balance accounts', () => {
    const compliant = calculateIoltaReconciliation({
      endingBankBalance: 100000,
      unclearedDeposits: 5000,
      outstandingChecks: 2500,
      bookBalance: 102500,
      clientLedgersSum: 102500,
    });
    expect(compliant.metrics.adjustedBankBalance).toBe(102500);
    expect(compliant.metrics.maxVariance).toBe(0);
    expect(compliant.metrics.isCompliant).toBe(true);
    expect(compliant.metrics.status).toBe('In Balance & Compliant');
    assertStrictJazzyBrandSeparation(compliant, '/iolta-3-way-reconciliation-calculator');

    const outOfBalance = calculateIoltaReconciliation({
      endingBankBalance: 100000,
      unclearedDeposits: 5000,
      outstandingChecks: 2500,
      bookBalance: 102500,
      clientLedgersSum: 102000,
    });
    expect(outOfBalance.metrics.isCompliant).toBe(false);
    expect(outOfBalance.metrics.bookToLedgersVariance).toBe(500);
    expect(outOfBalance.metrics.maxVariance).toBe(500);
    expect(outOfBalance.metrics.status).toBe('Out of Balance (Compliance Risk)');
  });

  it('5. Judgment Interest Calculator matches 365-day statutory per diem formula', () => {
    const res = calculateJudgmentInterest({
      principalAmount: 50000,
      annualInterestRatePercent: 9,
      startDate: '2026-01-01',
      endDate: '2026-07-01',
    });
    // Jan(31)+Feb(28)+Mar(31)+Apr(30)+May(31)+Jun(30) = 181 days
    expect(res.metrics.totalDays).toBe(181);
    expect(res.metrics.perDiemRate).toBeCloseTo((50000 * 0.09) / 365, 4);
    expect(res.metrics.totalAccruedInterest).toBeCloseTo(((50000 * 0.09) / 365) * 181, 2);
    expect(res.metrics.totalPayoffAmount).toBeCloseTo(
      50000 + ((50000 * 0.09) / 365) * 181,
      2,
    );
    assertStrictJazzyBrandSeparation(res, '/judgment-interest-calculator');

    expect(() =>
      calculateJudgmentInterest({
        principalAmount: 10000,
        annualInterestRatePercent: 8,
        startDate: '2026-05-01',
        endDate: '2026-05-01',
      }),
    ).toThrow(/strictly after/i);
  });

  it('6. Max Allowable Offer (MAO) matches (ARV * rule%) - repairs with 70% default', () => {
    const res = calculateMaxAllowableOffer({
      arv: 300000,
      estimatedRepairCosts: 45000,
    });
    expect(res.inputs.investorRulePercent).toBe(70);
    expect(res.metrics.maxAllowableOffer).toBe(165000);
    expect(res.metrics.isNegativeOffer).toBe(false);
    expect(res.metrics.formattedMaxAllowableOffer).toBe('$165,000');
    assertStrictJazzyBrandSeparation(res, '/max-allowable-offer-calculator');

    const negative = calculateMaxAllowableOffer({
      arv: 100000,
      estimatedRepairCosts: 85000,
      investorRulePercent: 70,
    });
    expect(negative.metrics.maxAllowableOffer).toBe(-15000);
    expect(negative.metrics.isNegativeOffer).toBe(true);
    expect(negative.metrics.warning).toBeTruthy();
  });

  it('7. Rental Property Cash Flow & NOI matches live vacancy, NOI, and cash flow formulas', () => {
    const res = calculateRentalCashFlow({
      grossMonthlyRent: 2500,
      vacancyRatePercent: 5,
      monthlyOperatingExpenses: 800,
      monthlyMortgagePayment: 1100,
    });
    // Vacancy = 125, EGI = 2375, monthlyNOI = 1575, annualNOI = 18900, cashFlow = 475
    expect(res.metrics.monthlyVacancyLoss).toBe(125);
    expect(res.metrics.effectiveGrossMonthlyIncome).toBe(2375);
    expect(res.metrics.monthlyNoi).toBe(1575);
    expect(res.metrics.annualNoi).toBe(18900);
    expect(res.metrics.monthlyCashFlow).toBe(475);
    expect(res.metrics.annualCashFlow).toBe(5700);
    expect(res.metrics.isCashFlowPositive).toBe(true);
    expect(res.metrics.debtServiceCoverageRatio).toBe(1.43);
    assertStrictJazzyBrandSeparation(res, '/rental-property-cash-flow-calculator');
  });
});
