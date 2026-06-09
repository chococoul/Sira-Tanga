// src/hooks/useMapIcons.ts
import { useEffect } from "react";
import maplibregl from "maplibre-gl";

/**
 * Charge une image via MapLibre (avec cast car loadImage typings bug).
 */
function loadImage(map: maplibregl.Map, url: string): Promise<HTMLImageElement | ImageBitmap> {
    return new Promise((resolve, reject) => {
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
 * Ajoute une icône à MapLibre (évite les doublons si déjà chargée).
 */
async function addIcon(
    map: maplibregl.Map,
    name: string,
    url: string,
    pixelRatio = 1
) {
    try {
        if (!map.hasImage(name)) {
            const img = await loadImage(map, url);
            map.addImage(name, img, { pixelRatio });
        }
    } catch (err) {
        console.error(`[addIcon] Failed to load icon '${name}' from ${url}`, err);
    }
}

/**
 * Registre global des icônes utilisées.
 * Ajoute ici des nouvelles icônes facilement.
 */
async function registerIcons(map: maplibregl.Map) {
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

/**
 * HOOK : charge automatiquement les icônes MapLibre
 */
export function useMapIcons(map: maplibregl.Map | null) {
    useEffect(() => {
        if (!map) return;

        let cancelled = false;

        (async () => {
            try {
                await registerIcons(map);
                if (!cancelled) console.log("[useMapIcons] Icons loaded.");
            } catch (err) {
                console.error("[useMapIcons] Error:", err);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [map]);
}

// export function addRobotIcons(map: maplibregl.Map) {
//     async function register(name: string, svg: string) {
//         if (map.hasImage(name)) return;

//         const url = "data:image/svg+xml;base64," + btoa(svg);

//         // MapLibre v3 returns { data, width, height }
//         const res = await map.loadImage(url);

//         // 👇 Correct fix: pass ONLY the raw image, NOT the wrapper
//         map.addImage(name, res.data);
//     }

//     register("robot_idle", `
//         <svg width="32" height="32" viewBox="0 0 24 24" fill="#0d6efd" xmlns="http://www.w3.org/2000/svg">
//           <circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/>
//           <circle cx="12" cy="12" r="6" fill="white"/>
//         </svg>
//     `);

//     register("robot_mission", `
//         <svg width="32" height="32" viewBox="0 0 24 24" fill="#ffc107" xmlns="http://www.w3.org/2000/svg">
//           <circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/>
//           <path d="M6 12h12" stroke="white" stroke-width="2"/>
//         </svg>
//     `);

//     register("robot_battery_low", `
//         <svg width="32" height="32" viewBox="0 0 24 24" fill="#fd7e14" xmlns="http://www.w3.org/2000/svg">
//           <circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/>
//           <path d="M8 12l4 4 4-4" stroke="white" stroke-width="2"/>
//         </svg>
//     `);

//     register("robot_error", `
//         <svg width="32" height="32" viewBox="0 0 24 24" fill="#dc3545" xmlns="http://www.w3.org/2000/svg">
//           <circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/>
//           <path d="M8 8l8 8M16 8l-8 8" stroke="white" stroke-width="2"/>
//         </svg>
//     `);
// }



async function register(map: maplibregl.Map, name: string, svg: string) {
    if (map.hasImage(name)) return;

    // Encode proprement sans caractères illégaux
    const base64 = btoa(unescape(encodeURIComponent(svg)));
    const url = `data:image/svg+xml;base64,${base64}`;

    const res = await map.loadImage(url);
    map.addImage(name, res.data);
}

export async function addRobotIcons(map: maplibregl.Map) {
    if (!map) return;

    await register(map, "robot_idle",
        `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10" fill="#0d6efd"/>
<circle cx="12" cy="12" r="6" fill="white"/>
</svg>`
    );

    await register(map, "robot_mission",
        `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10" fill="#ffc107"/>
<rect x="6" y="11" width="12" height="2" fill="white"/>
</svg>`
    );

    await register(map, "robot_battery_low",
        `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10" fill="#fd7e14"/>
<path d="M8 12 L12 16 L16 12" stroke="white" stroke-width="2" fill="none"/>
</svg>`
    );

    await register(map, "robot_error",
        `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
<circle cx="12" cy="12" r="10" fill="#dc3545"/>
<line x1="8" y1="8" x2="16" y2="16" stroke="white" stroke-width="2"/>
<line x1="16" y1="8" x2="8" y2="16" stroke="white" stroke-width="2"/>
</svg>`
    );
}