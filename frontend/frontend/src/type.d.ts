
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
    type: 'text' | 'number' | 'tel' | 'select' | 'textarea' | 'checkbox' | 'date' | 'password' | 'file' | 'radio' | 'creatable-select';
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
import { SiraTanga } from './sira-tanga-enums';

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

interface IMission {
    // Champs existants
    id: string;
    name: string;
    type: 'cleaning' | 'surveillance' | 'watering' | 'emergency'; // Anglais pour backend
    priority: 'low' | 'medium' | 'high' | 'urgent'; // Anglais pour backend
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled'; // Anglais pour backend
    robot_id?: string;
    scheduled_for: string; // ISO string
    estimated_duration: number; // minutes
    route_coordinates?: Coordinate[];
    created_at: string;
    started_at?: string;
    completed_at?: string;

    // Champs enrichis (optionnels)
    description?: string;
    robot_name?: string;

    route?: {
        type: 'FeatureCollection';
        features: Array<{
            type: 'Feature';
            geometry: {
                type: 'LineString';
                coordinates: [number, number][];
            };
            properties: {
                optimized: boolean;
                distance: number;
                waypoints: number;
            };
        }>;
    };

    area?: {
        type: 'polygon' | 'line' | 'point';
        coordinates: [number, number][] | [number, number][][];
        radius?: number;
    };

    mission_data?: {
        cleaning_intensity?: 'light' | 'medium' | 'heavy';
        waste_collected?: number;
        surveillance_mode?: 'continuous' | 'patrol' | 'fixed';
        water_quantity?: number;
        watering_duration?: number;
    };

    updated_at?: string;
    created_by?: string;
    notes?: string;
}

interface IMissionCreate {
    name: string;
    type: IMission['type'];
    priority: IMission['priority'];
    scheduled_for: string;
    estimated_duration: number;
    robot_id?: string;
    route_coordinates?: Coordinate[];
    description?: string;
    area?: IMission['area'];
    mission_data?: IMission['mission_data'];
}

// ==================== ALERT - ALIGNÉ AVEC SCHEMAS.PY ====================

interface IAlert {
    // Champs existants
    id: string;
    type: 'flood' | 'waste' | 'security' | 'infrastructure'; // Anglais pour backend
    severity: 'low' | 'medium' | 'high' | 'critical'; // Anglais pour backend
    location: Coordinate;
    message: string;
    detected_at: string;
    is_resolved: boolean;
    resolved_at?: string;

    // Champs enrichis (optionnels)
    title?: string;

    location_structured?: {
        latitude: number;
        longitude: number;
        address?: string;
        zone?: string;
    };

    details?: any;
    status?: 'active' | 'acknowledged' | 'resolved' | 'false_positive';
    acknowledged_by?: string;
    acknowledged_at?: string;
    resolved_by?: string;
    source?: 'robot' | 'camera' | 'sensor' | 'manual' | 'system';
    confidence?: number;
    robot_id?: string;
    mission_id?: string;
    related_alerts?: string[];
    evidence?: Array<{
        type: 'image' | 'video' | 'sensor_data';
        url?: string;
        data?: any;
    }>;
    updated_at?: string;
}

interface IAlertCreate {
    type: IAlert['type'];
    severity: IAlert['severity'];
    location: Coordinate;
    message: string;
    title?: string;
    location_structured?: IAlert['location_structured'];
    details?: any;
    robot_id?: string;
    mission_id?: string;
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
}

// ==================== ENUMS POUR FRONTEND (optionnel) ====================

declare namespace SiraTanga {
    // En français pour l'interface utilisateur
    export enum MissionType {
        NETTOYAGE = 'nettoyage',
        SURVEILLANCE = 'surveillance',
        ARROSAGE = 'arrosage',
        URGENCE = 'urgence'
    }

    export enum MissionTypeEnglish {
        CLEANING = 'cleaning',
        SURVEILLANCE = 'surveillance',
        WATERING = 'watering',
        EMERGENCY = 'emergency'
    }

    export enum MissionPriority {
        BASSE = 'basse',
        NORMALE = 'normale',
        URGENTE = 'urgente',
        CRITIQUE = 'critique'
    }

    export enum MissionPriorityEnglish {
        LOW = 'low',
        MEDIUM = 'medium',
        HIGH = 'high',
        URGENT = 'urgent'
    }

    export enum MissionStatus {
        PLANIFIEE = 'planifiée',
        EN_COURS = 'en_cours',
        TERMINEE = 'terminée',
        ANNULEE = 'annulée'
    }

    export enum MissionStatusEnglish {
        PENDING = 'pending',
        IN_PROGRESS = 'in_progress',
        COMPLETED = 'completed',
        CANCELLED = 'cancelled'
    }

    // Fonctions utilitaires pour convertir
    export const translateMissionType = (type: string): string => {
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

    export const translateMissionStatus = (status: string): string => {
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