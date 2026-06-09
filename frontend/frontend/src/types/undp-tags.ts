// frontend/src/undp-tags.ts
// ============================================================
// 🌟 UNDP BRIDGING THE DIGITAL DIVIDE - CONSTANTES & HELPERS
// ============================================================
// Ce fichier contient les constantes et utilitaires pour l'impact social
// conformes aux principes UNDP (Standard #2).

/**
 * Constantes des tags UNDP pour l'impact social.
 * Utilisées pour classifier les robots et zones d'intervention.
 */
export const UNDP_TAGS = {
    // Fracture de Genre - Protection des femmes
    MARKET_ZONE: 'market_zone',           // Zone de marché (vendeuses majoritairement femmes)
    WOMEN_SAFETY: 'women_safety',         // Zone à risque pour la sécurité des femmes
    POOR_LIGHTING: 'poor_lighting',       // Zone mal éclairée

    // Fracture Civique - Inclusion des citoyens sans smartphone
    CITIZEN_REPORTS: 'citizen_reports',   // Robot traitant les signalements SMS/USSD
    LOW_TECH_ACCESSIBLE: 'low_tech',      // Accessible via technologies basiques

    // Fracture Environnementale - Zones vulnérables
    FLOOD_PRONE: 'flood_prone',           // Zone à risque d'inondation
    SANITATION_CRITICAL: 'sanitation_critical', // Zone critique en assainissement

    // Fracture de l'Information - Open Data
    OPEN_DATA: 'open_data',               // Collecte de données publiques pour ONG/startups
} as const;

/**
 * Type TypeScript pour les tags UNDP (type-safe)
 */
export type UNDPTag = typeof UNDP_TAGS[keyof typeof UNDP_TAGS];

/**
 * Helper pour vérifier si un robot/zone possède un tag UNDP
 * 
 * @example
 * if (hasUNDPTag(robot.tags, UNDP_TAGS.MARKET_ZONE)) {
 *     // Afficher le badge "Genre"
 * }
 */
export const hasUNDPTag = (
    tags: string[] | undefined | null,
    tag: UNDPTag
): boolean => {
    return tags?.includes(tag) ?? false;
};

/**
 * Labels français des tags UNDP pour l'interface utilisateur
 */
export const UNDP_TAG_LABELS: Record<UNDPTag, string> = {
    [UNDP_TAGS.MARKET_ZONE]: '🛡️ Zone Marché (Genre)',
    [UNDP_TAGS.WOMEN_SAFETY]: '👩 Sécurité Femmes',
    [UNDP_TAGS.POOR_LIGHTING]: '💡 Éclairage Faible',
    [UNDP_TAGS.CITIZEN_REPORTS]: '📱 Signalements Citoyens',
    [UNDP_TAGS.LOW_TECH_ACCESSIBLE]: '📞 Low-Tech',
    [UNDP_TAGS.FLOOD_PRONE]: '🌊 Zone Inondable',
    [UNDP_TAGS.SANITATION_CRITICAL]: '🗑️ Assainissement Critique',
    [UNDP_TAGS.OPEN_DATA]: '📊 Open Data',
};

/**
 * Descriptions détaillées pour l'aide contextuelle
 */
export const UNDP_TAG_DESCRIPTIONS: Record<UNDPTag, string> = {
    [UNDP_TAGS.MARKET_ZONE]: 'Zone de marché où les femmes vendeuses sont majoritaires. Le robot assure la sécurité et la salubrité.',
    [UNDP_TAGS.WOMEN_SAFETY]: 'Zone identifiée comme sensible pour la sécurité des femmes (rues mal éclairées, etc.).',
    [UNDP_TAGS.POOR_LIGHTING]: 'Zone avec un éclairage public insuffisant, nécessitant une surveillance accrue.',
    [UNDP_TAGS.CITIZEN_REPORTS]: 'Robot prioritairement affecté au traitement des signalements citoyens (SMS/USSD).',
    [UNDP_TAGS.LOW_TECH_ACCESSIBLE]: 'Zone où la technologie basique (SMS, USSD) est le principal moyen de communication.',
    [UNDP_TAGS.FLOOD_PRONE]: 'Zone à risque d\'inondation saisonnière, prioritaire pendant la saison des pluies.',
    [UNDP_TAGS.SANITATION_CRITICAL]: 'Zone critique en assainissement, nécessitant des interventions fréquentes.',
    [UNDP_TAGS.OPEN_DATA]: 'Zone où les données collectées sont publiées en open data pour les ONG et chercheurs.',
};