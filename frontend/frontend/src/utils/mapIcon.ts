// src/utils/mapIcons.ts
import maplibregl from "maplibre-gl";

/**
 * Charge une image PNG/SVG distante et retourne un objet HTMLImageElement/ImageBitmap.
 */

export function loadImage(
    map: maplibregl.Map,
    url: string
): Promise<HTMLImageElement | ImageBitmap> {

    return new Promise((resolve, reject) => {
        // Cast nécessaire car la d.ts de MapLibre réclame 1 argument,
        // mais l'implémentation runtime accepte (url, callback).
        (map.loadImage as any)(url, (err: any, img: any) => {
            if (err || !img) {
                reject(err || new Error(`loadImage failed for ${url}`));
            } else {
                resolve(img);
            }
        });
    });
}


/**
 * Ajoute une icône au style MapLibre.
 * pixelRatio > 1 si tes images sont en @2x (ex. 128px) mais doivent s'afficher à 64px.
 */
export async function addIcon(
    map: maplibregl.Map,
    name: string,
    url: string,
    pixelRatio = 1
) {
    try {
        const img = await loadImage(map, url);
        if (!map.hasImage(name)) {
            map.addImage(name, img, { pixelRatio });
        }
    } catch (err) {
        console.error(`[addIcon] Failed to load ${name} from ${url}`, err);
    }
}

/**
 * Enregistre toutes les icônes utilisées dans l'application.
 */
export async function registerAllIcons(map: maplibregl.Map) {
    const jobs: Promise<any>[] = [];

    // Robots
    jobs.push(addIcon(map, "robot_idle", "/icons/robots/robot_idle.png"));
    jobs.push(addIcon(map, "robot_mission", "/icons/robots/robot_mission.png"));
    jobs.push(addIcon(map, "robot_error", "/icons/robots/robot_error.png"));
    jobs.push(addIcon(map, "robot_battery_low", "/icons/robots/robot_battery_low.png"));

    // Missions
    jobs.push(addIcon(map, "mission_pending", "/icons/missions/mission_pending.png"));
    jobs.push(addIcon(map, "mission_running", "/icons/missions/mission_running.png"));
    jobs.push(addIcon(map, "mission_done", "/icons/missions/mission_done.png"));
    jobs.push(addIcon(map, "mission_cancelled", "/icons/missions/mission_cancelled.png"));

    // Alerts
    jobs.push(addIcon(map, "alert_waste", "/icons/alerts/alert_waste.png"));
    jobs.push(addIcon(map, "alert_security", "/icons/alerts/alert_security.png"));
    jobs.push(addIcon(map, "alert_flood", "/icons/alerts/alert_flood.png"));
    jobs.push(addIcon(map, "alert_robot", "/icons/alerts/alert_robot.png"));
    jobs.push(addIcon(map, "alert_system", "/icons/alerts/alert_system.png"));
    jobs.push(addIcon(map, "alert_critical", "/icons/alerts/alert_critical.png"));

    await Promise.all(jobs);
}