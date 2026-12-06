import { describe, expect, it } from 'vitest';
import { calculateAmazonMixedCardSplit } from '../src/calculators/amazonMixedCardSplitter.js';
import { calculate2026ScheduleCAnd1040 } from '../src/calculators/scheduleCAnd1040Estimator.js';

function assertStrictJazzyBooksBrandSeparation(result: unknown) {
  const serialized = JSON.stringify(result);
  expect(serialized).toContain('Jazzy Management LLC');
  expect(serialized).toContain('JazzyBooks');
  expect(serialized).toContain('info@jazzymgmt.com');
  expect(serialized).toContain('https://books.jazzymgmt.com/logo-mark-512.png');
  expect(serialized).toContain('https://books.jazzymgmt.com/amazon-splitter');
  expect(serialized).toContain('https://books.jazzymgmt.com/resources');
  expect(serialized).toContain('$79/yr Single-Profile | $149/yr Multi-Entity');

  // Strict policy: ZERO calls, ZERO consultations, ZERO DFY offers
  expect(serialized).not.toMatch(/book a (call|workflow audit|consultation)/i);
  expect(serialized).not.toMatch(/schedule a call/i);
  expect(serialized).not.toMatch(/\bdfy\b/i);

  // Strict brand isolation: ZERO PurrTrack or jazzyre.com leakage
  expect(serialized).not.toMatch(/purrtrack|mypurrtrack|acrazykittencaboodle|jazzyre\.com/i);
}

describe('Brand A (JazzyBooks) — Amazon & Mixed-Card Splitter + 2026 Schedule C & 1040 Estimator', () => {
  it('11. Amazon Mixed-Card Splitter calculates penny-exact splits, partial gift-card offset, cross-entity mirror, $0.00 Card Balance Change mode, and 1040 Side-Lists', () => {
    const res = calculateAmazonMixedCardSplit({
      primaryEntityName: 'Apex Consulting LLC',
      cardAccountName: 'Chase Ink Business Cash',
      isCardStatementReconciled: true,
      orderId: '113-3019482-7741200',
      orderDate: '2026-11-18',
      giftCardApplied: 50.0,
      items: [
        {
          description: 'Brother Laser Printer Toner Cartridge',
          amount: 84.99,
          category: 'Office Supplies',
          allocation: 'business',
        },
        {
          description: 'Smart Keyless Entry Lock (Unit 2B)',
          amount: 129.5,
          category: 'Repairs & Maintenance',
          allocation: 'cross_entity',
          targetEntity: 'Oakwood Rentals LLC',
        },
        {
          description: 'Household Paper Towels & Dish Soap',
          amount: 31.25,
          category: 'Personal',
          allocation: 'personal',
        },
        {
          description: 'Omron Platinum Wireless Blood Pressure Monitor',
          amount: 79.99,
          category: 'Medical / OTC Supplies',
          allocation: 'side_list_medical',
        },
        {
          description: 'Local Food Bank 501(c)(3) Cash Donation',
          amount: 100.0,
          category: 'Charity — Cash (501c3)',
          allocation: 'side_list_charity_cash',
        },
        {
          description: 'Campaign Hat (Political Merch)',
          amount: 24.27,
          category: 'Political — Merch (Non-Deductible)',
          allocation: 'side_list_non_deductible',
        },
      ],
    });

    // Gross = 84.99 + 129.50 + 31.25 + 79.99 + 100.00 + 24.27 = 450.00
    expect(res.totals.grossOrderTotal).toBe(450);
    expect(res.totals.totalGiftCardApplied).toBe(50);
    expect(res.totals.netCardCharge).toBe(400);
    expect(res.totals.businessExpensesTotal).toBe(84.99);
    expect(res.totals.crossEntityTotal).toBe(129.5);
    expect(res.totals.purePersonalTotal).toBe(31.25);
    expect(res.totals.personal1040SideListTotal).toBe(204.26);
    expect(res.totals.personalOwnerDrawTotal).toBe(235.51);

    // Penny-exact gift-card apportionment across all items sums to exactly $50.00
    const sumItemGiftCardCents = res.items.reduce(
      (sum, item) => sum + Math.round(item.giftCardOffset * 100),
      0,
    );
    expect(sumItemGiftCardCents).toBe(5000);

    // Reconciled $0.00 Card Balance Change journal entry
    expect(res.journalReclassification.mode).toBe('RECONCILED_ZERO_CARD_BALANCE_CHANGE');
    expect(res.journalReclassification.cardBalanceChange).toBe(0);
    expect(res.journalReclassification.formattedCardBalanceChange).toBe('$0.00');
    expect(res.journalReclassification.totalDebits).toBe(450);
    expect(res.journalReclassification.totalCredits).toBe(450);
    expect(res.journalReclassification.isBalanced).toBe(true);

    // Cross-entity intercompany mirror
    expect(res.crossEntitySplits).toHaveLength(1);
    expect(res.crossEntitySplits[0].targetEntity).toBe('Oakwood Rentals LLC');
    expect(res.crossEntitySplits[0].intercompanyMirrorEntry.intercompanyNetBalance).toBe(0);

    // 2026 Personal 1040 Side-List subtotals ($0.00 business book impact)
    expect(res.personal1040SideLists.businessBookImpact).toBe(0);
    expect(res.personal1040SideLists.medicalOopTotal).toBe(79.99);
    expect(res.personal1040SideLists.cashCharity501c3Total).toBe(100);
    expect(res.personal1040SideLists.nonDeductibleExcludedTotal).toBe(24.27);

    // Direct unlock URLs
    expect(res.actionLinks.freeZeroLoginBrowserTool.url).toBe(
      'https://books.jazzymgmt.com/amazon-splitter',
    );
    expect(res.actionLinks.fullJazzyBooks.url).toBe('https://books.jazzymgmt.com');

    assertStrictJazzyBooksBrandSeparation(res);
  });

  it('11b. Amazon Mixed-Card Splitter handles unreconciled direct posting, category inference, 100% gift-card orders, and invalid excess gift cards', () => {
    const unreconciled = calculateAmazonMixedCardSplit({
      isCardStatementReconciled: false,
      giftCardApplied: 10,
      items: [
        { description: 'USB-C Hub', amount: 30, category: 'Office Supplies' },
        { description: 'Vitamin D3 Supplement', amount: 20, category: 'Supplements & Wellness' },
      ],
    });
    expect(unreconciled.journalReclassification.mode).toBe('UNRECONCILED_DIRECT_CARD_POSTING');
    expect(unreconciled.journalReclassification.cardBalanceChange).toBe(40);
    expect(unreconciled.journalReclassification.isBalanced).toBe(true);
    expect(unreconciled.personal1040SideLists.medicalOopTotal).toBe(20);

    const fullGiftCard = calculateAmazonMixedCardSplit({
      isCardStatementReconciled: true,
      giftCardApplied: 50,
      items: [{ description: 'Desk Lamp', amount: 50, allocation: 'business' }],
    });
    expect(fullGiftCard.totals.netCardCharge).toBe(0);
    expect(fullGiftCard.journalReclassification.isBalanced).toBe(true);
    expect(fullGiftCard.journalReclassification.totalDebits).toBe(50);
    expect(fullGiftCard.journalReclassification.totalCredits).toBe(50);

    expect(() =>
      calculateAmazonMixedCardSplit({
        giftCardApplied: 75,
        items: [{ description: 'Mouse', amount: 50, allocation: 'business' }],
      }),
    ).toThrow(/exceeds gross order total/i);
  });

  it('12. 2026 Schedule C & 1040 Estimator maps Lines 8–27b, 2026 split-year mileage ($0.725 H1 / $0.76 H2), 50% meals, non-deductible political exclusions, Medical > 7.5% AGI, and permanent $1k/$2k cash charity', () => {
    const singleResult = calculate2026ScheduleCAnd1040({
      entityType: 'sole_prop_no_llc',
      filingStatus: 'single',
      deductionMethod: 'standard',
      estimatedAgi: 80000,
      grossReceipts: 110000,
      otherBusinessIncome: 500,
      expenses: [
        { category: 'Advertising', amount: 2400 },
        { category: 'Contract Labor', amount: 12000 },
        { category: 'Business Insurance', amount: 1200 },
        { category: 'Legal & Accounting', amount: 1800 },
        { category: 'Office Supplies', amount: 950 },
        { category: 'Business Travel', amount: 1500 },
        { category: 'Business Meals', amount: 1000 }, // 50% = $500 deductible, $500 excluded
        { category: 'Internet & Business Phone', amount: 1440 },
        { category: 'Software & Subscriptions', amount: 2100 }, // Line 27b
        { category: 'Merchant & Bank Fees', amount: 610 }, // Line 27b
        { category: 'Political Contributions — ActBlue', amount: 500 }, // Excluded!
      ],
      mileage2026: {
        h1BusinessMiles: 1000, // 1000 * $0.725 = $725.00
        h2BusinessMiles: 1500, // 1500 * $0.76  = $1,140.00 -> Total = $1,865.00 on Line 9
        medicalMilesH1: 100, // $20.50
        medicalMilesH2: 100, // $23.50 -> Total medical mileage = $44.00
      },
      homeOfficeDeduction: 1500,
      personal1040SideLists: {
        medicalOutOfPocket: 7200, // + $44 medical mileage = $7,244 vs 7.5% of $80k ($6,000) -> $1,244 deductible
        cashCharity501c3: 1400, // Single cap = $1,000 ($400 excess)
        donatedItemsThriftValue: 350, // Does not count for standard deduction $1k rule
        politicalContributions: 250,
      },
    });

    expect(singleResult.taxYear).toBe(2026);
    expect(singleResult.entityProfile.requiresLlc).toBe(false);
    expect(singleResult.scheduleC.income.line7GrossIncome).toBe(110500);

    // 2026 Split-Year Business Mileage
    expect(singleResult.mileage2026.businessH1Rate).toBe(0.725);
    expect(singleResult.mileage2026.businessH2Rate).toBe(0.76);
    expect(singleResult.mileage2026.businessH1Deduction).toBe(725);
    expect(singleResult.mileage2026.businessH2Deduction).toBe(1140);
    expect(singleResult.mileage2026.totalBusinessMileageDeduction).toBe(1865);

    const lineByKey = (key: string) =>
      singleResult.scheduleC.expensesLines8To27b.find((l) => l.key === key)?.amount;

    expect(lineByKey('line_8')).toBe(2400);
    expect(lineByKey('line_9')).toBe(1865);
    expect(lineByKey('line_11')).toBe(12000);
    expect(lineByKey('line_15')).toBe(1200);
    expect(lineByKey('line_17')).toBe(1800);
    expect(lineByKey('line_18')).toBe(950);
    expect(lineByKey('line_24a')).toBe(1500);
    expect(lineByKey('line_24b')).toBe(500); // 50% statutory limit
    expect(lineByKey('line_25')).toBe(1440);
    expect(lineByKey('line_27b')).toBe(2710); // 2100 + 610

    // Total Schedule C Expenses = 2400 + 1865 + 12000 + 1200 + 1800 + 950 + 1500 + 500 + 1440 + 2710 = 26,365
    expect(singleResult.scheduleC.line28TotalExpenses).toBe(26365);
    expect(singleResult.scheduleC.line29TentativeProfitOrLoss).toBe(84135);
    expect(singleResult.scheduleC.line30HomeOfficeDeduction).toBe(1500);
    expect(singleResult.scheduleC.line31NetProfitOrLoss).toBe(82635);

    // Non-deductible exclusions = $500 political (in expenses) + $500 meals 50% + $250 political (in side-list) = $1,250
    expect(singleResult.nonDeductibleExclusions.totalExcludedAmount).toBe(1250);

    // Personal 1040 Side-Lists: Medical > 7.5% AGI & Permanent 2026 $1,000 Single Cash Charity
    expect(singleResult.personal1040SideLists.scheduleCImpact).toBe(0);
    expect(singleResult.personal1040SideLists.medicalDeductionAnalysis.totalQualifiedMedical).toBe(7244);
    expect(singleResult.personal1040SideLists.medicalDeductionAnalysis.agiFloor7Point5Percent).toBe(6000);
    expect(singleResult.personal1040SideLists.medicalDeductionAnalysis.deductibleMedicalAboveFloor).toBe(1244);

    expect(
      singleResult.personal1040SideLists.charity2026Analysis.permanent2026StandardDeductionRule
        .filingStatusCap,
    ).toBe(1000);
    expect(
      singleResult.personal1040SideLists.charity2026Analysis.permanent2026StandardDeductionRule
        .eligibleCashCharityDeduction,
    ).toBe(1000);
    expect(
      singleResult.personal1040SideLists.charity2026Analysis.permanent2026StandardDeductionRule
        .excessCashCharityAboveCap,
    ).toBe(400);

    expect(singleResult.actionLinks.fullJazzyBooks.url).toBe('https://books.jazzymgmt.com');
    expect(singleResult.actionLinks.resources.url).toBe('https://books.jazzymgmt.com/resources');

    assertStrictJazzyBooksBrandSeparation(singleResult);
  });

  it('12b. 2026 Schedule C & 1040 Estimator applies $2,000 MFJ cash charity cap and 0.5% AGI itemized charity floor for LLCs', () => {
    const mfjStandard = calculate2026ScheduleCAnd1040({
      entityType: 'single_member_llc',
      filingStatus: 'married_filing_jointly',
      deductionMethod: 'standard',
      estimatedAgi: 150000,
      revenues: [{ description: 'Advisory Retainers', amount: 180000 }],
      expenses: [{ category: 'Software', amount: 3000 }],
      personal1040SideLists: {
        medicalOutOfPocket: 4000, // Below 7.5% of $150k ($11,250) -> $0 deductible
        cashCharity501c3: 2500, // MFJ Standard Deduction cap = $2,000
      },
    });

    expect(mfjStandard.entityProfile.entityType).toBe('single_member_llc');
    expect(mfjStandard.personal1040SideLists.medicalDeductionAnalysis.deductibleMedicalAboveFloor).toBe(0);
    expect(mfjStandard.personal1040SideLists.medicalDeductionAnalysis.shortfallToReachThreshold).toBe(7250);
    expect(
      mfjStandard.personal1040SideLists.charity2026Analysis.permanent2026StandardDeductionRule
        .filingStatusCap,
    ).toBe(2000);
    expect(
      mfjStandard.personal1040SideLists.charity2026Analysis.activeEstimatedCharityDeduction,
    ).toBe(2000);

    const itemized = calculate2026ScheduleCAnd1040({
      entityType: 'single_member_llc',
      filingStatus: 'married_filing_jointly',
      deductionMethod: 'itemized',
      estimatedAgi: 200000, // 0.5% floor = $1,000
      personal1040SideLists: {
        cashCharity501c3: 4000,
        donatedItemsThriftValue: 1000,
      },
    });
    expect(itemized.personal1040SideLists.charity2026Analysis.itemized2026Rule.agiFloor0Point5Percent).toBe(1000);
    expect(itemized.personal1040SideLists.charity2026Analysis.activeEstimatedCharityDeduction).toBe(4000);
  });
});
