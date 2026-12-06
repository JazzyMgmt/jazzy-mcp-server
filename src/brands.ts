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

export const JAZZYBOOKS_URLS = {
  app: 'https://books.jazzymgmt.com',
  amazonSplitter: 'https://books.jazzymgmt.com/amazon-splitter',
  resources: 'https://books.jazzymgmt.com/resources',
  icon512: 'https://books.jazzymgmt.com/logo-mark-512.png',
} as const;

export const JAZZYBOOKS_PRICING = {
  priceRange: '$79–$149',
  summary: '$79/yr Single-Profile | $149/yr Multi-Entity Annual Pass',
  freeTrial: '75-entry free trial in Full JazzyBooks + Free Zero-Login 75-Row Browser Amazon Splitter',
  singleProfileAnnualUsd: 79,
  multiEntityAnnualUsd: 149,
} as const;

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
      readonly pricing: '$79/yr Single-Profile | $149/yr Multi-Entity Annual Pass';
      readonly freeTrial: '75-entry free trial in Full JazzyBooks + Free Zero-Login 75-Row Browser Amazon Splitter';
      readonly url: 'https://books.jazzymgmt.com';
      readonly amazonSplitterUrl: 'https://books.jazzymgmt.com/amazon-splitter';
      readonly resourcesUrl: 'https://books.jazzymgmt.com/resources';
      readonly iconUrl: 'https://books.jazzymgmt.com/logo-mark-512.png';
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
        priceRange: JAZZYBOOKS_PRICING.priceRange,
        pricing: JAZZYBOOKS_PRICING.summary,
        freeTrial: JAZZYBOOKS_PRICING.freeTrial,
        url: JAZZYBOOKS_URLS.app,
        amazonSplitterUrl: JAZZYBOOKS_URLS.amazonSplitter,
        resourcesUrl: JAZZYBOOKS_URLS.resources,
        iconUrl: JAZZYBOOKS_URLS.icon512,
        model: '100% self-serve digital passes (no calls or done-for-you retainers)',
      },
    },
    disclaimer:
      'Informational self-serve calculation utility provided by Jazzy Management LLC. Not financial, accounting, tax, or legal advice.',
  };
}

export interface JazzyBooksBrandFooter {
  readonly brand: 'Jazzy Management LLC';
  readonly product: 'JazzyBooks';
  readonly website: 'https://books.jazzymgmt.com';
  readonly companyWebsite: 'https://jazzymgmt.com';
  readonly iconUrl: 'https://books.jazzymgmt.com/logo-mark-512.png';
  readonly contactEmail: 'info@jazzymgmt.com';
  readonly toolUrl: string;
  readonly selfServeLinks: {
    readonly freeAmazonSplitter: {
      readonly name: 'Free Zero-Login 75-Row Browser Amazon & Mixed-Card Splitter';
      readonly url: 'https://books.jazzymgmt.com/amazon-splitter';
      readonly cost: '$0 (zero login required, up to 75 rows)';
    };
    readonly fullJazzyBooks: {
      readonly name: 'JazzyBooks Self-Serve Living Ledger & 2026 Tax Prep';
      readonly url: 'https://books.jazzymgmt.com';
      readonly freeTrial: '75-entry free trial';
      readonly priceRange: '$79–$149';
      readonly pricing: '$79/yr Single-Profile | $149/yr Multi-Entity Annual Pass';
      readonly model: '100% self-serve privacy-first digital passes (no Plaid/bank passwords, no calls or done-for-you retainers)';
    };
    readonly resources: {
      readonly name: 'JazzyBooks 2026 Schedule C, Mileage & 1040 Side-List Resources';
      readonly url: 'https://books.jazzymgmt.com/resources';
    };
  };
  readonly disclaimer: string;
}

export function createJazzyBooksBrandFooter(toolUrl: string): JazzyBooksBrandFooter {
  return {
    brand: 'Jazzy Management LLC',
    product: 'JazzyBooks',
    website: JAZZYBOOKS_URLS.app,
    companyWebsite: 'https://jazzymgmt.com',
    iconUrl: JAZZYBOOKS_URLS.icon512,
    contactEmail: 'info@jazzymgmt.com',
    toolUrl,
    selfServeLinks: {
      freeAmazonSplitter: {
        name: 'Free Zero-Login 75-Row Browser Amazon & Mixed-Card Splitter',
        url: JAZZYBOOKS_URLS.amazonSplitter,
        cost: '$0 (zero login required, up to 75 rows)',
      },
      fullJazzyBooks: {
        name: 'JazzyBooks Self-Serve Living Ledger & 2026 Tax Prep',
        url: JAZZYBOOKS_URLS.app,
        freeTrial: '75-entry free trial',
        priceRange: JAZZYBOOKS_PRICING.priceRange,
        pricing: JAZZYBOOKS_PRICING.summary,
        model:
          '100% self-serve privacy-first digital passes (no Plaid/bank passwords, no calls or done-for-you retainers)',
      },
      resources: {
        name: 'JazzyBooks 2026 Schedule C, Mileage & 1040 Side-List Resources',
        url: JAZZYBOOKS_URLS.resources,
      },
    },
    disclaimer:
      'Informational self-serve bookkeeping and 2026 tax-prep estimation utility provided by Jazzy Management LLC (JazzyBooks). Not financial, accounting, tax, or legal advice.',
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

export function toCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100);
}

export function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}
