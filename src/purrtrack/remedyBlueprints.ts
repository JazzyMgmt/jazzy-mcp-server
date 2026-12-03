/**
 * PurrTrack Holistic Feline — Symptom Blueprints & Feline Safety/Toxicity Guardrails
 *
 * Mirrors the exact 14 holistic symptom blueprints and disambiguation guardrails
 * used by https://app.mypurrtrack.com against https://www.mypurrtrack.com/remedy-vault.
 *
 * Strictly natural, homeopathic, herbal, whole-food, and DIY home care guidance:
 * ZERO vet clinic referrals and ZERO pharmaceutical suggestions.
 */

export interface SymptomFallbackIdea {
  readonly title: string;
  readonly description: string;
  readonly searchQuery: string;
}

export interface SymptomBlueprint {
  readonly id: string;
  readonly symptomLabel: string;
  readonly keywords: readonly string[];
  readonly preferredVaultSlugs: readonly string[];
  readonly naturalCareNotes: readonly string[];
  readonly safetyWarnings: readonly string[];
  readonly fallbackIdeas: readonly SymptomFallbackIdea[];
}

export const GLOBAL_FELINE_SAFETY_WARNINGS: readonly string[] = [
  'ESSENTIAL OIL TOXICITY: Never apply, diffuse, or feed concentrated essential oils (tea tree, peppermint, eucalyptus, citrus, clove, wintergreen, pine, cinnamon, ylang-ylang) around cats—feline livers lack the glucuronidation enzymes needed to clear phenols and terpenes.',
  'HERBAL TINCTURE ALCOHOL WARNING: Always choose alcohol-free glycerin herbal extracts (glycerites) or pure dried herbal powders—avoid alcohol-based human tinctures.',
  'TOXIC FOODS & ADDITIVES TO EXCLUDE: Strictly avoid garlic, onion, chives, leeks, lilies, grapes, raisins, xylitol, chocolate, caffeine, and synthetic additives when mixing toppers or DIY broths.',
  'GENTLE INTRODUCTION & CYCLING: Introduce one new natural supplement at a time starting with a tiny pinch mixed into moisture-rich wet food. For ongoing mineral or Schuessler cell-salt routines, follow PurrTrack’s "5 days on, 2 days off" cycle.',
];

export const RENAL_ONLY_BAKING_SODA_SLUG = 'baking-soda-nausea-relief-cats';

export const SYMPTOM_BLUEPRINTS: readonly SymptomBlueprint[] = [
  {
    id: 'vomiting-nausea',
    symptomLabel: 'Vomiting / Nausea / Acid Reflux',
    keywords: [
      'vomiting',
      'vomit',
      'threw up',
      'throwing up',
      'regurgitation',
      'regurgitate',
      'nausea',
      'nauseous',
      'acid reflux',
      'reflux',
      'upset stomach',
      'bile',
      'retching',
    ],
    preferredVaultSlugs: [
      'slippery-elm-bark-powder',
      'marshmallow-root-powder',
      'organic-goat-milk-powder-cats',
      'nutritional-yeast-cats-appetite-stimulant',
    ],
    naturalCareNotes: [
      'Mucilage herbs like slippery elm bark or marshmallow root form a gentle protective gel along the stomach lining when mixed with warm water into wet food.',
      'Offer smaller, frequent, warm wet-food meals (or diluted organic goat milk powder) to calm empty-stomach bile reflux.',
    ],
    safetyWarnings: [
      'Give slippery elm bark or marshmallow root at least 1–2 hours apart from other supplements because plant mucilage can slow absorption.',
      'Never use baking soda (sodium bicarbonate) for general tummy upset—reserve micro-doses strictly for renal/uremic acid-balance routines.',
    ],
    fallbackIdeas: [
      {
        title: 'Organic Slippery Elm Bark Powder (Feline Mucilage)',
        description: 'Pure inner-bark herbal powder that naturally coats and soothes irritated stomach linings.',
        searchQuery: 'organic slippery elm bark powder for cats',
      },
      {
        title: 'HomeoPet Feline Digestive Upsets Drops',
        description: 'Gentle homeopathic liquid drops formulated for minor feline stomach upset and regurgitation.',
        searchQuery: 'homeopet feline digestive upsets drops for cats',
      },
    ],
  },
  {
    id: 'hairballs',
    symptomLabel: 'Hairballs / Gagging / Hacking',
    keywords: ['hairball', 'hairballs', 'furball', 'gagging', 'hacking', 'trichobezoar'],
    preferredVaultSlugs: [
      'slippery-elm-bark-powder',
      'marshmallow-root-powder',
      'wild-alaskan-salmon-oil',
      'caru-daily-dish-chicken-broth-cats',
    ],
    naturalCareNotes: [
      'Combine natural lubricating omega-3 oils (wild salmon oil) with gentle soluble fiber (plain pumpkin purée or slippery elm mucilage) and extra broth hydration.',
      'Daily gentle brushing dramatically reduces ingested coat volume.',
    ],
    safetyWarnings: [
      'Avoid petroleum/mineral-oil hairball pastes—stick to whole-food omega oils, mucilage herbs, and plain unsweetened pumpkin (never spiced pumpkin pie filling).',
    ],
    fallbackIdeas: [
      {
        title: 'Organic Plain Pumpkin Powder for Cats',
        description: 'Whole-food soluble fiber to gently move swallowed fur through the digestive tract.',
        searchQuery: 'organic pumpkin powder hairball fiber supplement for cats',
      },
    ],
  },
  {
    id: 'diarrhea-ibd',
    symptomLabel: 'Diarrhea / Soft Stool / IBD',
    keywords: [
      'diarrhea',
      'diarrhea / soft stool',
      'loose stool',
      'soft stool',
      'runny stool',
      'runny poop',
      'mucousy stool',
      'mucus in stool',
      'ibd',
      'colitis',
      'watery stool',
    ],
    preferredVaultSlugs: [
      'bovine-colostrum',
      'slippery-elm-bark-powder',
      'organic-goat-milk-powder-cats',
      'the-ultimate-b12-energy-amp-appetite-booster',
    ],
    naturalCareNotes: [
      'Focus on gut-lining repair with bovine colostrum, soothing slippery elm mucilage, and hydration replenishment via goat milk powder or plain bone broth.',
      'Check wet food labels for gums (carrageenan, guar gum, xanthan gum) and hidden chicken protein if sensitivity flares.',
    ],
    safetyWarnings: [
      'Watch hydration closely during loose stools—offer warm moisture-rich wet food and electrolyte-rich pet-safe broth rather than dry kibble.',
    ],
    fallbackIdeas: [
      {
        title: 'Saccharomyces boulardii Probiotic for Cats',
        description: 'Beneficial yeast probiotic widely used in holistic gut routines to firm loose stools naturally.',
        searchQuery: 'saccharomyces boulardii probiotic for cats',
      },
    ],
  },
  {
    id: 'constipation',
    symptomLabel: 'Constipation / Dry or Hard Stool',
    keywords: [
      'constipation',
      'constipated',
      'dry stool',
      'hard stool',
      'hard poop',
      'pebble stool',
      'straining to poop',
      'stool straining',
      'megacolon',
    ],
    preferredVaultSlugs: [
      'marshmallow-root-powder',
      'slippery-elm-bark-powder',
      'caru-daily-dish-chicken-broth-cats',
      'wild-alaskan-salmon-oil',
    ],
    naturalCareNotes: [
      'Hydration is the #1 natural lever: stir extra warm water or pet-safe chicken broth into every wet meal and pair with mucilage herbs (marshmallow root or slippery elm).',
    ],
    safetyWarnings: [
      'Do not feed dry psyllium or fiber powders without ample added liquid—always pre-hydrate herbal fibers thoroughly in warm water first.',
    ],
    fallbackIdeas: [
      {
        title: 'Organic Marshmallow Root Herbal Powder',
        description: 'Gentle mucilaginous root that softens and lubricates dry stools naturally when hydrated.',
        searchQuery: 'organic marshmallow root powder for cats',
      },
    ],
  },
  {
    id: 'respiratory-uri-cough',
    symptomLabel: 'Sneezing / Cough / URI / Asthma',
    keywords: [
      'sneezing / cough / uri',
      'sneezing',
      'sneeze',
      'upper respiratory',
      'uri',
      'feline herpes',
      'herpes',
      'cough',
      'coughing',
      'deep cough',
      'wheezing',
      'asthma',
      'nasal congestion',
      'runny nose',
      'sniffles',
    ],
    preferredVaultSlugs: [
      'trulysine-the-respiratory-and-immune-shield',
      'wellix-kennel-cough-feline-respiratory-support',
      'homeopet-feline-nose-relief-sneezing-support',
      'pet-wellbeing-respir-gold-feline-asthma',
      'colloidal-silver',
      'fera-pets-10-mushroom-blend-cats-immune-cognitive-support',
    ],
    naturalCareNotes: [
      'Pair pure L-Lysine powder in smelly wet food with homeopathic nose-relief drops and gentle steam sessions (sitting in a steamy bathroom for 10 minutes without essential oils).',
      'Use unscented, dust-free litter and remove scented candles, plug-ins, and aerosol sprays from the home.',
    ],
    safetyWarnings: [
      'NEVER add eucalyptus, menthol, peppermint, or tea tree oils to steam sessions or humidifiers—use plain warm water steam only.',
    ],
    fallbackIdeas: [
      {
        title: 'Pure L-Lysine Powder for Cats',
        description: 'Essential amino acid powder mixed into wet food for natural feline respiratory and immune resilience.',
        searchQuery: 'pure l-lysine powder for cats unflavored',
      },
    ],
  },
  {
    id: 'watery-goopy-eyes',
    symptomLabel: 'Watery / Goopy Eyes / Conjunctivitis',
    keywords: [
      'watery / goopy eyes',
      'watery eyes',
      'watery eye',
      'goopy eyes',
      'goopy eye',
      'squinting',
      'eye discharge',
      'conjunctivitis',
      'pink eye',
      'crusty eyes',
      'weeping eye',
    ],
    preferredVaultSlugs: [
      'trulysine-the-respiratory-and-immune-shield',
      'colloidal-silver',
      'homeopet-feline-nose-relief-sneezing-support',
    ],
    naturalCareNotes: [
      'Gently wipe discharge outward from the inner corner with a clean cotton pad dampened with lukewarm filtered water or weak cooled organic chamomile tea.',
      'Support underlying immune resilience internally with daily L-Lysine powder.',
    ],
    safetyWarnings: [
      'Never use essential oils, alcohol, hydrogen peroxide, or unsterile homemade mixtures near feline eyes.',
    ],
    fallbackIdeas: [
      {
        title: 'HomeoPet Feline Nose & Eye Immune Support',
        description: 'Gentle homeopathic drops for watery eyes and sniffles in multi-cat households.',
        searchQuery: 'homeopet feline nose relief drops',
      },
    ],
  },
  {
    id: 'urinary-uti-bladder',
    symptomLabel: 'Urinary Straining / UTI / Bladder Support',
    keywords: [
      'urinary straining / uti',
      'urinary straining',
      'urinary',
      'uti',
      'cystitis',
      'fic',
      'bladder',
      'crystals',
      'blood in urine',
      'frequent urination',
      'straining to pee',
      'peeing outside',
      'stress spraying',
    ],
    preferredVaultSlugs: [
      'prana-pets-urinary-tract',
      'homeopet-feline-uti-plus-drops',
      'fera-pets-bladder-support-cats',
      'organic-d-mannose-cranberry-powder-cats',
      'marshmallow-root-powder',
      'caru-daily-dish-chicken-broth-cats',
      'wireless-motion-sensor-water-fountain-cats',
    ],
    naturalCareNotes: [
      'Flood hydration immediately: switch to moisture-rich wet food diluted with warm pet-safe broth and provide a fresh stainless-steel motion-sensor water fountain.',
      'D-Mannose, marshmallow root, and homeopathic UTI+ drops soothe bladder lining discomfort naturally; pair with calming support if stress-triggered.',
    ],
    safetyWarnings: [
      'URGENT SAFETY NOTICE: Complete inability to pass urine (repeated fruitless straining with a hard/painful abdomen, especially in male cats) is a life-threatening physical blockage that cannot wait on slow herbal routines.',
      'Avoid acidic Vitamin C (ascorbic acid) in urinary-sensitive cats as it can alter urine pH; keep water intake high.',
    ],
    fallbackIdeas: [
      {
        title: 'Pure D-Mannose Powder for Feline Bladder Comfort',
        description: 'Natural simple sugar that supports urinary tract flushing without disrupting gut flora.',
        searchQuery: 'pure d-mannose powder for cats urinary support',
      },
    ],
  },
  {
    id: 'kidney-excess-thirst',
    symptomLabel: 'Kidney / Renal / Excess Thirst Support',
    keywords: [
      'kidney / excess thirst',
      'kidney',
      'ckd',
      'renal',
      'excess thirst',
      'excessive thirst',
      'increased thirst',
      'increased urination',
      'polydipsia',
      'creatinine',
      'bun',
      'uremic',
      'metabolic acidosis',
      'diabetes',
      'blood sugar',
    ],
    preferredVaultSlugs: [
      'holistic-kidney-support-that-actually-works',
      'fera-pets-kidney-support-cats',
      'cordyceps-mushroom-ckd-cats',
      'the-ultimate-b12-energy-amp-appetite-booster',
      'eggshell-powder-calcium-cats',
      'pet-wellbeing-blood-sugar-gold-cats',
      'caru-daily-dish-chicken-broth-cats',
      'baking-soda-nausea-relief-cats',
    ],
    naturalCareNotes: [
      'Support renal longevity with low-phosphorus moisture-rich meals, pure finely ground eggshell powder (phosphorus-free calcium carbonate), Cordyceps mushroom extract, and liquid Methylcobalamin B12.',
      'Track daily kcal and weekly weight closely in PurrTrack to catch early appetite dips.',
    ],
    safetyWarnings: [
      'Keep phosphorus intake controlled—avoid bone meal (high phosphorus) in favor of pure eggshell powder when balancing homemade meals.',
      'Use only micro-pinch sodium bicarbonate routines specifically tailored for renal nausea/acid balance—never large doses.',
    ],
    fallbackIdeas: [
      {
        title: 'Organic Cordyceps Mushroom Extract for Feline Renal Vitality',
        description: 'Hot-water-extracted fruiting body mushroom powder for senior kidney and energy support.',
        searchQuery: 'organic cordyceps mushroom extract powder for cats',
      },
    ],
  },
  {
    id: 'appetite-energy-lethargy',
    symptomLabel: 'Low Appetite / Weight Loss / Lethargy',
    keywords: [
      'low appetite / weight loss',
      'lethargy / hiding',
      'low appetite',
      'loss of appetite',
      'not eating',
      'picky eater',
      'weight loss',
      'lethargy',
      'lethargic',
      'low energy',
      'weakness',
    ],
    preferredVaultSlugs: [
      'the-ultimate-b12-energy-amp-appetite-booster',
      'nutritional-yeast-cats-appetite-stimulant',
      'desiccated-beef-liver-cats',
      'organic-goat-milk-powder-cats',
      'caru-daily-dish-chicken-broth-cats',
      'pet-scale',
    ],
    naturalCareNotes: [
      'Warm smelly wet pâté gently (body temperature) and dust with 1/8–1/4 tsp pure unfortified nutritional yeast or pulverized desiccated beef liver topper.',
      'Liquid Methylcobalamin B12 drops and nutrient-dense organic goat milk powder help gently restore energy and caloric intake.',
    ],
    safetyWarnings: [
      'FELINE FASTING DANGER: Cats should never go 24–48+ hours without calories due to risk of hepatic lipidosis (fatty liver). Prioritize immediate palatable wet-food/broth/goat-milk intake and log daily kcal.',
      'Confirm nutritional yeast is pure and unfortified with zero added onion or garlic powder.',
    ],
    fallbackIdeas: [
      {
        title: 'Pure Unfortified Nutritional Yeast Flakes',
        description: 'Savory B-vitamin umami topper that entices picky or low-appetite cats without glycemic spikes.',
        searchQuery: 'pure unfortified nutritional yeast flakes no additives',
      },
    ],
  },
  {
    id: 'dental-red-gums',
    symptomLabel: 'Red Gums / Mouth Pain / Dental Care',
    keywords: [
      'red gums / mouth pain',
      'red gums',
      'gingivitis',
      'stomatitis',
      'mouth pain',
      'bad breath',
      'drooling',
      'tooth',
      'teeth',
      'plaque',
      'tartar',
      'resorptive',
    ],
    preferredVaultSlugs: [
      '1-tdc-gum-health-and-joint-supplement',
      'hylands-cell-salt-12-silicea',
      'hylands-1-cell-salt-calc-fluor',
      'hylands-cell-salt-2-calc-phos',
      'organic-rosehip-powder-cats',
      'siddha-remedies-oral-care',
      'colloidal-silver',
      'bovine-colostrum',
    ],
    naturalCareNotes: [
      'Combine 1-TDC fatty acid complex, bovine colostrum, and the homeopathic dental cell-salt trio (Calc Fluor, Calc Phos, Silicea crushed coarsely and mixed into soft pâté).',
      'Use organic rosehip powder or buffered sodium ascorbate (gentle, non-acidic Vitamin C) to support gum tissue collagen.',
    ],
    safetyWarnings: [
      'NEVER use human toothpaste (contains fluoride and often xylitol, which are toxic to cats) or clove/peppermint essential oils on sore gums.',
      'Cycle Schuessler cell salts 5 days on, 2 days off for long-term maintenance.',
    ],
    fallbackIdeas: [
      {
        title: '1-TDC Dual Action Periodontal & Joint Complex',
        description: 'Natural esterified fatty-acid complex squeezed over wet food for deep gum soothing.',
        searchQuery: '1-tdc periodontal supplement for cats',
      },
    ],
  },
  {
    id: 'itching-skin-fleas',
    symptomLabel: 'Itching / Skin / Fleas / Allergies',
    keywords: [
      'itching / skin / fleas',
      'itching',
      'itchy',
      'scratching',
      'skin',
      'fleas',
      'flea',
      'scabs',
      'hot spot',
      'hot spots',
      'dandruff',
      'chin acne',
      'overgrooming',
      'hair loss',
    ],
    preferredVaultSlugs: [
      'colloidal-silver',
      'wild-alaskan-salmon-oil',
      'bovine-colostrum',
      'charlie-buddy-hemp-oil-cats',
      'wroswt-304-stainless-steel-cat-bowls',
    ],
    naturalCareNotes: [
      'Swap plastic bowls for 304-grade stainless steel or ceramic washed daily to eliminate feline chin acne bacteria.',
      'Support skin barrier internally with wild Alaskan salmon oil and bovine colostrum; mist minor irritated spots gently with pure colloidal silver or cooled organic chamomile tea.',
    ],
    safetyWarnings: [
      'NEVER use permethrin, essential-oil flea sprays (tea tree, pennyroyal, cedar, citrus, peppermint), or dog-labeled spot-on products on cats—they are severely toxic to felines.',
      'If using food-grade diatomaceous earth in the home environment, keep dust completely away from feline airways and eyes.',
    ],
    fallbackIdeas: [
      {
        title: 'Wild Alaskan Salmon Oil (Omega-3 Coat Support)',
        description: 'Pure cold-pressed omega-3 fatty acids to calm itchy, flaky skin naturally.',
        searchQuery: 'wild alaskan salmon oil for cats',
      },
    ],
  },
  {
    id: 'ear-scratching-wax',
    symptomLabel: 'Ear Scratching / Head Shaking / Ear Wax',
    keywords: [
      'ear scratching / wax',
      'ear scratching',
      'ear wax',
      'dirty ears',
      'ear mites',
      'head shaking',
      'shaking head',
      'itchy ears',
      'ear infection',
      'otitis',
    ],
    preferredVaultSlugs: ['colloidal-silver', 'bovine-colostrum'],
    naturalCareNotes: [
      'Gently wipe only the visible outer ear folds using a soft cotton round lightly moistened with colloidal silver or warm organic calendula/chamomile infusion.',
      'Support internal immune balance with bovine colostrum and check food ingredients for inflammatory protein triggers.',
    ],
    safetyWarnings: [
      'NEVER insert cotton swabs (Q-tips) deep into the ear canal, and never apply hydrogen peroxide, vinegar, rubbing alcohol, or essential oils inside feline ears.',
    ],
    fallbackIdeas: [
      {
        title: 'Organic Calendula Herbal Ear Wipe Infusion',
        description: 'Gentle herbal botanical soak for wiping visible outer feline ear folds naturally.',
        searchQuery: 'alcohol free calendula herbal drops for cats',
      },
    ],
  },
  {
    id: 'limping-stiff-joints',
    symptomLabel: 'Limping / Stiff Joints / Arthritis Mobility',
    keywords: [
      'limping / stiff joints',
      'limping',
      'limp',
      'stiff joints',
      'stiffness',
      'arthritis',
      'joint pain',
      'hesitating to jump',
      'mobility',
      'hip',
    ],
    preferredVaultSlugs: [
      'charlie-buddy-hemp-oil-cats',
      '1-tdc-gum-health-and-joint-supplement',
      'hyaluronic-acid-powder',
      'pcr-hemp-oil-extract-cats',
      'wild-alaskan-salmon-oil',
    ],
    naturalCareNotes: [
      'Layer natural joint lubricants (1-TDC fatty acids, hyaluronic acid powder, wild salmon oil) with third-party-tested THC-free organic PCR hemp extract.',
      'Add low-entry litter boxes, pet stairs, and warm orthopedic bedding to reduce daily jumping impact.',
    ],
    safetyWarnings: [
      'NEVER give cats human OTC pain relievers (acetaminophen, ibuprofen, naproxen, aspirin) or white willow bark (salicylates)—felines cannot safely metabolize them.',
      'Verify hemp extracts are third-party lab tested, organic, and free of THC and added essential oils.',
    ],
    fallbackIdeas: [
      {
        title: 'Pure Hyaluronic Acid & Green-Lipped Mussel Powder',
        description: 'Whole-food joint lubrication and mobility comfort for senior or stiff cats.',
        searchQuery: 'green lipped mussel powder for cats joints',
      },
    ],
  },
  {
    id: 'stress-anxiety-calming',
    symptomLabel: 'Stress / Anxiety / Hiding / Vocalizing',
    keywords: [
      'stress / anxiety',
      'stress',
      'stressed',
      'anxiety',
      'anxious',
      'hiding',
      'vocalizing',
      'yowling',
      'pacing',
      'aggression',
      'nervous',
      'hyperesthesia',
    ],
    preferredVaultSlugs: [
      'charlie-buddy-hemp-oil-cats',
      'animal-essentials-tranquil-blend-cats',
      'homeopet-anxiety-relief-cats',
      'stress-relief-bach-rescue-remedy',
      'on-the-go-anxiety-relief-calming-chews-for-cats',
      'herbal-nervous-system-support',
      'animal-essentials-longevity-reishi-cats',
    ],
    naturalCareNotes: [
      'Use alcohol-free herbal calming blends (valerian, skullcap, passionflower), flower essences (Rescue Remedy Pet), organic Reishi mushroom, or homeopathic calming drops added to a shared water fountain.',
      'Provide elevated vertical perches, quiet hideouts, and predictable meal routines in multi-cat homes.',
    ],
    safetyWarnings: [
      'Always use the pet-specific alcohol-free version of flower essences and herbal tinctures (e.g., glycerin-based Rescue Remedy Pet, not brandy-preserved human drops).',
      'Avoid lavender or calming essential oil diffusers in enclosed rooms with cats.',
    ],
    fallbackIdeas: [
      {
        title: 'Alcohol-Free Valerian & Skullcap Calming Glycerite',
        description: 'Gentle herbal nervous-system drops formulated specifically for feline stress and vocalizing.',
        searchQuery: 'alcohol free herbal calming drops for cats valerian skullcap',
      },
    ],
  },
];

export function matchesSymptomKeyword(normalizedQuery: string, keyword: string): boolean {
  if (keyword === 'constipat') {
    return /\bconstipat\w*/i.test(normalizedQuery);
  }
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(normalizedQuery);
}

export function isRenalContext(normalizedQuery: string): boolean {
  return /\b(kidney|ckd|renal|excess\s+thirst|excessive\s+thirst|increased\s+thirst|polydipsia|creatinine|bun|uremic|acidosis|baking\s+soda|sodium\s+bicarbonate)\b/i.test(
    normalizedQuery,
  );
}

export function isConstipationWithoutUrinary(normalizedQuery: string): boolean {
  return (
    /\b(constipat\w*|dry\s+stool|hard\s+stool|hard\s+poop|pebble\w*|straining\s+to\s+poop)\b/i.test(
      normalizedQuery,
    ) && !/\b(urinary|uti|cystitis|bladder|urine|peeing|spraying)\b/i.test(normalizedQuery)
  );
}
