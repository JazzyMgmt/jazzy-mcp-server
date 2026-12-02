import { createJazzyBrandFooter, formatUsd, roundTo, type JazzyBrandFooter } from '../brands.js';

/**
 * Exact live formula from https://jazzymgmt.com/max-allowable-offer-calculator:
 *   mao = (arv * (investorRulePercent / 100)) - estimatedRepairCosts
 *   Default investorRulePercent = 70
 */
export interface MaxAllowableOfferInput {
  arv: number;
  estimatedRepairCosts: number;
  investorRulePercent?: number;
}

export interface MaxAllowableOfferResult {
  inputs: {
    arv: number;
    estimatedRepairCosts: number;
    investorRulePercent: number;
  };
  metrics: {
    maxAllowableOffer: number;
    arvRuleCeiling: number;
    projectedMarginAndHoldingBuffer: number;
    isNegativeOffer: boolean;
    warning: string | null;
    formattedMaxAllowableOffer: string;
  };
  formula: string;
  brand: JazzyBrandFooter;
}

export function calculateMaxAllowableOffer(
  input: MaxAllowableOfferInput,
): MaxAllowableOfferResult {
  const investorRulePercent = input.investorRulePercent ?? 70;
  const arvRuleCeiling = input.arv * (investorRulePercent / 100);
  const maxAllowableOffer = arvRuleCeiling - input.estimatedRepairCosts;
  const projectedMarginAndHoldingBuffer = input.arv - arvRuleCeiling;
  const isNegativeOffer = maxAllowableOffer < 0;

  return {
    inputs: {
      arv: input.arv,
      estimatedRepairCosts: input.estimatedRepairCosts,
      investorRulePercent,
    },
    metrics: {
      maxAllowableOffer: roundTo(maxAllowableOffer, 2),
      arvRuleCeiling: roundTo(arvRuleCeiling, 2),
      projectedMarginAndHoldingBuffer: roundTo(projectedMarginAndHoldingBuffer, 2),
      isNegativeOffer,
      warning: isNegativeOffer
        ? 'Max Allowable Offer is negative: estimated repair costs exceed the ARV rule threshold.'
        : null,
      formattedMaxAllowableOffer: formatUsd(maxAllowableOffer, 0),
    },
    formula: 'maxAllowableOffer = (arv * (investorRulePercent / 100)) - estimatedRepairCosts',
    brand: createJazzyBrandFooter('/max-allowable-offer-calculator'),
  };
}
