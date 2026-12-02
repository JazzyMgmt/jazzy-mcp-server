import {
  PURRTRACK_BRAND_FOOTER,
  formatUsd,
  roundTo,
  type PurrTrackBrandFooter,
} from '../brands.js';

/**
 * PurrTrack Holistic Feline — Tool #10: Multi-Cat Pet Expense & Budget Calculator
 *
 * Stateless, read-only monthly & annual multi-cat budget calculator aligned with
 * https://pet-expenses.mypurrtrack.com and https://www.mypurrtrack.com/pet-expense-tracker.
 *
 * Emphasizes holistic nutrition, Smart Pantry staples, natural supplements, litter,
 * treats, and everyday care categories — strictly Brand B (zero JazzyMgmt B2B
 * commingling, zero pharmaceutical suggestions).
 */

export interface CustomExpenseItemInput {
  label: string;
  monthlyAmount: number;
}

export interface PetExpenseInput {
  catCount?: number;
  wetFoodMonthly?: number;
  dryFoodMonthly?: number;
  rawOrHomemadeMonthly?: number;
  smartPantryStaplesMonthly?: number;
  holisticSupplementsMonthly?: number;
  litterMonthly?: number;
  treatsMonthly?: number;
  everydayCareAndSuppliesMonthly?: number;
  emergencyReserveMonthly?: number;
  customItems?: CustomExpenseItemInput[];
  monthlyBudgetCap?: number;
}

export interface CategoryBudgetLine {
  key: string;
  label: string;
  ledgerCategory: string;
  monthlyAmount: number;
  annualAmount: number;
  percentOfTotal: number;
  formattedMonthly: string;
  formattedAnnual: string;
}

export interface PetExpenseResult {
  inputs: {
    catCount: number;
    monthlyBudgetCap: number | null;
  };
  totals: {
    monthlyHouseholdCost: number;
    annualHouseholdCost: number;
    weeklyHouseholdCost: number;
    dailyHouseholdCost: number;
    perCatMonthlyCost: number;
    perCatAnnualCost: number;
    perCatDailyCost: number;
    formattedMonthlyHouseholdCost: string;
    formattedAnnualHouseholdCost: string;
    formattedPerCatMonthlyCost: string;
    formattedPerCatAnnualCost: string;
    formattedPerCatDailyCost: string;
  };
  groupSubtotals: {
    nutritionAndPantryMonthly: number;
    nutritionAndPantryPercent: number;
    holisticSupplementsMonthly: number;
    holisticSupplementsPercent: number;
    litterAndEverydayCareMonthly: number;
    litterAndEverydayCarePercent: number;
    emergencyReserveMonthly: number;
    emergencyReservePercent: number;
  };
  categories: CategoryBudgetLine[];
  budgetComparison: {
    monthlyBudgetCap: number;
    remainingMonthlyBudget: number;
    utilizationPercent: number;
    isWithinBudget: boolean;
    status: string;
  } | null;
  actionLinks: {
    savePrivateLedgerAndExportPdf: {
      label: string;
      url: 'https://pet-expenses.mypurrtrack.com';
      note: string;
    };
    petExpenseTrackerGuide: {
      label: string;
      url: 'https://www.mypurrtrack.com/pet-expense-tracker';
    };
    purrTrackWebAppTrial: {
      label: string;
      url: 'https://app.mypurrtrack.com';
      pricing: '$0 7-day free trial, then $4.99/mo or $39/yr';
    };
    amazonHolisticSupplies: {
      label: string;
      url: 'https://www.amazon.com/shop/acrazykittencaboodle';
    };
  };
  holisticBudgetTips: string[];
  brand: PurrTrackBrandFooter;
}

function cleanAmount(value: number | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) && n > 0 ? roundTo(n, 2) : 0;
}

export function calculatePetExpenses(input: PetExpenseInput): PetExpenseResult {
  const catCount = Math.max(1, Math.round(input.catCount ?? 1));

  const wetFood = cleanAmount(input.wetFoodMonthly);
  const dryFood = cleanAmount(input.dryFoodMonthly);
  const rawOrHomemade = cleanAmount(input.rawOrHomemadeMonthly);
  const pantryStaples = cleanAmount(input.smartPantryStaplesMonthly);
  const holisticSupplements = cleanAmount(input.holisticSupplementsMonthly);
  const litter = cleanAmount(input.litterMonthly);
  const treats = cleanAmount(input.treatsMonthly);
  const everydayCare = cleanAmount(input.everydayCareAndSuppliesMonthly);
  const emergencyReserve = cleanAmount(input.emergencyReserveMonthly);

  const customItems = (input.customItems ?? [])
    .map((item) => ({
      label: item.label.trim(),
      monthlyAmount: cleanAmount(item.monthlyAmount),
    }))
    .filter((item) => item.label.length > 0 && item.monthlyAmount > 0);

  const customTotal = customItems.reduce((sum, item) => sum + item.monthlyAmount, 0);

  const rawLines: Array<{
    key: string;
    label: string;
    ledgerCategory: string;
    monthlyAmount: number;
  }> = [
    {
      key: 'wet_food',
      label: 'Wet Canned & Pouch Food',
      ledgerCategory: 'Commercial Food',
      monthlyAmount: wetFood,
    },
    {
      key: 'dry_food',
      label: 'Dry & Freeze-Dried Food Bags',
      ledgerCategory: 'Commercial Food',
      monthlyAmount: dryFood,
    },
    {
      key: 'raw_homemade',
      label: 'Raw Meat & Homemade Meal Ingredients',
      ledgerCategory: 'Raw Meat',
      monthlyAmount: rawOrHomemade,
    },
    {
      key: 'smart_pantry_staples',
      label: 'Smart Pantry Staples (Broths, Goat Milk, Toppers)',
      ledgerCategory: 'Commercial Food',
      monthlyAmount: pantryStaples,
    },
    {
      key: 'holistic_supplements',
      label: 'Holistic Remedies, Herbs & Natural Supplements',
      ledgerCategory: 'Remedies and Supplements',
      monthlyAmount: holisticSupplements,
    },
    {
      key: 'litter',
      label: 'Litter & Litter-Box Care',
      ledgerCategory: 'Supplies',
      monthlyAmount: litter,
    },
    {
      key: 'treats',
      label: 'Treats & Quick Snacks',
      ledgerCategory: 'Commercial Food',
      monthlyAmount: treats,
    },
    {
      key: 'everyday_care_supplies',
      label: 'Everyday Care, Bowls, Fountain Filters & Toys',
      ledgerCategory: 'Supplies / Toys/Misc',
      monthlyAmount: everydayCare,
    },
    {
      key: 'emergency_reserve',
      label: 'Monthly Care & Emergency Savings Reserve',
      ledgerCategory: 'Care Reserve',
      monthlyAmount: emergencyReserve,
    },
    ...customItems.map((item, idx) => ({
      key: `custom_${idx + 1}`,
      label: item.label,
      ledgerCategory: 'Toys/Misc',
      monthlyAmount: item.monthlyAmount,
    })),
  ];

  const monthlyHouseholdCost = roundTo(
    rawLines.reduce((sum, line) => sum + line.monthlyAmount, 0),
    2,
  );
  const annualHouseholdCost = roundTo(monthlyHouseholdCost * 12, 2);
  const weeklyHouseholdCost = roundTo(annualHouseholdCost / 52, 2);
  const dailyHouseholdCost = roundTo(annualHouseholdCost / 365, 2);

  const perCatMonthlyCost = roundTo(monthlyHouseholdCost / catCount, 2);
  const perCatAnnualCost = roundTo(annualHouseholdCost / catCount, 2);
  const perCatDailyCost = roundTo(dailyHouseholdCost / catCount, 2);

  const pct = (part: number) =>
    monthlyHouseholdCost > 0 ? roundTo((part / monthlyHouseholdCost) * 100, 1) : 0;

  const categories: CategoryBudgetLine[] = rawLines
    .filter((line) => line.monthlyAmount > 0)
    .map((line) => {
      const annual = roundTo(line.monthlyAmount * 12, 2);
      return {
        key: line.key,
        label: line.label,
        ledgerCategory: line.ledgerCategory,
        monthlyAmount: line.monthlyAmount,
        annualAmount: annual,
        percentOfTotal: pct(line.monthlyAmount),
        formattedMonthly: formatUsd(line.monthlyAmount, 2),
        formattedAnnual: formatUsd(annual, 2),
      };
    });

  const nutritionAndPantryMonthly = roundTo(
    wetFood + dryFood + rawOrHomemade + pantryStaples + treats,
    2,
  );
  const litterAndEverydayCareMonthly = roundTo(litter + everydayCare + customTotal, 2);

  let budgetComparison: PetExpenseResult['budgetComparison'] = null;
  if (input.monthlyBudgetCap !== undefined && input.monthlyBudgetCap > 0) {
    const cap = roundTo(input.monthlyBudgetCap, 2);
    const remaining = roundTo(cap - monthlyHouseholdCost, 2);
    const utilization = roundTo((monthlyHouseholdCost / cap) * 100, 1);
    const isWithinBudget = remaining >= 0;
    budgetComparison = {
      monthlyBudgetCap: cap,
      remainingMonthlyBudget: remaining,
      utilizationPercent: utilization,
      isWithinBudget,
      status: isWithinBudget
        ? `Within monthly budget (${formatUsd(remaining, 2)} remaining).`
        : `Over monthly budget by ${formatUsd(Math.abs(remaining), 2)}.`,
    };
  }

  return {
    inputs: {
      catCount,
      monthlyBudgetCap: budgetComparison ? budgetComparison.monthlyBudgetCap : null,
    },
    totals: {
      monthlyHouseholdCost,
      annualHouseholdCost,
      weeklyHouseholdCost,
      dailyHouseholdCost,
      perCatMonthlyCost,
      perCatAnnualCost,
      perCatDailyCost,
      formattedMonthlyHouseholdCost: formatUsd(monthlyHouseholdCost, 2),
      formattedAnnualHouseholdCost: formatUsd(annualHouseholdCost, 2),
      formattedPerCatMonthlyCost: formatUsd(perCatMonthlyCost, 2),
      formattedPerCatAnnualCost: formatUsd(perCatAnnualCost, 2),
      formattedPerCatDailyCost: formatUsd(perCatDailyCost, 2),
    },
    groupSubtotals: {
      nutritionAndPantryMonthly,
      nutritionAndPantryPercent: pct(nutritionAndPantryMonthly),
      holisticSupplementsMonthly: holisticSupplements,
      holisticSupplementsPercent: pct(holisticSupplements),
      litterAndEverydayCareMonthly,
      litterAndEverydayCarePercent: pct(litterAndEverydayCareMonthly),
      emergencyReserveMonthly: emergencyReserve,
      emergencyReservePercent: pct(emergencyReserve),
    },
    categories,
    budgetComparison,
    actionLinks: {
      savePrivateLedgerAndExportPdf: {
        label: 'Save Full Private Browser Ledger & Export Free PDF Report',
        url: 'https://pet-expenses.mypurrtrack.com',
        note: '100% free, device-local browser storage with zero login and instant structured PDF report download.',
      },
      petExpenseTrackerGuide: {
        label: 'PurrTrack Free Pet Expense Tracker Overview',
        url: 'https://www.mypurrtrack.com/pet-expense-tracker',
      },
      purrTrackWebAppTrial: {
        label: 'Start Your $0 7-Day PurrTrack Web App Free Trial',
        url: 'https://app.mypurrtrack.com',
        pricing: '$0 7-day free trial, then $4.99/mo or $39/yr',
      },
      amazonHolisticSupplies: {
        label: 'Browse Holistic Feline Nutrition, Supplements & Supplies',
        url: 'https://www.amazon.com/shop/acrazykittencaboodle',
      },
    },
    holisticBudgetTips: [
      'Upgrading budget-friendly wet pates with targeted whole-food toppers (pure L-Lysine, nutritional yeast, desiccated beef liver, or organic bone broth) often delivers stronger daily nutrition for less than premium specialty cans.',
      'Track open dry-bag levels and wet-can inventory in PurrTrack Smart Pantry so you avoid duplicate impulse buys and catch low stock before running out.',
      'Log every monthly food, litter, and natural remedy receipt in the free device-local ledger at https://pet-expenses.mypurrtrack.com and export a clean PDF summary whenever you review your household budget.',
    ],
    brand: PURRTRACK_BRAND_FOOTER,
  };
}
