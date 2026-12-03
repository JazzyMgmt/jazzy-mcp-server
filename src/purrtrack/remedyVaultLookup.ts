import { PURRTRACK_BRAND_FOOTER, type PurrTrackBrandFooter } from '../brands.js';
import {
  GLOBAL_FELINE_SAFETY_WARNINGS,
  RENAL_ONLY_BAKING_SODA_SLUG,
  SYMPTOM_BLUEPRINTS,
  isConstipationWithoutUrinary,
  isRenalContext,
  matchesSymptomKeyword,
  type SymptomBlueprint,
} from './remedyBlueprints.js';
import {
  defaultRemedyVaultClient,
  type RemedyVaultClient,
  type RemedyVaultItem,
} from './remedyVaultClient.js';

export interface RemedyVaultLookupInput {
  symptomQuery: string;
  category?: string;
  maxResults?: number;
}

export interface MatchedBlueprintSummary {
  id: string;
  symptomLabel: string;
  matchedKeyword: string;
  naturalCareNotes: readonly string[];
}

export interface RemedyVaultLookupResult {
  query: {
    symptomQuery: string;
    categoryFilter: string | null;
  };
  catalogMetadata: {
    sourceUrl: string;
    totalVaultRemediesIndexed: number;
    availableCategories: string[];
    cachedRead: boolean;
    fetchedAt: string;
  };
  matchedSymptomProfiles: MatchedBlueprintSummary[];
  vaultRemedies: RemedyVaultItem[];
  holisticFallbackIdeas: Array<{
    title: string;
    description: string;
    symptomContext: string;
    amazonStorefrontUrl: string;
  }>;
  felineSafetyAndToxicityWarnings: string[];
  brand: PurrTrackBrandFooter;
}

const STOP_WORDS = new Set([
  'for',
  'and',
  'the',
  'with',
  'cat',
  'cats',
  'feline',
  'mild',
  'moderate',
  'notable',
  'monitor',
  'closely',
  'severity',
  'after',
  'before',
  'today',
  'note',
  'notes',
  'my',
  'has',
  'have',
  'been',
]);

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
}

export async function lookupRemedyVault(
  input: RemedyVaultLookupInput,
  client: RemedyVaultClient = defaultRemedyVaultClient,
): Promise<RemedyVaultLookupResult> {
  const rawQuery = (input.symptomQuery ?? '').trim();
  const normalizedQuery = rawQuery.toLowerCase();
  const categoryFilter = input.category?.trim() || null;
  const maxResults = Math.min(20, Math.max(1, Math.round(input.maxResults ?? 8)));

  const catalog = await client.getCatalog();

  const itemsPool = categoryFilter
    ? catalog.items.filter((item) =>
        item.categories.some((c) => c.toLowerCase() === categoryFilter.toLowerCase()),
      )
    : catalog.items;

  const renalFlag = isRenalContext(normalizedQuery);
  const constipationNotUrinary = isConstipationWithoutUrinary(normalizedQuery);

  // 1. Match PurrTrack symptom blueprints (exact UR() logic)
  const matchedBlueprints: Array<{ blueprint: SymptomBlueprint; matchedKeyword: string }> = [];
  if (normalizedQuery) {
    for (const bp of SYMPTOM_BLUEPRINTS) {
      if (bp.id === 'urinary-uti-bladder' && constipationNotUrinary) {
        continue;
      }
      for (const kw of bp.keywords) {
        if (matchesSymptomKeyword(normalizedQuery, kw.toLowerCase())) {
          matchedBlueprints.push({ blueprint: bp, matchedKeyword: kw });
          break;
        }
      }
    }
  }

  // 2. Map preferred Remedy Vault slugs from matched blueprints
  const bySlug = new Map<string, RemedyVaultItem>();
  for (const item of itemsPool) {
    bySlug.set(normalizeSlug(item.urlId), item);
  }

  const matchedRemedies = new Map<string, RemedyVaultItem>();
  for (const { blueprint } of matchedBlueprints) {
    for (const preferredSlug of blueprint.preferredVaultSlugs) {
      const slug = normalizeSlug(preferredSlug);
      if (slug === RENAL_ONLY_BAKING_SODA_SLUG && !renalFlag) {
        continue;
      }
      const found = bySlug.get(slug);
      if (found && !matchedRemedies.has(found.id)) {
        matchedRemedies.set(found.id, found);
      }
    }
  }

  // 3. Direct tag / category / title keyword matching across live Remedy Vault entries
  const tokens = normalizedQuery
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  if (tokens.length > 0) {
    for (const item of itemsPool) {
      if (normalizeSlug(item.urlId) === RENAL_ONLY_BAKING_SODA_SLUG && !renalFlag) {
        continue;
      }
      if (matchedRemedies.has(item.id)) continue;

      const tagsLower = item.tags.map((t) => t.toLowerCase());
      const catsLower = item.categories.map((c) => c.toLowerCase());
      const haystack = `${item.title} ${item.summary}`.toLowerCase();

      const tagMatch = tagsLower.some(
        (tag) => tag.length >= 3 && matchesSymptomKeyword(normalizedQuery, tag),
      );
      const tokenMatch =
        tokens.length <= 5 &&
        tokens.every(
          (tok) =>
            haystack.includes(tok) ||
            tagsLower.some((t) => t.includes(tok)) ||
            catsLower.some((c) => c.includes(tok)),
        );

      if (tagMatch || tokenMatch) {
        matchedRemedies.set(item.id, item);
      }
    }
  } else if (categoryFilter) {
    // Category-only browse mode
    for (const item of itemsPool) {
      if (normalizeSlug(item.urlId) === RENAL_ONLY_BAKING_SODA_SLUG && !renalFlag) {
        continue;
      }
      matchedRemedies.set(item.id, item);
    }
  }

  const vaultRemedies = Array.from(matchedRemedies.values()).slice(0, maxResults);

  // 4. Build holistic fallback ideas strictly linking to PurrTrack's Amazon storefront
  const holisticFallbackIdeas: RemedyVaultLookupResult['holisticFallbackIdeas'] = [];
  const seenFallback = new Set<string>();
  for (const { blueprint } of matchedBlueprints) {
    for (const idea of blueprint.fallbackIdeas) {
      const key = idea.searchQuery.toLowerCase();
      if (!seenFallback.has(key)) {
        seenFallback.add(key);
        holisticFallbackIdeas.push({
          title: idea.title,
          description: idea.description,
          symptomContext: blueprint.symptomLabel,
          amazonStorefrontUrl: PURRTRACK_BRAND_FOOTER.amazonStorefront,
        });
      }
    }
  }

  // 5. Assemble targeted + global feline safety & toxicity warnings
  const safetySet = new Set<string>();
  for (const { blueprint } of matchedBlueprints) {
    for (const warning of blueprint.safetyWarnings) {
      safetySet.add(warning);
    }
  }
  for (const globalWarning of GLOBAL_FELINE_SAFETY_WARNINGS) {
    safetySet.add(globalWarning);
  }

  return {
    query: {
      symptomQuery: rawQuery,
      categoryFilter,
    },
    catalogMetadata: {
      sourceUrl: catalog.sourceUrl,
      totalVaultRemediesIndexed: catalog.items.length,
      availableCategories: catalog.categories,
      cachedRead: catalog.fromCache,
      fetchedAt: catalog.fetchedAt,
    },
    matchedSymptomProfiles: matchedBlueprints.map(({ blueprint, matchedKeyword }) => ({
      id: blueprint.id,
      symptomLabel: blueprint.symptomLabel,
      matchedKeyword,
      naturalCareNotes: blueprint.naturalCareNotes,
    })),
    vaultRemedies,
    holisticFallbackIdeas,
    felineSafetyAndToxicityWarnings: Array.from(safetySet),
    brand: PURRTRACK_BRAND_FOOTER,
  };
}
