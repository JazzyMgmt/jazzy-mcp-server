import {
  createJazzyBooksBrandFooter,
  formatUsd,
  fromCents,
  JAZZYBOOKS_PRICING,
  JAZZYBOOKS_URLS,
  toCents,
  type JazzyBooksBrandFooter,
} from '../brands.js';

export type MixedCardAllocationFlag =
  | 'business'
  | 'cross_entity'
  | 'personal'
  | 'side_list_medical'
  | 'side_list_charity_cash'
  | 'side_list_charity_items'
  | 'side_list_non_deductible'
  | 'side_list_other';

export interface AmazonMixedCardItemInput {
  description: string;
  amount: number;
  category?: string;
  allocation?: MixedCardAllocationFlag;
  targetEntity?: string;
  giftCardApplied?: number;
}

export interface AmazonMixedCardSplitterInput {
  items: AmazonMixedCardItemInput[];
  giftCardApplied?: number;
  isCardStatementReconciled?: boolean;
  primaryEntityName?: string;
  cardAccountName?: string;
  reconciledSuspenseAccount?: string;
  orderId?: string;
  orderDate?: string;
}

export interface SplitItemDetail {
  index: number;
  description: string;
  category: string;
  allocation: MixedCardAllocationFlag;
  targetEntity?: string;
  grossAmount: number;
  giftCardOffset: number;
  netCardPortion: number;
  formattedGrossAmount: string;
  formattedGiftCardOffset: string;
  formattedNetCardPortion: string;
}

export interface JournalEntryLine {
  account: string;
  accountType: 'Expense' | 'Asset' | 'Liability' | 'Equity' | 'Clearing';
  debit: number;
  credit: number;
  formattedDebit: string;
  formattedCredit: string;
  memo: string;
}

export interface CrossEntitySplitSummary {
  targetEntity: string;
  itemCount: number;
  grossAmount: number;
  giftCardOffset: number;
  netCardPortion: number;
  formattedGrossAmount: string;
  categories: Array<{ category: string; amount: number; formattedAmount: string }>;
  intercompanyMirrorEntry: {
    entity: string;
    intercompanyNetBalance: 0;
    formattedIntercompanyNetBalance: '$0.00';
    lines: JournalEntryLine[];
  };
}

export interface AmazonMixedCardSplitterResult {
  inputs: {
    itemCount: number;
    primaryEntityName: string;
    cardAccountName: string;
    isCardStatementReconciled: boolean;
    orderId?: string;
    orderDate?: string;
  };
  totals: {
    grossOrderTotal: number;
    totalGiftCardApplied: number;
    netCardCharge: number;
    businessExpensesTotal: number;
    crossEntityTotal: number;
    personalOwnerDrawTotal: number;
    purePersonalTotal: number;
    personal1040SideListTotal: number;
    formattedGrossOrderTotal: string;
    formattedTotalGiftCardApplied: string;
    formattedNetCardCharge: string;
    formattedBusinessExpensesTotal: string;
    formattedCrossEntityTotal: string;
    formattedPersonalOwnerDrawTotal: string;
    formattedPersonal1040SideListTotal: string;
  };
  businessExpensesByCategory: Array<{
    category: string;
    itemCount: number;
    amount: number;
    giftCardOffset: number;
    netCardPortion: number;
    formattedAmount: string;
  }>;
  crossEntitySplits: CrossEntitySplitSummary[];
  partialGiftCardOffset: {
    totalGiftCardApplied: number;
    businessAndCrossEntityGiftCardOffset: number;
    personalAndSideListGiftCardOffset: number;
    netCardCharge: number;
    accountingTreatment: string;
  };
  personal1040SideLists: {
    businessBookImpact: 0;
    formattedBusinessBookImpact: '$0.00';
    medicalOopTotal: number;
    cashCharity501c3Total: number;
    donatedItemsThriftTotal: number;
    nonDeductibleExcludedTotal: number;
    otherSideListTotal: number;
    totalSideListTracked: number;
    formattedMedicalOopTotal: string;
    formattedCashCharity501c3Total: string;
    formattedDonatedItemsThriftTotal: string;
    formattedNonDeductibleExcludedTotal: string;
    formattedOtherSideListTotal: string;
    formattedTotalSideListTracked: string;
    taxNotes: string[];
  };
  journalReclassification: {
    mode: 'RECONCILED_ZERO_CARD_BALANCE_CHANGE' | 'UNRECONCILED_DIRECT_CARD_POSTING';
    isCardStatementReconciled: boolean;
    cardBalanceChange: number;
    formattedCardBalanceChange: string;
    totalDebits: number;
    totalCredits: number;
    isBalanced: boolean;
    explanation: string;
    lines: JournalEntryLine[];
  };
  items: SplitItemDetail[];
  summary: string;
  actionLinks: {
    freeZeroLoginBrowserTool: {
      name: string;
      url: typeof JAZZYBOOKS_URLS.amazonSplitter;
      description: string;
    };
    fullJazzyBooks: {
      name: string;
      url: typeof JAZZYBOOKS_URLS.app;
      freeTrial: string;
      pricing: typeof JAZZYBOOKS_PRICING.summary;
      iconUrl: typeof JAZZYBOOKS_URLS.icon512;
      description: string;
    };
    resources: {
      name: string;
      url: typeof JAZZYBOOKS_URLS.resources;
    };
  };
  brand: JazzyBooksBrandFooter;
}

function inferAllocation(
  item: AmazonMixedCardItemInput,
  primaryEntityName: string,
): MixedCardAllocationFlag {
  if (item.allocation) {
    return item.allocation;
  }

  const target = item.targetEntity?.trim();
  if (target && target.toLowerCase() !== primaryEntityName.trim().toLowerCase()) {
    return 'cross_entity';
  }

  const cat = (item.category ?? '').trim().toLowerCase();
  if (!cat) {
    return 'business';
  }

  if (
    /political|\bpac\b|actblue|winred|lobbying|campaign|personal gift|crowdfunding|gofundme/.test(
      cat,
    )
  ) {
    return 'side_list_non_deductible';
  }

  if (
    /donated item|thrift|goodwill|non-?cash charity|non-?cash donation/.test(cat)
  ) {
    return 'side_list_charity_items';
  }

  if (/charity|charitable|501\(?c\)?\(?3\)?|donation|tithe/.test(cat)) {
    return 'side_list_charity_cash';
  }

  if (
    /medical|dental|vision|optical|hsa|fsa|\botc\b|chiro|supplement|wellness|pharmacy|prescription/.test(
      cat,
    )
  ) {
    return 'side_list_medical';
  }

  if (/side.?list|1040|property tax|\bsalt\b|childcare|mortgage interest/.test(cat)) {
    return 'side_list_other';
  }

  if (/cross.?entity|intercompany|due from/.test(cat)) {
    return 'cross_entity';
  }

  if (/personal|owner draw|household|grocer|family/.test(cat)) {
    return 'personal';
  }

  return 'business';
}

function defaultCategoryForAllocation(allocation: MixedCardAllocationFlag): string {
  switch (allocation) {
    case 'business':
      return 'Office & Business Supplies';
    case 'cross_entity':
      return 'Cross-Entity Operating Expense';
    case 'personal':
      return 'Personal / Owner Draw';
    case 'side_list_medical':
      return 'Medical & Supplements OOP';
    case 'side_list_charity_cash':
      return 'Charity — Cash (501c3)';
    case 'side_list_charity_items':
      return 'Charity — Donated Items';
    case 'side_list_non_deductible':
      return 'Political / Non-Deductible';
    case 'side_list_other':
      return 'Personal 1040 Side-List (Other)';
  }
}

/**
 * Penny-exact largest-remainder (Hamilton) apportionment.
 * Guarantees sum(result) === totalToDistributeCents with zero floating-point drift.
 */
function apportionCentsProportionally(
  capacitiesCents: number[],
  totalToDistributeCents: number,
): number[] {
  const result = capacitiesCents.map(() => 0);
  if (totalToDistributeCents <= 0) {
    return result;
  }

  const totalCapacity = capacitiesCents.reduce((sum, c) => sum + c, 0);
  if (totalCapacity <= 0) {
    return result;
  }

  const exactShares = capacitiesCents.map((cap, index) => {
    const exact = (cap * totalToDistributeCents) / totalCapacity;
    const floored = Math.min(cap, Math.floor(exact));
    return { index, cap, floored, remainder: exact - floored };
  });

  let distributed = 0;
  for (const share of exactShares) {
    result[share.index] = share.floored;
    distributed += share.floored;
  }

  let leftover = totalToDistributeCents - distributed;
  const byRemainder = [...exactShares].sort((a, b) => {
    if (b.remainder !== a.remainder) return b.remainder - a.remainder;
    if (b.cap !== a.cap) return b.cap - a.cap;
    return a.index - b.index;
  });

  for (const share of byRemainder) {
    if (leftover <= 0) break;
    if (result[share.index] < share.cap) {
      result[share.index] += 1;
      leftover -= 1;
    }
  }

  return result;
}

function makeJournalLine(
  account: string,
  accountType: JournalEntryLine['accountType'],
  debitCents: number,
  creditCents: number,
  memo: string,
): JournalEntryLine {
  const debit = fromCents(debitCents);
  const credit = fromCents(creditCents);
  return {
    account,
    accountType,
    debit,
    credit,
    formattedDebit: formatUsd(debit, 2),
    formattedCredit: formatUsd(credit, 2),
    memo,
  };
}

/**
 * Deterministic penny-exact Amazon & Mixed Credit-Card Order Splitter
 * matching JazzyBooks's $0.00 Card Balance Change reclassification ledger engine
 * (https://books.jazzymgmt.com/amazon-splitter).
 */
export function calculateAmazonMixedCardSplit(
  input: AmazonMixedCardSplitterInput,
): AmazonMixedCardSplitterResult {
  if (!input.items || input.items.length === 0) {
    throw new Error('At least one order item is required to split a mixed card charge.');
  }

  const primaryEntityName = input.primaryEntityName?.trim() || 'Primary Business';
  const cardAccountName = input.cardAccountName?.trim() || 'Mixed Business/Personal Credit Card';
  const reconciledSuspenseAccount =
    input.reconciledSuspenseAccount?.trim() ||
    'Uncategorized Card Charges (Reclassification Offset)';
  const isCardStatementReconciled = input.isCardStatementReconciled ?? true;
  const orderLevelGiftCardCents = toCents(input.giftCardApplied ?? 0);

  if (orderLevelGiftCardCents < 0) {
    throw new Error('giftCardApplied cannot be negative.');
  }

  const normalized = input.items.map((raw, idx) => {
    const grossCents = toCents(raw.amount);
    if (grossCents <= 0) {
      throw new Error(`Item #${idx + 1} ("${raw.description}") must have an amount > $0.00.`);
    }
    const explicitGiftCardCents = toCents(raw.giftCardApplied ?? 0);
    if (explicitGiftCardCents < 0) {
      throw new Error(`Item #${idx + 1} ("${raw.description}") giftCardApplied cannot be negative.`);
    }
    if (explicitGiftCardCents > grossCents) {
      throw new Error(
        `Item #${idx + 1} ("${raw.description}") giftCardApplied (${formatUsd(fromCents(explicitGiftCardCents), 2)}) exceeds item amount (${formatUsd(fromCents(grossCents), 2)}).`,
      );
    }

    const allocation = inferAllocation(raw, primaryEntityName);
    const category = raw.category?.trim() || defaultCategoryForAllocation(allocation);
    const targetEntity =
      allocation === 'cross_entity'
        ? raw.targetEntity?.trim() || 'Secondary Entity'
        : undefined;

    return {
      index: idx + 1,
      description: raw.description.trim(),
      category,
      allocation,
      targetEntity,
      grossCents,
      explicitGiftCardCents,
      remainingCapacityCents: grossCents - explicitGiftCardCents,
    };
  });

  const grossOrderTotalCents = normalized.reduce((sum, item) => sum + item.grossCents, 0);
  const explicitGiftCardTotalCents = normalized.reduce(
    (sum, item) => sum + item.explicitGiftCardCents,
    0,
  );
  const remainingOrderCapacityCents = grossOrderTotalCents - explicitGiftCardTotalCents;

  if (orderLevelGiftCardCents > remainingOrderCapacityCents) {
    throw new Error(
      `Total gift card applied (${formatUsd(fromCents(explicitGiftCardTotalCents + orderLevelGiftCardCents), 2)}) exceeds gross order total (${formatUsd(fromCents(grossOrderTotalCents), 2)}).`,
    );
  }

  const apportionedOrderGiftCardCents = apportionCentsProportionally(
    normalized.map((item) => item.remainingCapacityCents),
    orderLevelGiftCardCents,
  );

  const splitItemsInternal = normalized.map((item, idx) => {
    const giftCardCents = item.explicitGiftCardCents + apportionedOrderGiftCardCents[idx];
    const netCardCents = item.grossCents - giftCardCents;
    return {
      ...item,
      giftCardCents,
      netCardCents,
    };
  });

  const totalGiftCardCents = splitItemsInternal.reduce((sum, item) => sum + item.giftCardCents, 0);
  const netCardChargeCents = grossOrderTotalCents - totalGiftCardCents;

  // Group business expenses by category
  const businessMap = new Map<
    string,
    { itemCount: number; grossCents: number; giftCardCents: number; netCardCents: number }
  >();

  // Group cross-entity splits by targetEntity -> category
  const crossEntityMap = new Map<
    string,
    {
      itemCount: number;
      grossCents: number;
      giftCardCents: number;
      netCardCents: number;
      categories: Map<string, number>;
    }
  >();

  let businessExpensesTotalCents = 0;
  let crossEntityTotalCents = 0;
  let purePersonalCents = 0;
  let medicalOopCents = 0;
  let cashCharity501c3Cents = 0;
  let donatedItemsThriftCents = 0;
  let nonDeductibleExcludedCents = 0;
  let otherSideListCents = 0;

  let businessAndCrossEntityGiftCardCents = 0;
  let personalAndSideListGiftCardCents = 0;

  for (const item of splitItemsInternal) {
    if (item.allocation === 'business') {
      businessExpensesTotalCents += item.grossCents;
      businessAndCrossEntityGiftCardCents += item.giftCardCents;
      const existing = businessMap.get(item.category) ?? {
        itemCount: 0,
        grossCents: 0,
        giftCardCents: 0,
        netCardCents: 0,
      };
      existing.itemCount += 1;
      existing.grossCents += item.grossCents;
      existing.giftCardCents += item.giftCardCents;
      existing.netCardCents += item.netCardCents;
      businessMap.set(item.category, existing);
    } else if (item.allocation === 'cross_entity') {
      crossEntityTotalCents += item.grossCents;
      businessAndCrossEntityGiftCardCents += item.giftCardCents;
      const entityKey = item.targetEntity ?? 'Secondary Entity';
      const existing = crossEntityMap.get(entityKey) ?? {
        itemCount: 0,
        grossCents: 0,
        giftCardCents: 0,
        netCardCents: 0,
        categories: new Map<string, number>(),
      };
      existing.itemCount += 1;
      existing.grossCents += item.grossCents;
      existing.giftCardCents += item.giftCardCents;
      existing.netCardCents += item.netCardCents;
      existing.categories.set(
        item.category,
        (existing.categories.get(item.category) ?? 0) + item.grossCents,
      );
      crossEntityMap.set(entityKey, existing);
    } else {
      personalAndSideListGiftCardCents += item.giftCardCents;
      switch (item.allocation) {
        case 'personal':
          purePersonalCents += item.grossCents;
          break;
        case 'side_list_medical':
          medicalOopCents += item.grossCents;
          break;
        case 'side_list_charity_cash':
          cashCharity501c3Cents += item.grossCents;
          break;
        case 'side_list_charity_items':
          donatedItemsThriftCents += item.grossCents;
          break;
        case 'side_list_non_deductible':
          nonDeductibleExcludedCents += item.grossCents;
          break;
        case 'side_list_other':
          otherSideListCents += item.grossCents;
          break;
      }
    }
  }

  const totalSideListCents =
    medicalOopCents +
    cashCharity501c3Cents +
    donatedItemsThriftCents +
    nonDeductibleExcludedCents +
    otherSideListCents;
  const personalOwnerDrawTotalCents = purePersonalCents + totalSideListCents;

  const businessExpensesByCategory = Array.from(businessMap.entries()).map(([category, data]) => ({
    category,
    itemCount: data.itemCount,
    amount: fromCents(data.grossCents),
    giftCardOffset: fromCents(data.giftCardCents),
    netCardPortion: fromCents(data.netCardCents),
    formattedAmount: formatUsd(fromCents(data.grossCents), 2),
  }));

  const refSuffix = input.orderId ? ` (Order ${input.orderId})` : '';

  const crossEntitySplits: CrossEntitySplitSummary[] = Array.from(crossEntityMap.entries()).map(
    ([targetEntity, data]) => {
      const categories = Array.from(data.categories.entries()).map(([category, amountCents]) => ({
        category,
        amount: fromCents(amountCents),
        formattedAmount: formatUsd(fromCents(amountCents), 2),
      }));

      const mirrorLines: JournalEntryLine[] = [];
      for (const [category, amountCents] of data.categories.entries()) {
        mirrorLines.push(
          makeJournalLine(
            `${category} (${targetEntity})`,
            'Expense',
            amountCents,
            0,
            `Mirrored cross-entity expense paid via ${primaryEntityName}${refSuffix}`,
          ),
        );
      }
      mirrorLines.push(
        makeJournalLine(
          `Due To ${primaryEntityName} (Intercompany Payable)`,
          'Liability',
          0,
          data.grossCents,
          `Intercompany mirror payable to ${primaryEntityName}${refSuffix}`,
        ),
      );

      return {
        targetEntity,
        itemCount: data.itemCount,
        grossAmount: fromCents(data.grossCents),
        giftCardOffset: fromCents(data.giftCardCents),
        netCardPortion: fromCents(data.netCardCents),
        formattedGrossAmount: formatUsd(fromCents(data.grossCents), 2),
        categories,
        intercompanyMirrorEntry: {
          entity: targetEntity,
          intercompanyNetBalance: 0,
          formattedIntercompanyNetBalance: '$0.00',
          lines: mirrorLines,
        },
      };
    },
  );

  // Build balanced penny-exact double-entry journal lines for Primary Entity
  const journalLines: JournalEntryLine[] = [];
  let totalDebitsCents = 0;
  let totalCreditsCents = 0;

  for (const [category, data] of businessMap.entries()) {
    journalLines.push(
      makeJournalLine(
        `${category} (${primaryEntityName})`,
        'Expense',
        data.grossCents,
        0,
        `Business expense split (${data.itemCount} item${data.itemCount === 1 ? '' : 's'})${refSuffix}`,
      ),
    );
    totalDebitsCents += data.grossCents;
  }

  for (const [targetEntity, data] of crossEntityMap.entries()) {
    journalLines.push(
      makeJournalLine(
        `Due From ${targetEntity} (Intercompany Receivable)`,
        'Asset',
        data.grossCents,
        0,
        `Paid on behalf of ${targetEntity} (${data.itemCount} item${data.itemCount === 1 ? '' : 's'})${refSuffix}`,
      ),
    );
    totalDebitsCents += data.grossCents;
  }

  if (personalOwnerDrawTotalCents > 0) {
    const drawMemoParts: string[] = [];
    if (purePersonalCents > 0) {
      drawMemoParts.push(`Personal ${formatUsd(fromCents(purePersonalCents), 2)}`);
    }
    if (totalSideListCents > 0) {
      drawMemoParts.push(
        `1040 Side-List ${formatUsd(fromCents(totalSideListCents), 2)} ($0.00 Business P&L impact)`,
      );
    }
    journalLines.push(
      makeJournalLine(
        `Owner Draw — Personal & 1040 Side-List (${primaryEntityName})`,
        'Equity',
        personalOwnerDrawTotalCents,
        0,
        `${drawMemoParts.join(' + ')}${refSuffix}`,
      ),
    );
    totalDebitsCents += personalOwnerDrawTotalCents;
  }

  if (netCardChargeCents > 0) {
    if (isCardStatementReconciled) {
      journalLines.push(
        makeJournalLine(
          reconciledSuspenseAccount,
          'Clearing',
          0,
          netCardChargeCents,
          `$0.00 Card Balance Change reclassification offset for reconciled charge on ${cardAccountName}${refSuffix}`,
        ),
      );
    } else {
      journalLines.push(
        makeJournalLine(
          cardAccountName,
          'Liability',
          0,
          netCardChargeCents,
          `Net card charge posted directly to ${cardAccountName}${refSuffix}`,
        ),
      );
    }
    totalCreditsCents += netCardChargeCents;
  }

  if (totalGiftCardCents > 0) {
    journalLines.push(
      makeJournalLine(
        'Owner Contribution — Personal Amazon Gift Card Applied',
        'Equity',
        0,
        totalGiftCardCents,
        `Partial gift-card offset (${formatUsd(fromCents(totalGiftCardCents), 2)}) preserving full item cost basis${refSuffix}`,
      ),
    );
    totalCreditsCents += totalGiftCardCents;
  }

  const cardBalanceChangeCents = isCardStatementReconciled ? 0 : netCardChargeCents;

  const taxNotes: string[] = [
    'Personal 1040 Side-List items are booked to Owner Draw on business books ($0.00 Schedule C P&L impact).',
  ];
  if (medicalOopCents > 0) {
    taxNotes.push(
      `Medical & Supplements OOP (${formatUsd(fromCents(medicalOopCents), 2)}): Schedule A medical deduction applies only to total qualified medical expenses exceeding 7.5% of AGI (verify HSA/FSA eligibility separately).`,
    );
  }
  if (cashCharity501c3Cents > 0) {
    taxNotes.push(
      `2026 Cash Charity 501(c)(3) (${formatUsd(fromCents(cashCharity501c3Cents), 2)}): Permanent 2026 IRS rule allows non-itemizers taking the Standard Deduction to deduct up to $1,000 (Single) or $2,000 (Married Filing Jointly) in qualifying cash donations.`,
    );
  }
  if (donatedItemsThriftCents > 0) {
    taxNotes.push(
      `Donated Items (${formatUsd(fromCents(donatedItemsThriftCents), 2)}): Non-cash donated goods do NOT qualify for the 2026 $1,000/$2,000 non-itemizer cash charity rule (Schedule A itemizers only).`,
    );
  }
  if (nonDeductibleExcludedCents > 0) {
    taxNotes.push(
      `Non-Deductible Excluded (${formatUsd(fromCents(nonDeductibleExcludedCents), 2)}): Political contributions, campaign merch, and personal gifts/crowdfunding are $0.00 deductible on both Schedule C and Form 1040.`,
    );
  }

  const itemsOutput: SplitItemDetail[] = splitItemsInternal.map((item) => ({
    index: item.index,
    description: item.description,
    category: item.category,
    allocation: item.allocation,
    ...(item.targetEntity ? { targetEntity: item.targetEntity } : {}),
    grossAmount: fromCents(item.grossCents),
    giftCardOffset: fromCents(item.giftCardCents),
    netCardPortion: fromCents(item.netCardCents),
    formattedGrossAmount: formatUsd(fromCents(item.grossCents), 2),
    formattedGiftCardOffset: formatUsd(fromCents(item.giftCardCents), 2),
    formattedNetCardPortion: formatUsd(fromCents(item.netCardCents), 2),
  }));

  const summary = [
    `Split ${itemsOutput.length} item${itemsOutput.length === 1 ? '' : 's'} totaling ${formatUsd(fromCents(grossOrderTotalCents), 2)}`,
    totalGiftCardCents > 0
      ? `(${formatUsd(fromCents(totalGiftCardCents), 2)} gift card offset + ${formatUsd(fromCents(netCardChargeCents), 2)} net card charge)`
      : `(${formatUsd(fromCents(netCardChargeCents), 2)} net card charge)`,
    `into Business Expenses ${formatUsd(fromCents(businessExpensesTotalCents), 2)},`,
    `Cross-Entity ${formatUsd(fromCents(crossEntityTotalCents), 2)},`,
    `Personal/Owner Draw ${formatUsd(fromCents(personalOwnerDrawTotalCents), 2)}`,
    `(including ${formatUsd(fromCents(totalSideListCents), 2)} tracked on 2026 Personal 1040 Side-Lists with $0.00 business book impact).`,
    isCardStatementReconciled
      ? 'Reconciled $0.00 Card Balance Change mode active: reconciled card balance is unchanged ($0.00).'
      : `Unreconciled posting mode: ${cardAccountName} liability credited by ${formatUsd(fromCents(netCardChargeCents), 2)}.`,
  ].join(' ');

  return {
    inputs: {
      itemCount: itemsOutput.length,
      primaryEntityName,
      cardAccountName,
      isCardStatementReconciled,
      ...(input.orderId ? { orderId: input.orderId } : {}),
      ...(input.orderDate ? { orderDate: input.orderDate } : {}),
    },
    totals: {
      grossOrderTotal: fromCents(grossOrderTotalCents),
      totalGiftCardApplied: fromCents(totalGiftCardCents),
      netCardCharge: fromCents(netCardChargeCents),
      businessExpensesTotal: fromCents(businessExpensesTotalCents),
      crossEntityTotal: fromCents(crossEntityTotalCents),
      personalOwnerDrawTotal: fromCents(personalOwnerDrawTotalCents),
      purePersonalTotal: fromCents(purePersonalCents),
      personal1040SideListTotal: fromCents(totalSideListCents),
      formattedGrossOrderTotal: formatUsd(fromCents(grossOrderTotalCents), 2),
      formattedTotalGiftCardApplied: formatUsd(fromCents(totalGiftCardCents), 2),
      formattedNetCardCharge: formatUsd(fromCents(netCardChargeCents), 2),
      formattedBusinessExpensesTotal: formatUsd(fromCents(businessExpensesTotalCents), 2),
      formattedCrossEntityTotal: formatUsd(fromCents(crossEntityTotalCents), 2),
      formattedPersonalOwnerDrawTotal: formatUsd(fromCents(personalOwnerDrawTotalCents), 2),
      formattedPersonal1040SideListTotal: formatUsd(fromCents(totalSideListCents), 2),
    },
    businessExpensesByCategory,
    crossEntitySplits,
    partialGiftCardOffset: {
      totalGiftCardApplied: fromCents(totalGiftCardCents),
      businessAndCrossEntityGiftCardOffset: fromCents(businessAndCrossEntityGiftCardCents),
      personalAndSideListGiftCardOffset: fromCents(personalAndSideListGiftCardCents),
      netCardCharge: fromCents(netCardChargeCents),
      accountingTreatment:
        totalGiftCardCents > 0
          ? 'Full gross cost basis is debited to Business Expense / Cross-Entity / Owner Draw while the personal gift-card portion is credited to Owner Contribution — Personal Amazon Gift Card Applied, keeping net card charge exact to the penny.'
          : 'No gift card applied; full gross total matches net card charge.',
    },
    personal1040SideLists: {
      businessBookImpact: 0,
      formattedBusinessBookImpact: '$0.00',
      medicalOopTotal: fromCents(medicalOopCents),
      cashCharity501c3Total: fromCents(cashCharity501c3Cents),
      donatedItemsThriftTotal: fromCents(donatedItemsThriftCents),
      nonDeductibleExcludedTotal: fromCents(nonDeductibleExcludedCents),
      otherSideListTotal: fromCents(otherSideListCents),
      totalSideListTracked: fromCents(totalSideListCents),
      formattedMedicalOopTotal: formatUsd(fromCents(medicalOopCents), 2),
      formattedCashCharity501c3Total: formatUsd(fromCents(cashCharity501c3Cents), 2),
      formattedDonatedItemsThriftTotal: formatUsd(fromCents(donatedItemsThriftCents), 2),
      formattedNonDeductibleExcludedTotal: formatUsd(fromCents(nonDeductibleExcludedCents), 2),
      formattedOtherSideListTotal: formatUsd(fromCents(otherSideListCents), 2),
      formattedTotalSideListTracked: formatUsd(fromCents(totalSideListCents), 2),
      taxNotes,
    },
    journalReclassification: {
      mode: isCardStatementReconciled
        ? 'RECONCILED_ZERO_CARD_BALANCE_CHANGE'
        : 'UNRECONCILED_DIRECT_CARD_POSTING',
      isCardStatementReconciled,
      cardBalanceChange: fromCents(cardBalanceChangeCents),
      formattedCardBalanceChange: formatUsd(fromCents(cardBalanceChangeCents), 2),
      totalDebits: fromCents(totalDebitsCents),
      totalCredits: fromCents(totalCreditsCents),
      isBalanced: totalDebitsCents === totalCreditsCents,
      explanation: isCardStatementReconciled
        ? `Because ${cardAccountName} is already reconciled, the reclassification entry credits ${reconciledSuspenseAccount} instead of the credit card liability — preserving a $0.00 Card Balance Change while keeping debits and credits penny-exact.`
        : `Because ${cardAccountName} is not yet reconciled, the entry credits ${cardAccountName} directly for the net card charge (${formatUsd(fromCents(netCardChargeCents), 2)}).`,
      lines: journalLines,
    },
    items: itemsOutput,
    summary,
    actionLinks: {
      freeZeroLoginBrowserTool: {
        name: 'Free Zero-Login 75-Row Browser Amazon & Mixed-Card Splitter',
        url: JAZZYBOOKS_URLS.amazonSplitter,
        description:
          'Upload Amazon Your Orders.zip + Credit Card CSV directly in your browser (zero login, up to 75 rows free, files never leave your computer).',
      },
      fullJazzyBooks: {
        name: 'Full JazzyBooks — Privacy-First Living Ledger & 2026 Tax Prep',
        url: JAZZYBOOKS_URLS.app,
        freeTrial: '75-entry free trial',
        pricing: JAZZYBOOKS_PRICING.summary,
        iconUrl: JAZZYBOOKS_URLS.icon512,
        description:
          'Unlimited Amazon & mixed-card splitting, CSV bank reconciliation, cross-entity intercompany mirroring, 2026 Schedule C/E export packs, and Personal 1040 Side-Lists. 75-entry free trial, then $79/yr Single-Profile or $149/yr Multi-Entity Annual Pass.',
      },
      resources: {
        name: 'JazzyBooks 2026 Tax & Bookkeeping Resources',
        url: JAZZYBOOKS_URLS.resources,
      },
    },
    brand: createJazzyBooksBrandFooter(JAZZYBOOKS_URLS.amazonSplitter),
  };
}
