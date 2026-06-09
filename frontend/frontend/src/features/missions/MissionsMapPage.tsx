

import React, { useCallback, useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { OSM_RASTER_STYLE } from "../../utils/OSM_STYLE";
import api from "../../services/api";


import {
    startMissionAsync,
    completeMissionAsync,
    cancelMissionAsync,
} from "./missionSlice";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { useSelector } from "react-redux";
import { RootState } from "../../app/store";
import { selectAuthUserPermissions } from "../User/userSlice";

type MissionFeature = {
    type: "Feature";
    geometry: { type: "Point"; coordinates: [number, number] };
    properties: {
        id: string; name: string;
        type: string;
        status: string;
        priority: string;
        has_area: boolean;
        has_path: boolean;
        scheduled_for?: string;
        robot_id?: string;
        mission_type?: string;
    };
};
type FeatureCollection = { type: "FeatureCollection"; features: MissionFeature[] };
// Types
type AlertFeature = {
    type: "Feature";
    geometry: { type: "Point"; coordinates: [number, number] };
    properties: {
        id: string; type: string; severity: string; status: string; is_resolved: boolean;
        title: string; message: string; robot_id?: string; mission_id?: string;
        detected_at?: string; updated_at?: string; tags?: string[];
    };
};
type AlertsFC = { type: "FeatureCollection"; features: AlertFeature[] };

// State

const MISSIONS_SOURCE_ID = "missions-page";





const WS_BASE = import.meta.env.VITE_WS_BASE ??
    `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}`;

const MissionsMapPage: React.FC = () => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const dataLoadedRef = useRef(false);
    const alertWSRef = useRef<WebSocket | null>(null);
    const missionWSRef = useRef<WebSocket | null>(null);
    const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const dispatch = useAppDispatch();
    const commandStatus = useSelector((state: RootState) => state.missions.commandStatus);
    const commandError = useSelector((state: RootState) => state.missions.commandError);
    const popupRef = useRef<maplibregl.Popup | null>(null);
    const loadedRef = useRef(false);
    const authUserPermissions = useAppSelector(selectAuthUserPermissions);
    const hasPerm = (perm: string) =>
        authUserPermissions?.includes(perm);



    // useMapIcons(mapRef.current);
    const [fc, setFc] = useState<FeatureCollection>({ type: "FeatureCollection", features: [] });
    const [robotFc, setRobotFc] = useState<GeoJSON.FeatureCollection<GeoJSON.Geometry>>({
        type: "FeatureCollection",
        features: []
    });
    const [alertsFc, setAlertsFc] = useState<AlertsFC>({ type: "FeatureCollection", features: [] });
    const [notification, setNotification] = useState<{ show: boolean; message: string; type: string }>({ show: false, message: "", type: "" });


    const fitToFeatures = (map: maplibregl.Map, data: FeatureCollection) => {
        if (!data?.features?.length) return;
        const b = new maplibregl.LngLatBounds();
        data.features.forEach(f => b.extend(f.geometry.coordinates as [number, number]));
        if (!b.isEmpty()) {
            map.fitBounds(b, { padding: 60, duration: 350 });
        }
    };
    const fetchRobots = async () => {
        try {
            const { data } = await api.get("/robots/geojson", { params: { ts: Date.now() } });
            setRobotFc(data);
        } catch (e) {
            console.error("Error fetching robots:", e);
        }
    };
    const fetchMissions = useCallback(async () => {
        try {
            const { data } = await api.get<FeatureCollection>("/missions/geojson", { params: { ts: Date.now() } });
            setFc(data);
        } catch (e) { console.error("Error fetching missions:", e); }
    }, []);

    const fetchAlerts = async () => {
        try {
            const { data } = await api.get<AlertsFC>("/alerts/geojson", { params: { ts: Date.now() } });
            setAlertsFc(data);
        } catch (e) {
            console.error("Error fetching alerts:", e);
        }
    };
    const refreshAllData = useCallback(async () => {
        await Promise.all([fetchMissions(), fetchRobots(), fetchAlerts()]);
    }, [fetchMissions, fetchRobots, fetchAlerts]);


    const setupMissionWebSocket = useCallback(() => {
        if (!hasPerm("AllowedToMissionRealtime")) return;
        if (missionWSRef.current?.readyState === WebSocket.OPEN) return;

        const ws = new WebSocket(`${WS_BASE}/ws`);
        missionWSRef.current = ws;

        ws.onmessage = async () => {
            await refreshAllData();
        };
    }, [authUserPermissions]);
    const setupAlertWebSocket = useCallback(() => {
        if (!hasPerm("AllowedToAlertsRealtime")) return;
        if (alertWSRef.current?.readyState === WebSocket.OPEN) return;

        const ws = new WebSocket(`${WS_BASE}/ws/alerts/live`);
        alertWSRef.current = ws;
    }, [authUserPermissions]);



    const handleAlertMessage = (alert: any) => {
        switch (alert.type) {
            case 'new_alert':
                showNotification(`⚠️ ${alert.data.title}`, 'danger');
                fetchAlerts(); // Refresh to show new marker
                break;
            case 'alert_updated':
                fetchAlerts();
                break;
            case 'alert_resolved':
                showNotification(`✅ Alert resolved: ${alert.data.title}`, 'success');
                fetchAlerts();
                break;
            default:
                fetchAlerts();
        }
    };

    const showNotification = (message: string, type: 'success' | 'danger' | 'info' = 'info') => {
        setNotification({ show: true, message, type });
        setTimeout(() => setNotification({ show: false, message: "", type: "" }), 5000);
    };

    const resolveAlert = async (alertId: string) => {
        try {
            await api.post(`/alerts/${alertId}/resolve`);
            showNotification("Alert resolved successfully", 'success');
            await fetchAlerts();
        } catch (error) {
            console.error("Error resolving alert:", error);
            showNotification("Failed to resolve alert", 'danger');
        }
    };

    const focusOnRobot = (robotId: string) => {
        const robot = robotFc.features.find(r => r.properties?.id === robotId);
        if (robot && mapRef.current) {
            const coords = (robot.geometry as GeoJSON.Point).coordinates as [number, number];
            mapRef.current.flyTo({ center: coords, zoom: 16, duration: 1000 });
        }
    };

    const focusOnMission = (missionId: string) => {
        const mission = fc.features.find(m => m.properties.id === missionId);
        if (mission && mapRef.current) {
            const coords = mission.geometry.coordinates as [number, number];
            mapRef.current.flyTo({ center: coords, zoom: 16, duration: 1000 });
        }
    };
    const STATUS_FR: Record<string, string> = {
        idle: "Au repos",
        pending: "En attente",
        in_progress: "En cours",
        completed: "Terminé",
        cancelled: "Annulé",
    };
    const ROBOT_STATUS_FR: Record<string, string> = {
        idle: "Au repos",
        on_mission: "En mission",
        charging: "En charge",
        maintenance: "Maintenance",
        error: "Erreur"
    };
    const SYSTEM_FR: Record<string, string> = {
        cleaning: "Nettoyage",
        navigation: "Navigation",
        communication: "Communication",
        sensors: "Capteurs"
    };
    // Assuming missionsFc is your FeatureCollection of missions
    const getCurrentMissionForRobot = (robotId: string, missionsFc: any) => {
        if (!robotId || !missionsFc) return null;

        const missions = missionsFc.features
            .map((f: any) => f.properties)
            .filter((m: any) => m.robot_id === robotId);

        if (!missions.length) return null;

        // Option: choisir celle avec date la + récente
        missions.sort((a: any, b: any) => new Date(b.scheduled_for).getTime() - new Date(a.scheduled_for).getTime());

        return missions[0];
    };

    // red
    const getRobotName = (robotId?: string) => {
        if (!robotId) return "Aucun";
        const robotFeature = robotFc.features.find(f => f.properties?.id === robotId);
        return robotFeature?.properties?.name ?? robotId;
    };
    const formatDate = (iso?: string) => {
        if (!iso) return "N/A";
        const d = new Date(iso);
        return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
    };


    // ✅ Create CSS Markers (robots, missions, alerts)

    type MissionProps = MissionFeature["properties"];

    const createMissionPopupContent = (props: MissionProps): string => {
        if (!props) return `<div style="padding:10px;">Aucune donnée</div>`;

        const statusText = STATUS_FR[props.status] ?? "Inconnu";
        const getPriorityLabel = (priority: string): string => {
            const priorities: Record<string, string> = {
                low: "Basse",
                medium: "Moyenne",
                high: "Haute",
                critical: "Critique",
                urgent: "Urgente"
            };
            return priorities[priority?.toLowerCase()] || priority || "Normale";
        };

        const getMissionTypeLabel = (type?: string): string => {
            const types: Record<string, string> = {
                cleaning: "🧹 Nettoyage",
                inspection: "🔍 Inspection",
                transport: "🚚 Transport",
                patrol: "👮 Patrouille",
                emergency: "🚨 Urgence",
                maintenance: "🔧 Maintenance",
                watering: "💧 Arrosage",
                waste_collection: "🗑️ Collecte déchets",
                surveillance: "📹 Surveillance"
            };
            return types[type?.toLowerCase() || ""] || type || "Non spécifié";
        };

        const getPriorityColor = (priority: string): string => {
            const colors: Record<string, string> = {
                low: "#28a745",
                medium: "#ffc107",
                high: "#fd7e14",
                critical: "#dc3545",
                urgent: "#dc3545"
            };
            return colors[priority?.toLowerCase()] || "#6c757d";
        };
        const headerColor =
            props.status === "completed" ? ["#198754", "#146c43"] :
                props.status === "in_progress" ? ["#0d6efd", "#0a58ca"] :
                    props.status === "cancelled" ? ["#dc3545", "#b02a37"] :
                        ["#6c757d", "#495057"]; // pending / default
        const priorityLabel = getPriorityLabel(props.priority);
        const priorityColor = getPriorityColor(props.priority);
        const missionTypeLabel = getMissionTypeLabel(props.mission_type);

        // ACTION BUTTONS BASED ON STATUS
        let actions = "";
        if (props.status === "pending") {
            actions = `
            <button data-action="start" data-mission="${props.id}" 
                style="flex:1;padding:6px 10px;border:none;border-radius:4px;background:#0d6efd;color:white;cursor:pointer;">
                Démarrer
            </button>
            <button data-action="cancel" data-mission="${props.id}" 
                style="flex:1;padding:6px 10px;border:none;border-radius:4px;background:#dc3545;color:white;cursor:pointer;">
                Annuler
            </button>
        `;
        } else if (props.status === "in_progress") {
            actions = `
            <button data-action="complete" data-mission="${props.id}" 
                style="flex:1;padding:6px 10px;border:none;border-radius:4px;background:#198754;color:white;cursor:pointer;">
                Terminé
            </button>
            <button data-action="cancel" data-mission="${props.id}" 
                style="flex:1;padding:6px 10px;border:none;border-radius:4px;background:#dc3545;color:white;cursor:pointer;">
                Annuler
            </button>
        `;
        }

        return `
        <div style="font-family: 'Segoe UI', sans-serif; color:#2c3e50; max-width:280px;">
            <!-- HEADER -->
            <div style="
                background: linear-gradient(135deg, ${headerColor[0]}, ${headerColor[1]});
                padding:10px 12px; border-radius:6px; color:white;">
                <div style="font-weight:600;font-size:14px;">${props.name}</div>
                <div style="font-size:11px;opacity:0.85;">Statut: ${statusText}</div>
                <div style="font-size:11px;opacity:0.85;"><strong>Planifiée:</strong> ${formatDate(props.scheduled_for)}</div>
                <div style="font-size:11px;opacity:0.85;"><strong>Robot:</strong> ${getRobotName(props.robot_id)}</div>
            </div>

            <!-- BODY -->
            <div style="padding:8px 10px;font-size:12px;line-height:1.4;">
                <div style="margin-bottom:6px;">
                    <strong>Priorité:</strong>
                    <span style="background:${priorityColor}; color:white; padding:2px 8px; border-radius:3px; font-size:11px; margin-left:4px;">
                        ${priorityLabel}
                    </span>
                </div>
<div style="margin-top:6px;">
    <strong>Type de mission:</strong>
    
    <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:2px;">
        <span style="background:#0d6efd; color:white; padding:2px 8px; border-radius:3px; font-size:11px; margin-left:4px;">
            ${missionTypeLabel}
        </span>
        ${props.has_area ? `<span style="background:#e0f7fa;padding:2px 4px;border-radius:3px;font-size:11px;">📍 Zone</span>` : ''}
        ${props.has_path ? `<span style="background:#ffe0b2;padding:2px 4px;border-radius:3px;font-size:11px;">🛣️ Chemin</span>` : ''}
    </div>
</div>

                ${actions ? `<div style="margin-top:8px;display:flex;gap:6px;">${actions}</div>` : ''}
            </div>
        </div>
    `;
    };

    const createRobotPopupContent = (props: any, districtName?: string) => {
        if (!props) return `<div style="padding:10px;">Aucune donnée</div>`;

        const statusConfig = {
            idle: { color: "#28a745", icon: "💤", text: "En attente" },
            on_mission: { color: "#0d6efd", icon: "🚀", text: "En mission" },
            charging: { color: "#ffc107", icon: "🔋", text: "En charge" },
            maintenance: { color: "#fd7e14", icon: "🔧", text: "Maintenance" },
            error: { color: "#dc3545", icon: "⚠️", text: "Erreur" }
        } as const;

        // ✅ Fix: Type-safe status lookup with fallback
        const robotStatus = props.status as keyof typeof statusConfig;
        const status = statusConfig[robotStatus] || statusConfig.idle;
        const statusText = ROBOT_STATUS_FR[props.status] ?? props.status;
        const battery = props.battery ?? props.battery_level ?? 0;

        const headerColor =
            battery > 75 ? ["#28a745", "#218838"] :
                battery > 50 ? ["#ffc107", "#e0a800"] :
                    battery > 20 ? ["#fd7e14", "#e66a00"] :
                        ["#dc3545", "#b02a37"];

        const batteryColor =
            battery > 75 ? "#28a745" :
                battery > 50 ? "#ffc107" :
                    battery > 20 ? "#fd7e14" :
                        "#dc3545";

        // Systems health (from props.systems or defaults)
        const systems = props.systems ?? {
            cleaning: "operational",
            navigation: "operational",
            communication: "operational",
            sensors: "operational"
        };

        const systemColors: Record<string, string> = {
            operational: "#28a745",
            degraded: "#ffc107",
            failed: "#dc3545"
        };

        // Capabilities
        const capabilities = props.capabilities ?? [];
        const mission = getCurrentMissionForRobot(props.id, fc);
        const missionName = mission?.name ?? "Aucune mission";
        const district = mission?.district_name ?? districtName ?? "Quartier inconnu";

        return `
    <div style="font-family: 'Segoe UI', sans-serif; color:#2c3e50; max-width: 280px;">
        <div style="
            background: linear-gradient(135deg, ${headerColor[0]}, ${headerColor[1]});
            padding: 10px 12px; border-radius: 6px; color: white;
        ">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <span style="font-size: 20px;">${status.icon}</span>
                <div style="font-weight: 600; font-size:14px;">${props.name}</div>
            </div>
            <div style="font-size:11px; opacity:0.85;">
                Statut: <span style="background:${status.color}; padding:2px 6px; border-radius:3px;">${statusText}</span>
            </div>
            <div style="font-size:11px; opacity:0.85;">Mission: ${missionName}</div>
            <div style="font-size:11px; opacity:0.85;">Quartier: ${district}</div>
        </div>

        <div style="padding: 8px 10px; font-size:12px; line-height:1.4;">
            <div style="margin-bottom:4px;"><strong>Modèle:</strong> ${props.model ?? "N/A"}</div>
            <div style="margin-bottom:4px;">
                <strong>Batterie:</strong> ${battery.toFixed(0)}%
                <div style="height:6px; background:#e9ecef; border-radius:3px; margin-top:2px;">
                    <div style="width:${battery}%; background:${batteryColor}; height:100%; border-radius:3px;"></div>
                </div>
            </div>

            <div style="margin-top:6px;">
                <strong>Systèmes:</strong>
                <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:2px;">
                    ${Object.entries(systems).map(([key, val]) =>
            `<span style="background:${systemColors[val as string] ?? '#6c757d'}; color:white; font-size:11px; padding:2px 4px; border-radius:3px;">
                            ${SYSTEM_FR[key] ?? key}
                        </span>`
        ).join('')}
                </div>
            </div>

            ${capabilities.length > 0 ? `
            <div style="margin-top:6px;">
                <strong>Capacités:</strong>
                <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:2px;">
                    ${capabilities.map((c: any) =>
            `<span style="background:#0d6efd; color:white; font-size:11px; padding:2px 4px; border-radius:3px;">${c}</span>`
        ).join('')}
                </div>
            </div>` : ''}
        </div>
    </div>
    `;
    };


    const SEVERITY_FR: Record<string, string> = {
        info: "Info", low: "Faible", medium: "Moyenne", high: "Élevée", critical: "Critique"
    };
    const ALERT_TYPE_FR: Record<string, string> = {
        waste: "Déchets", inondation: "Inondation", flood: "Inondation",
        security: "Sécurité", robot: "Robot", system: "Système", dechets: "Déchets"
    };

    const createAlertPopupContent = (p: any) => {
        const sev = SEVERITY_FR[p.severity] ?? p.severity;
        const typ = ALERT_TYPE_FR[p.type] ?? p.type;
        const date = p.detected_at ? new Date(p.detected_at).toLocaleString("fr-FR") : "—";
        const resolved = p.is_resolved ? `<span style="color:#198754;">(résolue)</span>` : "";

        // Get severity color for header
        const severityColors: Record<string, string> = {
            critical: "#dc3545",
            high: "#fd7e14",
            medium: "#ffc107",
            low: "#20c997",
            info: "#0dcaf0"
        };
        const headerColor = severityColors[p.severity] || "#6c757d";

        const missionName = (() => {
            const m = fc.features.find(f => f.properties.id === p.mission_id)?.properties?.name;
            return m || "—";
        })();
        const robotName = getRobotName(p.robot_id);
        const districtName = p.district_name || "District inconnu";

        return `
        <div style="font-family:Segoe UI, sans-serif; max-width:320px">
            <div style="background:${headerColor}; color:#fff; padding:10px 12px; border-radius:8px 8px 0 0;">
                <div style="font-weight:600; font-size:14px;">⚠️ ${p.title || "Alerte"}</div>
                <div style="font-size:11px; opacity:0.9; margin-top:4px;">
                    ${typ} • ${sev} ${resolved}
                </div>
            </div>
            <div style="padding:12px; background: white; border:1px solid #eee; border-top:0; border-radius:0 0 8px 8px;">
                <div style="font-size:13px; line-height:1.4; margin-bottom:10px; color:#333;">
                    ${p.message || ""}
                </div>
                <div style="font-size:12px; color:#666; border-top:1px solid #eee; padding-top:8px;">
                    <div style="margin-bottom:4px;">
                        <strong>📍 Quartier:</strong> ${districtName}
                    </div>
                    <div style="margin-bottom:4px;">
                        <strong>🤖 Robot:</strong> ${robotName}
                    </div>
                    <div style="margin-bottom:4px;">
                        <strong>🎯 Mission:</strong> ${missionName}
                    </div>
                    <div>
                        <strong>🕐 Détectée:</strong> ${date}
                    </div>
                </div>
                <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
                    ${p.mission_id ? `<button data-alert="${p.id}" data-action="focus-mission" class="btn-sm" style="padding:4px 8px; background:#0d6efd; color:white; border:none; border-radius:4px; cursor:pointer;">Voir mission</button>` : ''}
                    ${p.robot_id ? `<button data-alert="${p.id}" data-action="focus-robot" class="btn-sm" style="padding:4px 8px; background:#6c757d; color:white; border:none; border-radius:4px; cursor:pointer;">Voir robot</button>` : ''}
                    ${!p.is_resolved ? `<button data-alert="${p.id}" data-action="resolve" class="btn-sm" style="padding:4px 8px; background:#28a745; color:white; border:none; border-radius:4px; cursor:pointer;">✓ Résoudre</button>` : ''}
                </div>
            </div>
        </div>
    `;
    };
    // Fetch data FIRST - before map initialization
    useEffect(() => {
        (async () => {
            try {
                const { data } = await api.get<FeatureCollection>("/missions/geojson", { params: { ts: Date.now() } });
                setFc(data);
                dataLoadedRef.current = true;
            } catch (e) {
                console.error("[/missions/geojson] error:", e);
            }
        })();
    }, []);

    // Initialize map ONLY AFTER data is fetched
    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const map = new maplibregl.Map({
            container: containerRef.current,
            style: OSM_RASTER_STYLE,
            center: [-7.99, 12.65],
            zoom: 13,
        });

        mapRef.current = map;

        map.on("error", (e) => console.warn("[MapLibre error]", e?.error || e));

        map.once("load", () => {
            loadedRef.current = true;
            popupRef.current = new maplibregl.Popup({
                closeButton: false,
                offset: 15,
                className: "modern-popup"
            });

            // sources
            map.addSource(MISSIONS_SOURCE_ID, {
                type: "geojson",
                data: fc.features.length > 0 ? fc : { type: "FeatureCollection", features: [] }
            });
            map.addSource("robots", { type: "geojson", data: robotFc });
            map.addSource("alerts", {
                type: "geojson",
                data: alertsFc,
                cluster: true,
                clusterRadius: 40,
                clusterMaxZoom: 14
            });

            // ✅ CLUSTERS ONLY — KEEP THIS
            map.addLayer({
                id: "alerts-clusters",
                type: "circle",
                source: "alerts",
                filter: ["has", "point_count"],
                paint: {
                    "circle-color": "#b23cfd",
                    "circle-radius": ["step", ["get", "point_count"], 14, 10, 18, 30, 24],
                    "circle-stroke-color": "#fff",
                    "circle-stroke-width": 2
                }
            });

            map.addLayer({
                id: "alerts-cluster-count",
                type: "symbol",
                source: "alerts",
                filter: ["has", "point_count"],
                layout: {
                    "text-field": ["get", "point_count_abbreviated"],
                    "text-font": ["Noto Sans Regular"],
                    "text-size": 12
                },
                paint: { "text-color": "#1f1f1f" }
            });

            // ✅ CSS MARKERS SYSTEM
            const allMarkers: maplibregl.Marker[] = [];

            const createMarkerCss = (type: any, props: any) => {
                const el = document.createElement("div");

                if (type === "robot") {
                    el.className = "robot-marker";
                    const status = props.status;
                    let statusColor = "";
                    let emoji = "🤖";
                    if (props.status === "charging") emoji = "🔋";
                    if (props.status === "maintenance") emoji = "🔧";
                    if (props.status === "error") emoji = "⚠️";
                    if (props.status === "idle") emoji = "💤";
                    if (props.status === "on_mission") emoji = "🚀";
                    switch (status) {
                        case "on_mission":
                            statusColor = "#0d6efd";
                            break;
                        case "idle":
                            statusColor = "#28a745";
                            break;
                        case "charging":
                            statusColor = "#ffc107";
                            break;
                        case "maintenance":
                            statusColor = "#fd7e14";
                            break;
                        default:
                            statusColor = "#dc3545";
                    }
                    el.style.backgroundColor = statusColor;
                    el.style.borderRadius = "50%";
                    el.style.width = "30px";
                    el.style.height = "30px";
                    el.style.display = "flex";
                    el.style.alignItems = "center";
                    el.style.justifyContent = "center";
                    el.style.border = "2px solid white";
                    el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
                    el.innerHTML = emoji;
                    el.style.fontSize = "16px";

                }

                if (type === "mission") {
                    el.className = `mission-marker mission-${props.status}`;
                }

                if (type === "alert") {
                    el.className = `alert-marker alert-${props.severity}`;
                }

                return el;
            };

            const drawCssMarkers = () => {
                allMarkers.forEach(m => m.remove());
                allMarkers.length = 0;

                // robots
                robotFc.features.forEach(f => {
                    const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number];

                    const el = createMarkerCss("robot", f.properties);

                    const marker = new maplibregl.Marker({ element: el })
                        .setLngLat(coords)
                        .setPopup(new maplibregl.Popup().setHTML(createRobotPopupContent(f.properties)))
                        .addTo(mapRef.current!);

                    allMarkers.push(marker);
                });

                // missions

                fc.features.forEach(f => {
                    const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number];

                    const el = createMarkerCss("mission", f.properties);

                    const marker = new maplibregl.Marker({ element: el })
                        .setLngLat(coords)
                        .setPopup(new maplibregl.Popup().setHTML(createMissionPopupContent(f?.properties!)))
                        .addTo(mapRef.current!);

                    allMarkers.push(marker);
                });


                // alerts (only non-clustered)

                alertsFc.features.forEach(f => {
                    const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number];

                    const el = createMarkerCss("alert", f.properties);

                    const marker = new maplibregl.Marker({ element: el })
                        .setLngLat(coords)
                        .setPopup(new maplibregl.Popup().setHTML(createAlertPopupContent(f.properties)))
                        .addTo(mapRef.current!);

                    allMarkers.push(marker);
                });

            };


            // ✅ initial draw
            drawCssMarkers();
            mapRef.current?.getContainer().addEventListener("click", (e) => {
                const target = e.target as HTMLElement;
                const action = target.dataset.action;
                const missionId = target.dataset.mission;
                if (!action || !missionId) return;

                if (action === "start") startMissionAsync(missionId);
                else if (action === "complete") completeMissionAsync(missionId);
                else if (action === "cancel") cancelMissionAsync(missionId);
            });
            // ✅ when data changes (websocket)
            const unsubscribe = () => {
                drawCssMarkers();
            };

            return unsubscribe;
        });

        return () => {
            try { map.remove(); } catch { }
            mapRef.current = null;
            loadedRef.current = false;
        };
    }, [fc]);

    // ============================================================
    // ✅ EVENT HANDLERS
    // ============================================================
    useEffect(() => {
        const handleGlobalClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // Handle mission actions
            const missionButton = target.closest("button[data-mission]");
            if (missionButton && missionButton instanceof HTMLElement) {
                const action = missionButton.dataset.action;
                const missionId = missionButton.dataset.mission;
                if (action && missionId) {
                    if (action === "start") dispatch(startMissionAsync(missionId));
                    else if (action === "complete") dispatch(completeMissionAsync(missionId));
                    else if (action === "cancel") dispatch(cancelMissionAsync(missionId));
                }
                return;
            }

            // Handle alert actions
            const alertButton = target.closest("button[data-alert]");
            if (alertButton && alertButton instanceof HTMLElement) {
                const action = alertButton.dataset.action;
                const alertId = alertButton.dataset.alert;
                if (action === "resolve-alert" && alertId) resolveAlert(alertId);
                return;
            }

            // Handle robot focus
            const robotButton = target.closest("button[data-robot]");
            if (robotButton && robotButton instanceof HTMLElement) {
                const robotId = robotButton.dataset.robot;
                if (robotId) focusOnRobot(robotId);
            }
        };

        document.addEventListener("click", handleGlobalClick);
        return () => document.removeEventListener("click", handleGlobalClick);
    }, [dispatch, robotFc, fc]);
    // ============================================================
    // ✅ WEBSOCKET & REFRESH SETUP
    // ============================================================
    useEffect(() => {
        setupMissionWebSocket();
        setupAlertWebSocket();

        // Periodic refresh fallback (every 30 seconds)
        refreshIntervalRef.current = setInterval(refreshAllData, 30000);

        return () => {
            if (refreshIntervalRef.current) clearInterval(refreshIntervalRef.current);
        };
    }, [setupMissionWebSocket, setupAlertWebSocket, refreshAllData]);
    // useEffect(() => {
    //     const handleClick = (e: MouseEvent) => {
    //         const target = e.target as HTMLElement;
    //         const button = target.closest<HTMLButtonElement>("button[data-action]");
    //         if (!button) return;

    //         const action = button.dataset.action;
    //         const missionId = button.dataset.mission;

    //         console.log("🎯 Button clicked:", { action, missionId }); // Debug log

    //         if (!action || !missionId) return;

    //         // ✅ DISPATCH the actions instead of calling them directly
    //         if (action === "start") {
    //             console.log("🚀 Dispatching startMission for:", missionId);
    //             dispatch(startMissionAsync(missionId));
    //         }
    //         else if (action === "complete") {
    //             console.log("✅ Dispatching completeMission for:", missionId);
    //             dispatch(completeMissionAsync(missionId));
    //         }
    //         else if (action === "cancel") {
    //             console.log("❌ Dispatching cancelMission for:", missionId);
    //             dispatch(cancelMissionAsync(missionId));
    //         }
    //     };

    //     document.addEventListener("click", handleClick);
    //     return () => document.removeEventListener("click", handleClick);
    // }, [dispatch]);

    useEffect(() => {
        if (commandStatus === 'success') {
            console.log("✅ Mission action completed successfully");
            // Refresh data after successful action
            refreshData();
            // Optional: Show success notification
            // toast.success("Mission action completed");
        } else if (commandStatus === 'failed' && commandError) {
            console.error("❌ Mission action failed:", commandError);
            // Optional: Show error notification
            // toast.error(`Failed: ${commandError}`);
        }
    }, [commandStatus, commandError]);

    const refreshData = async () => {
        try {
            // Refresh missions data
            const { data } = await api.get("/missions/geojson", { params: { ts: Date.now() } });
            setFc(data);

            // Refresh robots data
            const robotsRes = await api.get("/robots/geojson", { params: { ts: Date.now() } });
            setRobotFc(robotsRes.data);

            // Refresh alerts if needed
            const alertsRes = await api.get("/alerts/geojson", { params: { ts: Date.now() } });
            setAlertsFc(alertsRes.data);
        } catch (error) {
            console.error("Error refreshing data:", error);
        }
    };
    // Quand alertsFc change → push dans la source
    useEffect(() => {
        const src = mapRef.current?.getSource("alerts") as maplibregl.GeoJSONSource | undefined;
        if (src) src.setData(alertsFc as any);
    }, [alertsFc]);
    // Update data when fc changes (for WebSocket updates)
    useEffect(() => {
        const map = mapRef.current;
        if (!map || !loadedRef.current) return;

        const src = map.getSource(MISSIONS_SOURCE_ID) as maplibregl.GeoJSONSource;
        if (src) {
            src.setData(fc);
            setTimeout(() => {
                try {
                    const features = map.querySourceFeatures(MISSIONS_SOURCE_ID);
                    if (features.length > 0) {
                        fitToFeatures(map, fc);
                    }
                } catch (e) {
                    console.error("Error checking features after update:", e);
                }
            }, 500);
        }
    }, [fc]);
    useEffect(() => {
        const src = mapRef.current?.getSource("robots") as maplibregl.GeoJSONSource;
        if (src) src.setData(robotFc);
    }, [robotFc]);



    // Debug functions
    const zoomBamako = () => {
        const map = mapRef.current;
        if (!map) return;
        map.flyTo({ center: [-7.99, 12.65], zoom: 13 });
    };

    const flashPoint = () => {
        const map = mapRef.current;
        if (!map) return;
        const p = fc.features?.[0]?.geometry?.coordinates as [number, number] | undefined;
        if (!p) return;
        new maplibregl.Marker({ color: "#ff00aa" }).setLngLat(p).addTo(map);
        map.flyTo({ center: p, zoom: 15 });
    };

    const forceRefresh = () => {
        const map = mapRef.current;
        if (!map || !loadedRef.current) return;

        const src = map.getSource(MISSIONS_SOURCE_ID) as maplibregl.GeoJSONSource;
        if (src) {
            src.setData(fc);
            setTimeout(() => {
                try {
                    const features = map.querySourceFeatures(MISSIONS_SOURCE_ID);
                    if (features.length > 0) {
                        fitToFeatures(map, fc);
                        map.triggerRepaint();
                    }
                } catch (e) {
                    console.error("Error checking features:", e);
                }
            }, 500);
        }
    };


    // WebSocket


    return (
        <div style={{ position: "relative", height: "calc(100vh - 120px)" }}>
            <div style={{ position: "fixed", zIndex: 9999, top: 10, left: 10, background: "#fff", padding: "4px 8px", border: "1px solid #ddd", borderRadius: 6, boxShadow: "0 2px 6px rgba(0,0,0,.15)", fontSize: 13 }}>
                <b>MissionsMapPage — online</b>
                <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button className="btn btn-sm btn-outline-primary" onClick={zoomBamako}>Zoom Bamako</button>
                    <button className="btn btn-sm btn-outline-secondary" onClick={flashPoint}>Zoom 1er point</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={forceRefresh}>Force Refresh</button>
                    {/* <button className="btn btn-sm btn-outline-info" onClick={diagnose}>Diagnose</button> */}
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 12, height: "100%" }}>
                <div style={{ padding: 10, border: "1px solid #eee", borderRadius: 8, background: "#fff", overflow: "auto" }}>
                    <h6 className="mb-2">Légende</h6>
                    <ul style={{ listStyle: "none", paddingLeft: 0, margin: 0 }}>
                        {["pending", "in_progress", "completed", "cancelled"].map((s) => (
                            <li key={s} style={{ display: "flex", alignItems: "center", gap: 8, margin: "8px 0" }}>
                                <span style={{
                                    width: 12, height: 12, borderRadius: 6,
                                    background: s === "pending" ? "#6c757d" : s === "in_progress" ? "#0d6efd" : s === "completed" ? "#198754" : "#dc3545",
                                    display: "inline-block", border: "1px solid #fff", boxShadow: "0 0 0 1px #999"
                                }} />
                                <span>{s}</span>
                            </li>
                        ))}
                    </ul>
                    <div style={{ marginTop: 10, fontSize: 12, color: "#666" }}>
                        Features in source: {fc.features.length}
                    </div>
                </div>

                <div ref={containerRef} style={{ height: "100%", minHeight: 420, width: "100%", borderRadius: 8, overflow: "hidden", border: "1px solid #eee" }} />
            </div>
        </div>
    );
};

export default MissionsMapPage;