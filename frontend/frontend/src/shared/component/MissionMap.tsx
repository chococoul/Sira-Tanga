import React, {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
} from "react";

import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";

import type * as GeoJSON from "geojson";

import { OSM_RASTER_STYLE } from "../../utils/OSM_STYLE";
import DRAW_STYLES_MAPLIBRE from "./drawStylesMapLibre";

import { useAppDispatch } from "../../app/hooks";
import {
    startMissionAsync,
    completeMissionAsync,
    cancelMissionAsync,
} from "../../features/missions/missionSlice";

// ============================================================
// TYPES
// ============================================================

export type MissionMapHandle = {
    focusOn: (lat: number, lon: number) => void;
    focusPolygonMode: () => void;
    deleteNonPolygons: () => void;
};

type Props = {
    defaultMode: "area" | "path" | "point";
    onGeometryChange: (geo: GeoJSON.FeatureCollection | null) => void;
    isOpen: boolean;
};

const STATUS_COLORS: Record<string, string> = {
    pending: "#6c757d",
    in_progress: "#0d6efd",
    completed: "#198754",
    cancelled: "#dc3545",
};

// ============================================================
// MAIN MAP COMPONENT
// ============================================================

const MissionMap = forwardRef<MissionMapHandle, Props>(
    ({ defaultMode, onGeometryChange, isOpen }, ref) => {

        const dispatch = useAppDispatch();

        const container = useRef<HTMLDivElement | null>(null);
        const mapRef = useRef<maplibregl.Map | null>(null);
        const drawRef = useRef<MapboxDraw | null>(null);

        const onGeometryRef = useRef(onGeometryChange);

        // Set latest callback
        useEffect(() => {
            onGeometryRef.current = onGeometryChange;
        }, [onGeometryChange]);

        // ============================================================
        // IMPERATIVE HANDLES
        // ============================================================
        useImperativeHandle(ref, () => ({
            focusOn(lat: number, lon: number) {
                mapRef.current?.flyTo({
                    center: [lon, lat],
                    zoom: 15,
                    speed: 1.2
                });
            },

            focusPolygonMode() {
                drawRef.current?.changeMode("draw_polygon");
            },

            deleteNonPolygons() {
                const all = drawRef.current?.getAll()?.features ?? [];
                all.forEach(f => {
                    if (f.geometry?.type !== "Polygon" && f.id != null) {
                        drawRef.current?.delete(String(f.id)); // ✅ FIXED
                    }
                });
            }
        }));

        // ============================================================
        // INIT MAP
        // ============================================================
        useEffect(() => {
            if (!container.current || mapRef.current) return;

            const map = new maplibregl.Map({
                container: container.current,
                style: OSM_RASTER_STYLE,
                center: [-7.99, 12.65],
                zoom: 14,
            });

            mapRef.current = map;

            map.on("load", () => {

                map.addSource("missions", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
                map.addSource("robots", { type: "geojson", data: { type: "FeatureCollection", features: [] } });

                Object.entries(STATUS_COLORS).forEach(([status, color]) => {
                    const layerId = `missions-${status}`;

                    map.addLayer({
                        id: layerId,
                        type: "circle",
                        source: "missions",
                        filter: ["==", ["get", "status"], status],
                        paint: {
                            "circle-color": color,
                            "circle-radius": 7,
                            "circle-stroke-color": "#fff",
                            "circle-stroke-width": 1.5,
                        }
                    });
                });

                map.addLayer({
                    id: "robots-points",
                    type: "circle",
                    source: "robots",
                    paint: {
                        "circle-color": "#0d6efd",
                        "circle-radius": 10,
                        "circle-stroke-color": "#fff",
                        "circle-stroke-width": 2,
                    },
                });
            });

            // DRAW TOOL
            const draw = new MapboxDraw({
                displayControlsDefault: false,
                styles: DRAW_STYLES_MAPLIBRE,
                controls: {
                    polygon: true,
                    line_string: true,
                    point: true,
                    trash: true
                }
            });

            drawRef.current = draw;
            map.addControl(draw, "top-left");

            const updateDraw = () => {
                const geo = draw.getAll();
                onGeometryRef.current(geo?.features.length ? geo : null);
            };

            map.on("draw.create", updateDraw);
            map.on("draw.update", updateDraw);
            map.on("draw.delete", () => onGeometryRef.current(null));

            return () => {
                try { map.remove(); } catch { }
            };
        }, []);

        // ============================================================
        // RENDER
        // ============================================================
        return (
            <div
                ref={container}
                style={{
                    width: "100%",
                    height: 400,
                    background: "#ddd"
                }}
            />
        );
    });

export default MissionMap;