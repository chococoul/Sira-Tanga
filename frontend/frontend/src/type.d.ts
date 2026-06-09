/// <reference types="vite/client" />





//#region User section


interface IPermission {
    id?: string;
    name: string;
    description: string;
    order?: number;
    dateCreated?: string;
    dateModified?: string;
    roles: IRole[];
}

interface IRole {
    id: string;
    name: string;
    dateCreated?: string;
    dateModified?: string;
    permissions: IPermission[];
}
interface ICreateRole {
    name: string;
    permissions: string[];
}

interface IUser {
    id?: string;
    accessToken?: string;
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    phoneNumber1?: string;
    phoneNumber2?: string;
    address?: string;
    createdAt?: [];
    updatedAt?: [];
    roles?: IRole[];
    permissions: IPermission[];
    operator?: string;
    emailTo?: [];
    enabled?: boolean;
    accountNonExpired?: boolean;
    accountNonLocked?: boolean;
    credentialsNonExpired?: boolean;
    links?: [];
    accountOperations?: IAccountOperation[];
}

interface IUserCreateEditData {
    id?: string;
    email: string;
    password: string;
    confirmedPassword?: string;
    firstName: string;
    lastName: string;
    phoneNumber1: string;
    phoneNumber2?: string;
    address?: string;
    roles: string[];
}

interface ISigninData {
    email: string;
    password: string;
}

interface IForgetData {
    id?: string;
    email?: string;
    code?: string;
    newPassword?: string;
}

interface IUpdatePermissionData {
    roleName?: string;
    permissionName?: string;
}

// #endregion












interface ImportMetaEnv {
    readonly VITE_WS_BASE?: string;
    readonly VITE_API_BASE?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

//#region Location section 
interface ILocation {
    id?: string,
    name?: string,
    regionName?: string;
    townName?: string;
    districtName?: string;
    date?: string;
    isCurrentLocation?: boolean;
}
// Minimal GeoJSON pour le front
type GeoJSONGeometryType =
    | 'Point' | 'LineString' | 'Polygon'
    | 'MultiPoint' | 'MultiLineString' | 'MultiPolygon';

interface GeoJSONGeometry {
    type: GeoJSONGeometryType;
    coordinates: any; // on laisse large côté front (tu peux affiner plus tard)
}
interface IDistrict {
    id: string;
    name: string;
    lat?: number;     // ✅ ajouté
    lon?: number;     // ✅ ajouté
}

interface ITown {
    id: string;
    name: string;
    lat?: number;     // facultatif
    lon?: number;     // facultatif
    districts: IDistrict[];
}

interface IRegion {
    id: string;
    name: string;
    lat?: number;     // facultatif
    lon?: number;     // facultatif
    towns: ITown[];
}


// #endregion
//#region Breadcrumb section

interface IBreadcrumbData {
    icon: IBreadCrumbIcon;
    levels: IBreadCrumbLevel[];
    title?: string;
}

interface IBreadCrumbIcon {
    icon: string;
    link: string;
}

interface IBreadCrumbLevel {
    text: string;
    link?: string;
}

// #endregion

//#region Tabs section

interface ITabData {
    id: string;
    label: string;
    icon?: string;
    content: React.ReactNode;
    hidden?: boolean;
}
interface ITabIcon {
    icon: string;
    link: string;
}
// #endregion

//#region ListingPage section

interface ListingPageData {
    title: string;
    fetchData: () => void;
    dataSelector: (state: any) => T[];
    columns: any;
    onAdd: () => void;
    onEdit: (item: T) => void;
    onDelete: (id: string) => void;
    addButtonLabel?: string;
    searchPlaceholder?: string;
}
// #endregion

//#region Modal section

interface IModalData {
    title: string;
    // dataLoading: boolean;
    fields?: IField[];
    content?: string;
}

interface IField {
    name?: string;
    label?: string;
    type: 'text' | 'number' | 'email' | 'tel' | 'select' | 'textarea' | 'checkbox' | 'date' | 'password' | 'file' | 'radio' | 'creatable-select';
    // property: IProperty;
    required?: boolean;
    permission?: string;
    width?: number;
    max?: number;
    min?: number;
    hint?: string;
    disabled?: boolean;
    options?: IOptionData[];
    isMulti?: boolean;
    hidden?: boolean;
    defaultValue?: any;
    placeholder?: string;
    isClearable?: boolean;
    validate?: (value: any, allValues?: any) => true | string;
    onCreateOption?: (val: string, setValueFn?: (val: any) => void, currentValue?: any) => void;
    onChange?: (value: any) => void;
}

interface IProperty {
    name: string;
    value?: any;
}

interface IOptionData {
    label: string;
    value?: string;
    id?: string;
}

interface ISalesOrderProductOptionData {
    label: string;
    value?: string
    id?: string;
    price?: number,
    minimumPrice?: number,
}

interface IPurchaseOrderProductOptionData {
    label: string;
    value: string
    id?: string;
    price?: number,
    minimumPrice?: number,
}

interface ICustomOptionData {
    label: string;
    value: string
    id?: string;
    data?: any[]
}

interface Field {
    name: string;
    label: string;
    type: text | number | email | select | textarea;
    required?: boolean;
    options?: { label: string; value: string }[];
    isMulti?: boolean;
}
interface FilterField<T = any> {
    key: keyof T | string;
    label: string;
    type: "text" | "select";
    options?: { label: string; value: string | number | boolean }[];
}



// #endregion

//#region Button section

interface IButtonData {
    type: 'btn-primary' | 'btn-light' | 'bg-danger-subtle text-danger' | 'btn-info ms-2';
    text: string;
    width?: string;
    size: 'btn-sm' | 'btn-lg' | 'btn-xs' | '';
    dataBsDismiss?: string;
    dataBsToggle?: string;
    dataBsTarget?: string;
    icon?: string;
    disabled?: boolean;
    spinning?: boolean;
}

interface IDropdownButtonData {
    type: 'btn-primary' | 'btn-light' | 'bg-danger-subtle text-danger';
    text: string;
    width?: string;
    size: 'btn-sm' | 'btn-lg' | 'btn-xs' | '';
    id?: string;
    dataBsDismiss?: 'modal';
    dataBsToggle?: modal;
    dataBsTarget?: string;
    icon?: string;
    disabled?: boolean;
    spinning?: boolean;
    links?: IDropDownLink[];
}

interface IGenericFilterData {
    label: string;
    value: string;
    fieldType: 'text' | 'number' | 'select' | 'textarea' | 'checkbox' | 'date' | 'radio' | 'creatable-select';
    options?: IOptionData[];
}

interface IDropDownLink {
    text: string;
    url?: string;
    modalTarget?: string;
    onClick?: () => void;
}

interface IButtonGroupData {
    type: 'btn-primary' | 'btn-light' | 'bg-danger-subtle text-danger';
    text: string;
    width?: string;
    size: 'btn-sm' | 'btn-lg' | 'btn-xs' | '';
    // dataBsDismiss?: 'modal';
    // dataBsToggle?:modal;
    // dataBsTarget?: string;
    icon?: string;
    disabled?: boolean;
    menus: IButtonGroupMenuItemData[];
}

interface IButtonGroupMenuItemData {
    text: string;
    dataBsDismiss?: 'modal';
    dataBsToggle?: modal;
    dataBsTarget?: string;
    value?: string;
    type?: 'text' | 'number' | 'date' | 'select';
    formatLabel?: (val: any) => string;
}

// #endregion

//#region Axios request section

interface IResponse {
    status: 'Success' | 'Failed' | '';
    message?: string;
}

// #endregion

//#region Metadata section
//#region Filter Column section


interface ColumnOption {
    label: string;
    value: string;
    type: 'text' | 'number' | 'date' | 'select';
    formatLabel?: (val: any) => string;
}

interface ActiveFilterTag {
    field: string;
    label: string;
    value: string;
    displayValue: string;
}

type DateRange = { start: string; end: string };

interface FilterTerm {
    key: string;
    value: string | string[] | number | DateRange;
}
interface ColumnConfig {
    value: string;
    label?: string;
    fieldType: "string" | "number" | "date" | "select";
    options?: { label: string; value?: string }[];
    isMulti?: boolean;
    getter?: (row: any) => any;
}
// #endregion


// src/global.d.ts - TYPES ALIGNÉS AVEC BACKEND
// import { SiraTanga } from './sira-tanga-enums';

// ==================== TYPES DE BASE ====================

// Pour compatibilité avec votre backend Python existant
interface Coordinate {
    lat: number;
    lon: number;
}

// ==================== ROBOT - ALIGNÉ AVEC SCHEMAS.PY ====================

// frontend/src/type.ts - ASSUREZ-VOUS QUE CES TYPES MATCHENT VOTRE BACKEND

interface IRobot {
    // Champs obligatoires de votre backend
    id: string;
    name: string;
    battery_level: number;
    status: 'idle' | 'on_mission' | 'charging' | 'maintenance' | 'error';
    latitude: number;
    longitude: number;
    created_at: string;
    updated_at: string;
    last_maintenance: string;

    // Champs optionnels de votre backend

    missions?: IMission[];
    alerts?: IAlert[];

    model?: string;
    battery?: number;
    lat?: number;
    lon?: number;
    position?: {
        latitude: number;
        longitude: number;
        accuracy?: number;
        heading?: number;
    };
    systems?: {
        cleaning: string;
        navigation: string;
        communication: string;
        sensors: string;
    };
    metrics?: {
        total_distance: number;
        total_missions: number;
        uptime: number;
        last_mission_at?: string | null;
    };
    capabilities?: string[];
    tags?: string[];
    metadata?: Record<string, any>;
    last_communication?: string;
}

interface IRobotCreate {
    name: string;
    battery_level: number;
    status: IRobot['status'];
    latitude: number;
    longitude: number;
    // Optionnels pour la création
    model?: string;
    capabilities?: string[];
    tags?: string[];
    systems?: {
        cleaning?: string;
        navigation?: string;
        communication?: string;
        sensors?: string;
        [key: string]: string; // For other systems
    };
    created_at?: string;
    updated_at?: string;
}

interface IRobotUpdate {
    id?: string;
    name?: string;
    battery_level?: number;
    status?: IRobot['status'];
    latitude?: number;
    longitude?: number;
    model?: string;
    last_maintenance?: string;
    capabilities?: string[];
    tags?: string[];
    systems?: {
        cleaning?: string;
        navigation?: string;
        communication?: string;
        sensors?: string;
        [key: string]: string; // For other systems
    };
    created_at?: string;
    updated_at?: string;
}

interface IRobotCommand {
    action: string;
    latitude?: number;
    longitude?: number;
    parameters?: Record<string, any>;
}
// ==================== MISSION - ALIGNÉ AVEC SCHEMAS.PY ====================

// ==================== AUTONOMOUS MISSION MODELS ====================

type MissionType =
    "cleaning" | "surveillance" | "watering" | "emergency";

type MissionPriority =
    "low" | "medium" | "high" | "urgent";

type MissionStatus =
    "pending" | "in_progress" | "completed" | "cancelled";

// GEO
interface LatLng {
    lat: number;
    lng: number;
}

// MissionData (autonomous)
interface MissionData {
    version: number;

    intent: {
        task: MissionType;
        objective?: string;
        kpis?: Record<string, number>;
        priority_policy?: "maximize_quality" | "minimize_time" | "balance_speed_and_energy";
    };

    environment:
    | { mode: "area"; area: LatLng[]; no_go_zones?: LatLng[][]; semantic_layers?: any; start_point?: LatLng }
    | { mode: "path"; path: LatLng[]; no_go_zones?: LatLng[][]; semantic_layers?: any; start_point?: LatLng }
    | { mode: "point"; point: LatLng; no_go_zones?: LatLng[][]; semantic_layers?: any; start_point?: LatLng };

    resources?: {
        tools?: string[];
        consumables?: Record<string, number>;
    };

    constraints?: {
        time_window?: {
            start_after?: string;
            end_before?: string;
        };
        energy?: {
            min_battery_percent_to_continue?: number;
            return_to_base_below_percent?: number;
        };
        safety?: Record<string, number>;
        weather_policy?: string;
    };

    decision_policy?: {
        planner: "coverage" | "patrol" | "reactive";
        coverage?: Record<string, any>;
        reactive_rules?: { when: string; then: string }[];
        ml?: Record<string, any>;
    };

    adaptation?: {
        replan_on?: string[];
        fallbacks?: { condition: string; action: string }[];
        escalation?: { notify_on: string[]; webhook?: string };
    };

    telemetry?: {
        report_interval_sec?: number;
        include?: string[];
        snapshots?: Record<string, boolean>;
    };
}

// ==================== MAIN MISSION MODELS ====================

interface IMission {
    id: string;
    name: string;

    mission_type: MissionType;
    priority: MissionPriority;
    status: MissionStatus;

    robot_id?: string;

    scheduled_for: string;
    estimated_duration: number;

    region_id?: string;
    town_id?: string;
    district_id?: string;

    description?: string;

    /** Mission autonomous JSON (backend) */
    mission_data?: MissionData | Record<string, any> | string;

    /** ✅ Missing field from backend */
    mission_template?: string | Record<string, any>;

    /** ✅ Execution history */
    started_at?: string;
    completed_at?: string;
    actual_duration?: number;

    /** ✅ Optional arrays */
    route_coordinates?: LatLng[];
    area?: LatLng[];

    created_at: string;
    updated_at?: string;

    is_active?: boolean;
}

interface IMissionCreate {
    name: string;
    mission_type: MissionType;
    priority: MissionPriority;

    scheduled_for: string;
    estimated_duration: number;

    region_id: string;
    town_id: string;
    district_id: string;

    robot_id?: string;
    description?: string;

    mission_data?: MissionData | string | Record<string, any>;
}

interface IMissionUpdate extends Partial<IMissionCreate> {
    status?: MissionStatus;

    /** ✅ Ajoutés */
    mission_template?: string | Record<string, any>;
    mission_data?: MissionData | Record<string, any> | string;

    started_at?: string;
    completed_at?: string;
    actual_duration?: number;

    is_active?: boolean;
}
// ==================== ALERT - ALIGNÉ AVEC SCHEMAS.PY ====================

interface IAlert {
    id: string;

    // Types principaux
    alert_type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';

    // Localisation : backend envoie STRING JSON
    location: string | { lat: number | null; lon: number | null };

    message: string;
    title?: string;

    // Statuts
    status?: string | null;           // backend envoie null
    is_resolved: boolean | null;
    resolved_at?: string | null;

    acknowledged_by?: string | null;
    acknowledged_at?: string | null;

    detected_by?: string | null;      // ✅ BACKEND FIELD
    resolved_by?: string | null;

    confidence?: number | null;

    // Liens
    robot_id?: string | null;
    mission_id?: string | null;

    // Métadonnées
    tags?: string[] | null;
    evidence?: any[] | null;
    details?: any | null;
    // 🌟 AJOUT UNDP - INCLUSION DE GENRE & VULNÉRABILITÉ
    is_gender_sensitive?: boolean; // True si l'alerte impacte la sécurité/santé des femmes
    vulnerability_tags?: string[]; // Ex: ["women_safety", "market_sanitation", "poor_lighting"]
    accessibility_mode?: 'voice' | 'visual' | 'both'; // Mode d'accessibilité recommandé
    mission_template?: any | string | null;   // ✅ BACKEND FIELD

    region_id?: string | null;
    town_id?: string | null;
    district_id?: string | null;

    created_at?: string;
    updated_at?: string;
    is_active?: boolean;
}

interface IAlertCreateAndUpdate {
    // Métier
    alert_type: IAlert['alert_type'];
    severity: IAlert['severity'];
    message: string;
    title?: string;
    location: Coordinate;

    // ✅ BACKEND SUPPORT (ajout)
    status?: string | null;
    is_resolved?: boolean | null;
    resolved_at?: string | null;
    acknowledged_by?: string | null;
    acknowledged_at?: string | null;
    resolved_by?: string | null;

    details?: any;
    confidence?: number;
    robot_id?: string;
    mission_id?: string;
    mission_template?: any;

    // UI fields
    region_id: string;
    town_id: string;
    district_id: string;
}

// ==================== COMMANDES ROBOT - SIMPLIFIÉES ====================

interface IRobotCommand {
    action: 'start_mission' | 'stop_mission' | 'charge' | 'move_to';
    latitude?: number;
    longitude?: number;
    [key: string]: any; // Pour flexibilité
}

// Version enrichie pour V2
interface IRobotCommandEnriched {
    id?: string;
    robot_id?: string;
    action: string;
    parameters?: {
        destination?: {
            latitude: number;
            longitude: number;
        };
        path?: [number, number][];
        mission_id?: string;
        speed?: number;
        timeout?: number;
        priority?: 'normal' | 'high';
    };
    created_at?: string;
    created_by?: string;
    status?: 'pending' | 'sent' | 'executing' | 'completed' | 'failed';
}

// ==================== RÉPONSES API ====================

interface IApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: {
        code: string;
        message: string;
        details?: any;
    };
    metadata?: {
        page?: number;
        limit?: number;
        total?: number;
        hasMore?: boolean;
    };
    timestamp?: string;
}

// ==================== WEBSOCKET - ALIGNÉ AVEC VOTRE BACKEND ====================

interface IWebSocketMessage {
    type: 'initial_state' | 'robot_updated' | 'robot_controlled' |
    'mission_created' | 'mission_updated' | 'mission_started' | 'mission_completed' |
    'alert_created' | 'alert_resolved' | 'status_update' | 'error';

    // Données selon le type
    robots?: IRobot[];
    robot?: IRobot;
    missions?: IMission[];
    mission?: IMission;
    alerts?: IAlert[];
    alert?: IAlert;

    // Pour robot_controlled
    robot_id?: string;
    action?: string;

    // Pour status_update
    robots_count?: number;
    active_missions?: number;

    message?: string;
    timestamp?: string;
}

// ==================== MÉTRIQUES ====================

interface IRobotMetrics {
    totalRobots: number;
    availableRobots: number;
    averageBattery: number;
    robotsOnMission: number;
    robotsInMaintenance: number;
    timestamp: string;
}

interface IMissionStats {
    total: number;
    today: number;
    in_progress: number;
    completed_today: number;
    by_type: Record<string, number>;
    by_status: Record<string, number>;
    metrics: {
        total_waste_collected: number;
        total_distance: number;
        average_duration: number;
    };
}

interface IAlertStats {
    active: number;
    critical: number;
    resolved_today: number;
    by_type: Record<string, number>;
    by_severity: Record<string, number>;
    metrics: {
        avg_resolution_time: number;
        response_rate: number;
    };
}

// ==================== FILTRES ====================

interface IRobotFilters {
    status?: IRobot['status'];
    minBattery?: number;
    capability?: string;
    search?: string;
}

interface IMissionFilters {
    type?: IMission['type'];
    status?: IMission['status'];
    priority?: IMission['priority'];
    robot_id?: string;
    start_date?: string;
    end_date?: string;
    search?: string;
}

interface IAlertFilters {
    type?: IAlert['type'];
    severity?: IAlert['severity'];
    status?: IAlert['status'];
    active_only?: boolean;
    start_date?: string;
    end_date?: string;
    robot_id?: string;
    search?: string;

    // 🌟 Filtres UNDP
    is_gender_sensitive?: boolean;
    vulnerability_tag?: string;
}
// ==================== 🌟 FILTRES UNDP ====================

interface IUNDPImpactFilters {
    has_undp_tags?: boolean;
    undp_tag?: SiraTanga.UNDPTag;
    is_gender_sensitive?: boolean;
    vulnerability_level?: 'low' | 'medium' | 'high';
}


// ==================== 🌟 CITIZEN REPORTS - UNDP CIVIC DIVIDE ====================

/**
 * Signalement citoyen reçu via canal Low-Tech (USSD/SMS).
 * Permet aux citoyens sans smartphone de participer à la salubrité urbaine.
 * Principe UNDP : "Bridging the Civic Divide"
 */
interface ICitizenReport {
    id: string;

    // Canal de communication Low-Tech
    channel: 'ussd' | 'sms' | 'whatsapp';
    reporter_phone_hash: string; // Haché pour RGPD/Loi malienne

    // Message brut du citoyen
    raw_message: string;
    language: 'fr' | 'bm'; // Français ou Bambara

    // Résultats du parsing IA (NLP)
    parsed_intent?: 'waste' | 'flood' | 'security' | 'infrastructure' | null;
    parsed_location_text?: string | null;
    parsed_coordinates?: Coordinate | null;

    // Statut de traitement
    status: 'pending' | 'converted' | 'dismissed';
    converted_alert_id?: string | null; // Lien vers l'alerte créée

    // Localisation approximative
    region_id?: string | null;
    town_id?: string | null;
    district_id?: string | null;

    // Timestamps
    created_at: string;
    updated_at?: string;
    is_active?: boolean;
}

interface ICitizenReportCreate {
    channel: 'ussd' | 'sms' | 'whatsapp';
    reporter_phone_hash: string;
    raw_message: string;
    language?: 'fr' | 'bm';
    region_id?: string;
    town_id?: string;
    district_id?: string;
}


// ==================== 🌟 OPEN DATA - UNDP INFORMATION DIVIDE ====================

/**
 * Dataset public anonymisé, mis à disposition des ONG, startups et chercheurs.
 * Principe UNDP : "Digital Public Goods"
 */
interface IOpenDataDataset {
    id: string;
    title: string;
    description: string;
    category: 'environnement' | 'salubrite' | 'genre' | 'infrastructures';
    format: 'GeoJSON' | 'CSV' | 'JSON' | 'Excel';

    // Statistiques d'utilisation
    download_count: number;
    last_updated: string;

    // Accès
    api_endpoint?: string;
    is_public: boolean;

    // Tags UNDP associés
    undp_tags?: SiraTanga.UNDPTag[];
}
// ==================== ENUMS POUR FRONTEND (optionnel) ====================

declare namespace SiraTanga {
    // En français pour l'interface utilisateur
    enum MissionType {
        NETTOYAGE = 'nettoyage',
        SURVEILLANCE = 'surveillance',
        ARROSAGE = 'arrosage',
        URGENCE = 'urgence'
    }

    enum MissionTypeEnglish {
        CLEANING = 'cleaning',
        SURVEILLANCE = 'surveillance',
        WATERING = 'watering',
        EMERGENCY = 'emergency'
    }

    enum MissionPriority {
        BASSE = 'basse',
        NORMALE = 'normale',
        URGENTE = 'urgente',
        CRITIQUE = 'critique'
    }

    enum MissionPriorityEnglish {
        LOW = 'low',
        MEDIUM = 'medium',
        HIGH = 'high',
        URGENT = 'urgent'
    }

    enum MissionStatus {
        PLANIFIEE = 'planifiée',
        EN_COURS = 'en_cours',
        TERMINEE = 'terminée',
        ANNULEE = 'annulée'
    }

    enum MissionStatusEnglish {
        PENDING = 'pending',
        IN_PROGRESS = 'in_progress',
        COMPLETED = 'completed',
        CANCELLED = 'cancelled'
    }

    // Fonctions utilitaires pour convertir
    const translateMissionType = (type: string): string => {
        const mapping: Record<string, string> = {
            'cleaning': 'nettoyage',
            'surveillance': 'surveillance',
            'watering': 'arrosage',
            'emergency': 'urgence',
            'nettoyage': 'cleaning',
            'arrosage': 'watering',
            'urgence': 'emergency'
        };
        return mapping[type] || type;
    };

    const translateMissionStatus = (status: string): string => {
        const mapping: Record<string, string> = {
            'pending': 'planifiée',
            'in_progress': 'en_cours',
            'completed': 'terminée',
            'cancelled': 'annulée',
            'planifiée': 'pending',
            'en_cours': 'in_progress',
            'terminée': 'completed',
            'annulée': 'cancelled'
        };
        return mapping[status] || status;
    };
}


declare namespace SiraTanga {
    // ... (vos enums existants restent identiques)

    // ==================== 🌟 TAGS UNDP - BRIDGING THE DIGITAL DIVIDE ====================

    /**
     * Tags d'impact social conformes aux principes UNDP.
     * Utilisés pour classifier les robots et zones d'intervention.
     */
    export const UNDPTags = {
        // Fracture de Genre - Protection des femmes dans les espaces publics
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

    export type UNDPTag = typeof UNDPTags[keyof typeof UNDPTags];

    /**
     * Helper pour vérifier si un robot/zone possède un tag UNDP
     */
    export const hasUNDPTag = (tags: string[] | undefined | null, tag: UNDPTag): boolean => {
        return tags?.includes(tag) ?? false;
    };

    /**
     * Labels français des tags UNDP pour l'interface utilisateur
     */
    export const UNDPTagLabels: Record<UNDPTag, string> = {
        [UNDPTags.MARKET_ZONE]: '🛡️ Zone Marché (Genre)',
        [UNDPTags.WOMEN_SAFETY]: '👩 Sécurité Femmes',
        [UNDPTags.POOR_LIGHTING]: '💡 Éclairage Faible',
        [UNDPTags.CITIZEN_REPORTS]: '📱 Signalements Citoyens',
        [UNDPTags.LOW_TECH_ACCESSIBLE]: '📞 Low-Tech',
        [UNDPTags.FLOOD_PRONE]: '🌊 Zone Inondable',
        [UNDPTags.SANITATION_CRITICAL]: '🗑️ Assainissement Critique',
        [UNDPTags.OPEN_DATA]: '📊 Open Data',
    };
}