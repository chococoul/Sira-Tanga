// src/utils/translations.ts
/**
 * Fonctions utilitaires pour gérer la traduction entre backend (anglais) et frontend (français)
 */

import { IRobot } from "../type";

// Mapping des types de mission
export const missionTypeMapping = {
    // Backend → Frontend
    'cleaning': 'nettoyage',
    'surveillance': 'surveillance',
    'watering': 'arrosage',
    'emergency': 'urgence',
    // Frontend → Backend
    'nettoyage': 'cleaning',
    'arrosage': 'watering',
    'urgence': 'emergency'
} as const;

// Mapping des priorités
export const missionPriorityMapping = {
    'low': 'basse',
    'medium': 'normale',
    'high': 'urgente',
    'urgent': 'critique',
    'basse': 'low',
    'normale': 'medium',
    'urgente': 'high',
    'critique': 'urgent'
} as const;

// Mapping des statuts
export const missionStatusMapping = {
    'pending': 'planifiée',
    'in_progress': 'en_cours',
    'completed': 'terminée',
    'cancelled': 'annulée',
    'planifiée': 'pending',
    'en_cours': 'in_progress',
    'terminée': 'completed',
    'annulée': 'cancelled'
} as const;

// Mapping des alertes
export const alertTypeMapping = {
    'flood': 'inondation',
    'waste': 'dechets',
    'security': 'securite',
    'infrastructure': 'infrastructure',
    'inondation': 'flood',
    'dechets': 'waste',
    'securite': 'security'
} as const;

/**
 * Convertit une mission du format backend (anglais) au format frontend (français)
 */
export const translateMissionToFrontend = (mission: any): any => {
    if (!mission) return mission;

    return {
        ...mission,
        type: missionTypeMapping[mission.type as keyof typeof missionTypeMapping] || mission.type,
        priority: missionPriorityMapping[mission.priority as keyof typeof missionPriorityMapping] || mission.priority,
        status: missionStatusMapping[mission.status as keyof typeof missionStatusMapping] || mission.status,
    };
};

/**
 * Convertit une mission du format frontend (français) au format backend (anglais)
 */
export const translateMissionToBackend = (mission: any): any => {
    if (!mission) return mission;

    return {
        ...mission,
        type: missionTypeMapping[mission.type as keyof typeof missionTypeMapping] || mission.type,
        priority: missionPriorityMapping[mission.priority as keyof typeof missionPriorityMapping] || mission.priority,
        status: missionStatusMapping[mission.status as keyof typeof missionStatusMapping] || mission.status,
    };
};

/**
 * Normalise un robot pour le frontend (ajoute les champs enrichis si manquants)
 */
export const normalizeRobotForFrontend = (robot: any): IRobot => {
    if (!robot) return robot;

    const normalized: IRobot = {
        id: robot.id,
        name: robot.name,
        battery_level: robot.battery_level,
        status: robot.status,
        latitude: robot.latitude || robot.position?.latitude || robot.lat || 12.65,
        longitude: robot.longitude || robot.position?.longitude || robot.lon || -8.0,
        created_at: robot.created_at,
        last_maintenance: robot.last_maintenance || robot.created_at,
        updated_at: robot.updated_at || robot.modifiedDate || robot.created_at,
    };

    // Ajouter les champs enrichis
    if (robot.model || robot.position || robot.systems || robot.capabilities) {
        normalized.model = robot.model || 'Sira-Tanga V1';
        normalized.battery = robot.battery || robot.battery_level;
        normalized.lat = robot.lat || robot.latitude || robot.position?.latitude;
        normalized.lon = robot.lon || robot.longitude || robot.position?.longitude;
        normalized.position = robot.position || {
            latitude: normalized.latitude,
            longitude: normalized.longitude,
            accuracy: 5.0,
            heading: 0.0
        };
        normalized.systems = robot.systems || {
            cleaning: 'operational',
            navigation: 'operational',
            communication: 'operational',
            sensors: 'operational'
        };
        normalized.metrics = robot.metrics || {
            total_distance: 0,
            total_missions: 0,
            uptime: 0
        };
        normalized.capabilities = robot.capabilities || ['cleaning', 'surveillance'];
        normalized.last_communication = robot.last_communication || robot.created_at;
    }

    return normalized;
};