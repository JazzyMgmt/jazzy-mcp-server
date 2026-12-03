import { describe, expect, it } from 'vitest';
import {
  calculateMultiCatCalories,
  computeDryBagSpec,
  snapBagLevel,
} from '../src/purrtrack/calorieCalculator.js';

function assertStrictPurrTrackSeparation(result: unknown) {
  const serialized = JSON.stringify(result);
  expect(serialized).toContain('PurrTrack Holistic Feline');
  expect(serialized).toContain('https://app.mypurrtrack.com');
  expect(serialized).toContain('$0 7-day free trial, then $4.99/mo or $39/yr');
  expect(serialized).toContain('team@mypurrtrack.com');
  expect(serialized).toContain('https://www.amazon.com/shop/acrazykittencaboodle');

  // Strict brand isolation: zero Jazzy Management / JazzyBooks / jazzyre.com leakage
  expect(serialized).not.toMatch(/jazzymgmt\.com|JazzyBooks|info@jazzymgmt\.com|jazzyre\.com/i);

  // Strict holistic policy: zero vet clinic or pharmaceutical suggestions
  expect(serialized).not.toMatch(/\b(vet(?:erinarian|erinary)?|clinic|pharmaceutical|prescription|nsaid|antibiotic)\b/i);
}

describe('Brand B — Tool 8: PurrTrack Multi-Cat Calorie & Dry-Bag Portion Calculator', () => {
  it('replicates exact PurrTrack dry-bag density & totalBagKcal derivation (yL)', () => {
    const bag = computeDryBagSpec({
      bagWeightValue: 7,
      bagWeightUnit: 'lb',
      kcalPerCup: 400,
      openBagFraction: 0.5,
      unopenedBagsCount: 1,
    });
    // From yL: kcalPerCup=400 -> kcalPerOz=100, kcalPerLb=1600, totalBagKcal=7*1600=11200
    expect(bag.bagLbs).toBe(7);
    expect(bag.bagOz).toBe(112);
    expect(bag.kcalPerCup).toBe(400);
    expect(bag.kcalPerOz).toBe(100);
    expect(bag.kcalPerLb).toBe(1600);
    expect(bag.kcalPerGram).toBe(3.5);
    expect(bag.totalBagKcal).toBe(11200);
    expect(bag.remainingOpenBagKcal).toBe(5600);
    expect(bag.totalRemainingKcalWithBackups).toBe(16800);
    expect(bag.isLowStock).toBe(false);
    expect(bag.stockBadge).toBe('1/2 of 7 lb bag + 1 unopened bag');
  });

  it('triggers low-stock warning at <= 1/3 bag with zero backups and snaps bag levels', () => {
    expect(snapBagLevel(0.04).shortLabel).toBe('Empty');
    expect(snapBagLevel(0.25).isLowWarning).toBe(true);
    expect(snapBagLevel(0.67).shortLabel).toBe('2/3');

    const lowBag = computeDryBagSpec({
      bagWeightValue: 2,
      bagWeightUnit: 'kg',
      kcalPerKg: 3800,
      openBagFraction: 0.25,
      unopenedBagsCount: 0,
    });
    expect(lowBag.bagLbs).toBeCloseTo(4.41, 2);
    expect(lowBag.isLowStock).toBe(true);
    expect(lowBag.bagLevelLabel).toBe('1/4 Bag (Low!)');
  });

  it('calculates multi-cat household wet meals, dry portions, +5 kcal toppers, and bag runway', () => {
    const res = calculateMultiCatCalories({
      cats: [
        {
          name: 'Mochi',
          weightLbs: 11,
          customDailyCalorieGoal: 260,
          wetMeals: [
            { label: 'Chicken Pate 3oz', kcalPerCan: 90, portionFraction: 1 },
            { label: 'Rabbit Pate 5.5oz', kcalPerCan: 180, portionFraction: 0.5 },
          ],
          dryPortion: { amount: 0.2, unit: 'cup' },
          topperTaps: 2, // +10 kcal
        },
        {
          name: 'Speedy',
          weightKg: 5,
          lifeStage: 'active_adult',
          wetMeals: [{ label: 'Turkey Pate 3oz', kcalPerCan: 100, portionFraction: 1.5 }],
          dryPortion: { amount: 28.35, unit: 'g' },
          topperTaps: 1, // +5 kcal
        },
      ],
      dryBag: {
        bagWeightValue: 4,
        bagWeightUnit: 'lb',
        kcalPerCup: 400,
        openBagFraction: 0.75,
        unopenedBagsCount: 1,
      },
    });

    expect(res.cats).toHaveLength(2);
    const mochi = res.cats[0];
    expect(mochi.wetKcal).toBe(180);
    expect(mochi.dryKcal).toBe(80);
    expect(mochi.topperKcal).toBe(10);
    expect(mochi.totalFedKcal).toBe(270);
    expect(mochi.remainingKcal).toBe(-10);
    expect(mochi.status).toBe('Over Goal');

    const speedy = res.cats[1];
    expect(speedy.restingEnergyRequirementKcal).toBe(Math.round(70 * Math.pow(5, 0.75)));
    expect(speedy.wetKcal).toBe(150);
    expect(speedy.dryKcal).toBeGreaterThan(95);
    expect(speedy.topperKcal).toBe(5);

    expect(res.householdSummary.catCount).toBe(2);
    expect(res.householdSummary.totalTopperKcal).toBe(15);
    expect(res.dryBagPantry).not.toBeNull();
    expect(res.dryBagPantry!.estimatedDaysRemainingOpenBag).toBeGreaterThan(10);
    expect(res.dryBagPantry!.estimatedDaysRemainingWithBackups).toBeGreaterThan(
      res.dryBagPantry!.estimatedDaysRemainingOpenBag!,
    );

    assertStrictPurrTrackSeparation(res);
  });
});
