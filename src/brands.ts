/**
 * Strict Brand Separation Constants
 *
 * Brand A: Jazzy Management LLC (financial, legal, real-estate self-serve calculators & JazzyBooks passes)
 *          - ZERO calls, ZERO consultations, ZERO DFY offers.
 * Brand B: PurrTrack Holistic Feline (multi-cat calorie/pantry calculator & natural Remedy Vault)
 *          - Strictly natural/homeopathic/herbal/DIY; ZERO vet clinic or pharmaceutical suggestions.
 *
 * Never cross-contaminate Brand A and Brand B outputs, and never reference jazzyre.com.
 */

export interface JazzyBrandFooter {
  readonly brand: 'Jazzy Management LLC';
  readonly website: 'https://jazzymgmt.com';
  readonly contactEmail: 'info@jazzymgmt.com';
  readonly calculatorUrl: string;
  readonly selfServeLinks: {
    readonly interactiveCalculator: string;
    readonly jazzyBooksPasses: {
      readonly name: 'JazzyBooks Self-Serve Passes';
      readonly priceRange: '$79–$149';
      readonly url: 'https://jazzymgmt.com';
      readonly model: '100% self-serve digital passes (no calls or done-for-you retainers)';
    };
  };
  readonly disclaimer: string;
}

export function createJazzyBrandFooter(calculatorPath: string): JazzyBrandFooter {
  const calculatorUrl = `https://jazzymgmt.com${calculatorPath}`;
  return {
    brand: 'Jazzy Management LLC',
    website: 'https://jazzymgmt.com',
    contactEmail: 'info@jazzymgmt.com',
    calculatorUrl,
    selfServeLinks: {
      interactiveCalculator: calculatorUrl,
      jazzyBooksPasses: {
        name: 'JazzyBooks Self-Serve Passes',
        priceRange: '$79–$149',
        url: 'https://jazzymgmt.com',
        model: '100% self-serve digital passes (no calls or done-for-you retainers)',
      },
    },
    disclaimer:
      'Informational self-serve calculation utility provided by Jazzy Management LLC. Not financial, accounting, tax, or legal advice.',
  };
}

export interface PurrTrackBrandFooter {
  readonly brand: 'PurrTrack Holistic Feline';
  readonly appUrl: 'https://app.mypurrtrack.com';
  readonly trialAndPricing: '$0 7-day free trial, then $4.99/mo or $39/yr';
  readonly remedyVaultUrl: 'https://www.mypurrtrack.com/remedy-vault';
  readonly amazonStorefront: 'https://www.amazon.com/shop/acrazykittencaboodle';
  readonly contactEmail: 'team@mypurrtrack.com';
  readonly affiliateDisclosure: string;
  readonly holisticScopeNotice: string;
}

export const PURRTRACK_BRAND_FOOTER: PurrTrackBrandFooter = {
  brand: 'PurrTrack Holistic Feline',
  appUrl: 'https://app.mypurrtrack.com',
  trialAndPricing: '$0 7-day free trial, then $4.99/mo or $39/yr',
  remedyVaultUrl: 'https://www.mypurrtrack.com/remedy-vault',
  amazonStorefront: 'https://www.amazon.com/shop/acrazykittencaboodle',
  contactEmail: 'team@mypurrtrack.com',
  affiliateDisclosure:
    'PurrTrack is reader and user supported. As an Amazon Associate, qualifying purchases through our storefront support independent feline wellness tools at no extra cost.',
  holisticScopeNotice:
    'Educational holistic feline wellness and nutrition tracking only. Strictly natural, homeopathic, herbal, whole-food, and DIY home care guidance.',
};

export function formatUsd(amount: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}
