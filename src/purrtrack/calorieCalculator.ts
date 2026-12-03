import { PURRTRACK_BRAND_FOOTER, roundTo, type PurrTrackBrandFooter } from '../brands.js';

/**
 * PurrTrack Holistic Feline — Multi-Cat Wet/Dry Calorie & Dry-Bag Portion Calculator
 *
 * Ports the exact live dry-bag & portion math from https://app.mypurrtrack.com:
 *  - Unit conversions: 1 kg = 2.20462262 lb = 35.2739619 oz; 1 lb = 16 oz; 1 oz = 28.3495231 g
 *  - Dry-bag calorie density priority: kcalPerLb -> kcalPerOz -> kcalPerCup (1 lb ≈ 4 cups standard feline kibble)
 *  - Visual bag levels: Full (1), 3/4 (0.75), 2/3 (0.6667), 1/2 (0.5), 1/3 (0.3333, low), 1/4 (0.25, low), Empty (<=0.05)
 *  - Multi-cat wet meals (up to 5 cans/items with fractional portions), dry portions (cups/oz/g),
 *    and PurrTrack's signature Multi-Tap +5 kcal Topper & Sprinkle counter.
 *  - Strictly natural nutrition tracking — zero vet clinic or pharmaceutical suggestions.
 */

export type LifeStageActivity =
  | 'indoor_neutered'
  | 'active_adult'
  | 'senior'
  | 'weight_loss'
  | 'underweight_recovery'
  | 'kitten';

const ACTIVITY_MULTIPLIERS: Record<LifeStageActivity, number> = {
  indoor_neutered: 1.2,
  active_adult: 1.4,
  senior: 1.1,
  weight_loss: 0.9,
  underweight_recovery: 1.6,
  kitten: 2.0,
};

export interface BagLevelPreset {
  readonly key: string;
  readonly fraction: number;
  readonly shortLabel: string;
  readonly pillLabel: string;
  readonly isLowWarning: boolean;
}

const BAG_LEVEL_PRESETS: readonly BagLevelPreset[] = [
  { key: 'full', fraction: 1, shortLabel: 'Full', pillLabel: 'Full Bag', isLowWarning: false },
  { key: '3/4', fraction: 0.75, shortLabel: '3/4', pillLabel: '3/4 Bag', isLowWarning: false },
  { key: '2/3', fraction: 0.6667, shortLabel: '2/3', pillLabel: '2/3 Bag', isLowWarning: false },
  { key: '1/2', fraction: 0.5, shortLabel: '1/2', pillLabel: '1/2 Bag', isLowWarning: false },
  { key: '1/3', fraction: 0.3333, shortLabel: '1/3', pillLabel: '1/3 Bag', isLowWarning: true },
  { key: '1/4', fraction: 0.25, shortLabel: '1/4', pillLabel: '1/4 Bag (Low!)', isLowWarning: true },
];

export interface WetMealItemInput {
  label?: string;
  kcalPerCan: number;
  portionFraction: number;
  canSizeOz?: number;
}

export interface DryPortionInput {
  amount: number;
  unit: 'cup' | 'oz' | 'g';
}

export interface CatCalorieProfileInput {
  name: string;
  weightLbs?: number;
  weightKg?: number;
  lifeStage?: LifeStageActivity;
  customDailyCalorieGoal?: number;
  wetMeals?: WetMealItemInput[];
  dryPortion?: DryPortionInput;
  topperTaps?: number;
}

export interface DryBagSpecInput {
  bagWeightValue: number;
  bagWeightUnit: 'lb' | 'kg' | 'oz';
  kcalPerCup?: number;
  kcalPerLb?: number;
  kcalPerOz?: number;
  kcalPerKg?: number;
  openBagFraction?: number;
  unopenedBagsCount?: number;
}

export interface MultiCatCalorieInput {
  cats: CatCalorieProfileInput[];
  dryBag?: DryBagSpecInput;
  dryFoodKcalPerCup?: number;
}

export interface DryBagComputation {
  bagLbs: number;
  bagOz: number;
  kcalPerCup: number;
  kcalPerLb: number;
  kcalPerOz: number;
  kcalPerGram: number;
  totalBagKcal: number;
  openBagFraction: number;
  unopenedBagsCount: number;
  bagLevelLabel: string;
  stockBadge: string;
  isLowStock: boolean;
  remainingOpenBagKcal: number;
  totalRemainingKcalWithBackups: number;
  detailLine: string;
}

export interface CatCalorieBreakdown {
  name: string;
  weightLbs: number;
  weightKg: number;
  lifeStage: LifeStageActivity;
  restingEnergyRequirementKcal: number;
  dailyCalorieGoal: number;
  goalSource: 'custom_baseline' | 'rer_estimate';
  wetKcal: number;
  dryKcal: number;
  topperKcal: number;
  totalFedKcal: number;
  remainingKcal: number;
  status: 'Met Goal' | 'Under Goal' | 'Over Goal';
  suggestedDryToFillRemaining: {
    cups: number;
    oz: number;
    grams: number;
  } | null;
}

export interface MultiCatCalorieResult {
  cats: CatCalorieBreakdown[];
  householdSummary: {
    catCount: number;
    totalDailyCalorieGoal: number;
    totalWetKcal: number;
    totalDryKcal: number;
    totalTopperKcal: number;
    totalFedKcal: number;
    totalRemainingKcal: number;
    dailyDryCupsNeededForFedDry: number | null;
    dailyDryCupsToFillRemaining: number | null;
  };
  dryBagPantry: (DryBagComputation & {
    estimatedDaysRemainingOpenBag: number | null;
    estimatedDaysRemainingWithBackups: number | null;
    dailyHouseholdDryKcalBasis: number;
  }) | null;
  holisticFeedingTips: string[];
  brand: PurrTrackBrandFooter;
}

const LB_PER_KG = 2.20462262;
const OZ_PER_KG = 35.2739619;
const GRAMS_PER_OZ = 28.3495231;

export function computeDryBagSpec(spec: DryBagSpecInput): DryBagComputation {
  const wt = Math.max(0, Number(spec.bagWeightValue) || 0);
  let bagLbs = wt;
  let bagOz = wt * 16;

  if (spec.bagWeightUnit === 'kg') {
    bagLbs = wt * LB_PER_KG;
    bagOz = wt * OZ_PER_KG;
  } else if (spec.bagWeightUnit === 'oz') {
    bagLbs = wt / 16;
    bagOz = wt;
  }

  // Exact PurrTrack yL() derivation priority: kcalPerLb -> kcalPerOz -> kcalPerCup
  // Also support kcalPerKg if supplied on bag label (converting to kcalPerLb).
  let kcalPerLb = Math.max(0, Number(spec.kcalPerLb) || 0);
  if (kcalPerLb <= 0 && spec.kcalPerKg && spec.kcalPerKg > 0) {
    kcalPerLb = spec.kcalPerKg / LB_PER_KG;
  }
  let kcalPerOz = Math.max(0, Number(spec.kcalPerOz) || 0);
  let kcalPerCup = Math.max(0, Number(spec.kcalPerCup) || 0);

  if (kcalPerLb > 0) {
    if (kcalPerOz <= 0) kcalPerOz = Math.round((kcalPerLb / 16) * 10) / 10;
    if (kcalPerCup <= 0) kcalPerCup = Math.round(kcalPerLb / 4);
  } else if (kcalPerOz > 0) {
    kcalPerLb = Math.round(kcalPerOz * 16);
    if (kcalPerCup <= 0) kcalPerCup = Math.round(kcalPerOz * 4);
  } else if (kcalPerCup > 0) {
    kcalPerOz = Math.round((kcalPerCup / 4) * 10) / 10;
    kcalPerLb = Math.round(kcalPerCup * 4);
  }

  const kcalPerGram = kcalPerOz > 0 ? Math.round((kcalPerOz / GRAMS_PER_OZ) * 10) / 10 : 0;
  const totalBagKcal =
    bagLbs > 0 && kcalPerLb > 0
      ? Math.round(bagLbs * kcalPerLb)
      : bagOz > 0 && kcalPerOz > 0
        ? Math.round(bagOz * kcalPerOz)
        : 0;

  const openBagFraction = Math.min(1, Math.max(0, spec.openBagFraction ?? 1));
  const unopenedBagsCount = Math.max(0, Math.round(spec.unopenedBagsCount ?? 0));

  const bagLevel = snapBagLevel(openBagFraction);
  const remainingOpenBagKcal = Math.round(totalBagKcal * openBagFraction);
  const totalRemainingKcalWithBackups = Math.round(
    totalBagKcal * (openBagFraction + unopenedBagsCount),
  );
  const isLowStock = openBagFraction <= 0.34 && unopenedBagsCount === 0;

  const weightText = `${spec.bagWeightValue} ${spec.bagWeightUnit}`;
  const backupText =
    unopenedBagsCount > 0
      ? ` + ${unopenedBagsCount} unopened bag${unopenedBagsCount === 1 ? '' : 's'}`
      : '';
  const stockBadge =
    openBagFraction <= 0.05 && unopenedBagsCount === 0
      ? `Out of Stock (${weightText} bag)`
      : `${bagLevel.shortLabel} of ${weightText} bag${backupText}`;
  const detailLine =
    remainingOpenBagKcal > 0
      ? `${bagLevel.shortLabel} of ${weightText} bag ≈ ${remainingOpenBagKcal.toLocaleString('en-US')} kcal left${
          unopenedBagsCount > 0
            ? ` (${totalRemainingKcalWithBackups.toLocaleString('en-US')} kcal w/ backups)`
            : ''
        }`
      : stockBadge;

  return {
    bagLbs: Math.round(bagLbs * 100) / 100,
    bagOz: Math.round(bagOz * 10) / 10,
    kcalPerCup: Math.round(kcalPerCup),
    kcalPerLb: Math.round(kcalPerLb),
    kcalPerOz: Math.round(kcalPerOz * 10) / 10,
    kcalPerGram,
    totalBagKcal,
    openBagFraction: roundTo(openBagFraction, 4),
    unopenedBagsCount,
    bagLevelLabel: bagLevel.pillLabel,
    stockBadge,
    isLowStock,
    remainingOpenBagKcal,
    totalRemainingKcalWithBackups,
    detailLine,
  };
}

export function snapBagLevel(openBagFraction: number): BagLevelPreset {
  if (openBagFraction <= 0.05) {
    return {
      key: '0',
      fraction: 0,
      shortLabel: 'Empty',
      pillLabel: 'Empty (0)',
      isLowWarning: true,
    };
  }
  let closest = BAG_LEVEL_PRESETS[0];
  let bestDiff = Math.abs(openBagFraction - closest.fraction);
  for (const preset of BAG_LEVEL_PRESETS) {
    const diff = Math.abs(openBagFraction - preset.fraction);
    if (diff < bestDiff) {
      closest = preset;
      bestDiff = diff;
    }
  }
  return closest;
}

export function calculateDryPortionKcal(
  portion: DryPortionInput,
  density: { kcalPerCup: number; kcalPerOz: number; kcalPerGram: number },
): number {
  const amount = Math.max(0, Number(portion.amount) || 0);
  if (amount <= 0) return 0;

  let kcalPerOz = density.kcalPerOz;
  let kcalPerGram = density.kcalPerGram;
  if (kcalPerOz <= 0 && density.kcalPerCup > 0) {
    kcalPerOz = density.kcalPerCup / 4;
  }
  if (kcalPerGram <= 0 && kcalPerOz > 0) {
    kcalPerGram = kcalPerOz / GRAMS_PER_OZ;
  }

  if (portion.unit === 'cup' && density.kcalPerCup > 0) {
    return Math.max(1, Math.round(amount * density.kcalPerCup));
  }
  if (portion.unit === 'oz' && kcalPerOz > 0) {
    return Math.max(1, Math.round(amount * kcalPerOz));
  }
  if (portion.unit === 'g' && kcalPerGram > 0) {
    return Math.max(1, Math.round(amount * kcalPerGram));
  }
  return 0;
}

export function calculateMultiCatCalories(
  input: MultiCatCalorieInput,
): MultiCatCalorieResult {
  if (!input.cats || input.cats.length === 0) {
    throw new Error('At least one cat profile is required.');
  }

  const dryBagCalc = input.dryBag ? computeDryBagSpec(input.dryBag) : null;

  const fallbackCup =
    dryBagCalc && dryBagCalc.kcalPerCup > 0
      ? dryBagCalc.kcalPerCup
      : Math.max(0, Number(input.dryFoodKcalPerCup) || 0);
  const fallbackOz =
    dryBagCalc && dryBagCalc.kcalPerOz > 0
      ? dryBagCalc.kcalPerOz
      : fallbackCup > 0
        ? roundTo(fallbackCup / 4, 1)
        : 0;
  const fallbackGram =
    dryBagCalc && dryBagCalc.kcalPerGram > 0
      ? dryBagCalc.kcalPerGram
      : fallbackOz > 0
        ? roundTo(fallbackOz / GRAMS_PER_OZ, 1)
        : 0;

  const density = {
    kcalPerCup: fallbackCup,
    kcalPerOz: fallbackOz,
    kcalPerGram: fallbackGram,
  };

  let totalDailyCalorieGoal = 0;
  let totalWetKcal = 0;
  let totalDryKcal = 0;
  let totalTopperKcal = 0;

  const catBreakdowns: CatCalorieBreakdown[] = input.cats.map((cat) => {
    let weightKg: number;
    let weightLbs: number;
    if (cat.weightKg && cat.weightKg > 0) {
      weightKg = cat.weightKg;
      weightLbs = weightKg * LB_PER_KG;
    } else if (cat.weightLbs && cat.weightLbs > 0) {
      weightLbs = cat.weightLbs;
      weightKg = weightLbs / LB_PER_KG;
    } else {
      throw new Error(`Cat "${cat.name}" must provide a positive weightLbs or weightKg.`);
    }

    const lifeStage: LifeStageActivity = cat.lifeStage ?? 'indoor_neutered';
    const rer = Math.round(70 * Math.pow(weightKg, 0.75));
    const goalSource =
      cat.customDailyCalorieGoal && cat.customDailyCalorieGoal > 0
        ? 'custom_baseline'
        : 'rer_estimate';
    const dailyCalorieGoal =
      goalSource === 'custom_baseline'
        ? Math.round(cat.customDailyCalorieGoal!)
        : Math.round(rer * ACTIVITY_MULTIPLIERS[lifeStage]);

    const wetMeals = (cat.wetMeals ?? []).slice(0, 5);
    const wetKcal = Math.round(
      wetMeals.reduce(
        (sum, meal) => sum + Math.max(0, meal.kcalPerCan) * Math.max(0, meal.portionFraction),
        0,
      ),
    );
    const dryKcal = cat.dryPortion ? calculateDryPortionKcal(cat.dryPortion, density) : 0;
    const topperKcal = Math.max(0, Math.round(cat.topperTaps ?? 0)) * 5;
    const totalFedKcal = wetKcal + dryKcal + topperKcal;
    const remainingKcal = dailyCalorieGoal - totalFedKcal;

    let status: 'Met Goal' | 'Under Goal' | 'Over Goal';
    if (remainingKcal < 0) {
      status = 'Over Goal';
    } else if (remainingKcal === 0 || Math.abs(remainingKcal) <= Math.max(5, dailyCalorieGoal * 0.03)) {
      status = 'Met Goal';
    } else {
      status = 'Under Goal';
    }

    const suggestedDryToFillRemaining =
      remainingKcal > 0 && density.kcalPerCup > 0 && density.kcalPerOz > 0 && density.kcalPerGram > 0
        ? {
            cups: roundTo(remainingKcal / density.kcalPerCup, 2),
            oz: roundTo(remainingKcal / density.kcalPerOz, 2),
            grams: Math.round(remainingKcal / density.kcalPerGram),
          }
        : null;

    totalDailyCalorieGoal += dailyCalorieGoal;
    totalWetKcal += wetKcal;
    totalDryKcal += dryKcal;
    totalTopperKcal += topperKcal;

    return {
      name: cat.name,
      weightLbs: roundTo(weightLbs, 2),
      weightKg: roundTo(weightKg, 2),
      lifeStage,
      restingEnergyRequirementKcal: rer,
      dailyCalorieGoal,
      goalSource,
      wetKcal,
      dryKcal,
      topperKcal,
      totalFedKcal,
      remainingKcal,
      status,
      suggestedDryToFillRemaining,
    };
  });

  const totalFedKcal = totalWetKcal + totalDryKcal + totalTopperKcal;
  const totalRemainingKcal = totalDailyCalorieGoal - totalFedKcal;

  const dailyDryCupsNeededForFedDry =
    totalDryKcal > 0 && density.kcalPerCup > 0
      ? roundTo(totalDryKcal / density.kcalPerCup, 2)
      : null;
  const dailyDryCupsToFillRemaining =
    totalRemainingKcal > 0 && density.kcalPerCup > 0
      ? roundTo(totalRemainingKcal / density.kcalPerCup, 2)
      : null;

  let dryBagPantry: MultiCatCalorieResult['dryBagPantry'] = null;
  if (dryBagCalc) {
    // Use actual household dry kcal fed if specified, otherwise remaining household kcal if positive, else total household goal
    const dailyHouseholdDryKcalBasis =
      totalDryKcal > 0
        ? totalDryKcal
        : totalRemainingKcal > 0
          ? totalRemainingKcal
          : totalDailyCalorieGoal;

    const estimatedDaysRemainingOpenBag =
      dailyHouseholdDryKcalBasis > 0 && dryBagCalc.remainingOpenBagKcal > 0
        ? roundTo(dryBagCalc.remainingOpenBagKcal / dailyHouseholdDryKcalBasis, 1)
        : null;
    const estimatedDaysRemainingWithBackups =
      dailyHouseholdDryKcalBasis > 0 && dryBagCalc.totalRemainingKcalWithBackups > 0
        ? roundTo(dryBagCalc.totalRemainingKcalWithBackups / dailyHouseholdDryKcalBasis, 1)
        : null;

    dryBagPantry = {
      ...dryBagCalc,
      dailyHouseholdDryKcalBasis,
      estimatedDaysRemainingOpenBag,
      estimatedDaysRemainingWithBackups,
    };
  }

  return {
    cats: catBreakdowns,
    householdSummary: {
      catCount: catBreakdowns.length,
      totalDailyCalorieGoal,
      totalWetKcal,
      totalDryKcal,
      totalTopperKcal,
      totalFedKcal,
      totalRemainingKcal,
      dailyDryCupsNeededForFedDry,
      dailyDryCupsToFillRemaining,
    },
    dryBagPantry,
    holisticFeedingTips: [
      'Every cat has a unique metabolic baseline—track daily kcal alongside weekly weigh-ins in PurrTrack to dial in true maintenance targets rather than relying on generic bag charts.',
      'Prioritize moisture-rich wet food or warm pet-safe bone broth (free of onion, garlic, and excessive sodium) to naturally support feline hydration and urinary comfort.',
      'Use a gram-accurate digital kitchen scale for dry kibble and freeze-dried portions—scooping by volume can easily swing intake by 15%–25%.',
      'Never add onion, garlic, chives, grapes, raisins, xylitol, chocolate, or essential oils to feline food or homemade toppers.',
    ],
    brand: PURRTRACK_BRAND_FOOTER,
  };
}
