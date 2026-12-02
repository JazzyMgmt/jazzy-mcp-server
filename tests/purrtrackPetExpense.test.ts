import { describe, expect, it } from 'vitest';
import { calculatePetExpenses } from '../src/purrtrack/petExpenseCalculator.js';

function assertStrictBrandBPetExpensePolicy(result: unknown) {
  const serialized = JSON.stringify(result);
  expect(serialized).toContain('PurrTrack Holistic Feline');
  expect(serialized).toContain('team@mypurrtrack.com');
  expect(serialized).toContain('https://pet-expenses.mypurrtrack.com');
  expect(serialized).toContain('https://www.mypurrtrack.com/pet-expense-tracker');
  expect(serialized).toContain('https://app.mypurrtrack.com');
  expect(serialized).toContain('https://www.amazon.com/shop/acrazykittencaboodle');

  // Strict Brand B isolation: zero Jazzy Management B2B / jazzyre.com commingling
  expect(serialized).not.toMatch(/jazzymgmt\.com|JazzyBooks|info@jazzymgmt\.com|jazzyre\.com/i);

  // Zero pharmaceutical suggestions & minimal/zero vet clinic pushes
  expect(serialized).not.toMatch(/\b(vet(?:erinarian|erinary)?|clinic|pharmaceutical|prescription|nsaid|antibiotic|medication)\b/i);
}

describe('Brand B — Tool 10: PurrTrack Pet Expense & Multi-Cat Budget Calculator', () => {
  it('computes accurate multi-cat monthly, annual, weekly, daily, and per-cat breakdowns', () => {
    const res = calculatePetExpenses({
      catCount: 3,
      wetFoodMonthly: 180,
      dryFoodMonthly: 45,
      rawOrHomemadeMonthly: 60,
      smartPantryStaplesMonthly: 25,
      holisticSupplementsMonthly: 40,
      litterMonthly: 55,
      treatsMonthly: 20,
      everydayCareAndSuppliesMonthly: 25,
      emergencyReserveMonthly: 50,
    });

    // Total = 180 + 45 + 60 + 25 + 40 + 55 + 20 + 25 + 50 = 500/mo -> 6000/yr
    expect(res.inputs.catCount).toBe(3);
    expect(res.totals.monthlyHouseholdCost).toBe(500);
    expect(res.totals.annualHouseholdCost).toBe(6000);
    expect(res.totals.weeklyHouseholdCost).toBeCloseTo(6000 / 52, 2);
    expect(res.totals.dailyHouseholdCost).toBeCloseTo(6000 / 365, 2);
    expect(res.totals.perCatMonthlyCost).toBeCloseTo(166.67, 2);
    expect(res.totals.perCatAnnualCost).toBe(2000);
    expect(res.totals.perCatDailyCost).toBeCloseTo(6000 / 365 / 3, 2);

    // Group subtotals: Nutrition & Pantry = 180+45+60+25+20 = 330 (66%), Supplements = 40 (8%), Litter/Care = 80 (16%), Reserve = 50 (10%)
    expect(res.groupSubtotals.nutritionAndPantryMonthly).toBe(330);
    expect(res.groupSubtotals.nutritionAndPantryPercent).toBe(66);
    expect(res.groupSubtotals.holisticSupplementsMonthly).toBe(40);
    expect(res.groupSubtotals.holisticSupplementsPercent).toBe(8);
    expect(res.groupSubtotals.litterAndEverydayCareMonthly).toBe(80);
    expect(res.groupSubtotals.litterAndEverydayCarePercent).toBe(16);
    expect(res.groupSubtotals.emergencyReserveMonthly).toBe(50);
    expect(res.groupSubtotals.emergencyReservePercent).toBe(10);

    expect(res.categories).toHaveLength(9);
    assertStrictBrandBPetExpensePolicy(res);
  });

  it('handles custom items and budget cap comparisons (within and over budget)', () => {
    const within = calculatePetExpenses({
      catCount: 2,
      wetFoodMonthly: 120,
      litterMonthly: 30,
      customItems: [{ label: 'Stainless Fountain Filter Pack', monthlyAmount: 10 }],
      monthlyBudgetCap: 200,
    });
    expect(within.totals.monthlyHouseholdCost).toBe(160);
    expect(within.budgetComparison?.isWithinBudget).toBe(true);
    expect(within.budgetComparison?.remainingMonthlyBudget).toBe(40);
    expect(within.budgetComparison?.utilizationPercent).toBe(80);

    const over = calculatePetExpenses({
      catCount: 1,
      wetFoodMonthly: 150,
      holisticSupplementsMonthly: 75,
      monthlyBudgetCap: 200,
    });
    expect(over.budgetComparison?.isWithinBudget).toBe(false);
    expect(over.budgetComparison?.remainingMonthlyBudget).toBe(-25);
    expect(over.budgetComparison?.utilizationPercent).toBe(112.5);
    assertStrictBrandBPetExpensePolicy(over);
  });
});
