
import React, { useEffect, useMemo, useRef, useState } from 'react';
import DataTable from 'react-data-table-component';
import { useAppDispatch, useAppSelector } from '../../app/hooks';

import { usePaginationSettings } from '../../helpers/UsePaginationSettings';
import Breadcrumb from '../../helpers/Breadcrumb';
import Button from "../../shared/component/Button";
import Spinners from '../../helpers/Spinners';
import SearchBox from '../../helpers/SearchBox';
import { useFilterableList } from '../../shared/component/UserFilterableList';
// import { IField, IAlert, IAlertCreate, IResponse, IRobot, IRobotCreate } from '../../type';
import FormModal from '../../shared/component/FormModal';
import ConfirmModal from '../../shared/component/ConfirmModal';
import Toastr from '../../shared/component/Toastr';
import { useNavigate } from 'react-router-dom';
import { createAlertAsync, fetchAlertsAsync, selectAlertList, selectAlertStatus } from './alertSlice';
import { selectFilteredRobots, fetchRobotsAsync } from '../robots/robotSlice';
import { getLocationsAsync, selectLocationList } from '../locations/locationSlice';
import MissionMap from '../../shared/component/MissionMap';
import { fetchMissionsAsync, selectMissionList } from '../missions/missionSlice';
// import type { IRegion } from '../../type';


const alertTemplates: Record<string, any> = {
    cleaning_simple: {
        version: 1,
        intent: { task: "cleaning", objective: "Nettoyer la zone" },
        environment: {
            mode: "area",
            area: [
                { lat: 12.65, lng: -7.99 },
                { lat: 12.66, lng: -7.99 },
                { lat: 12.66, lng: -7.98 }
            ]
        },
        constraints: {
            energy: { min_battery_percent_to_continue: 30 }
        },
        decision_policy: {
            planner: "coverage",
            coverage: { pattern: "lawnmower" }
        }
    },

    surveillance_patrol: {
        version: 1,
        intent: { task: "surveillance" },
        environment: {
            mode: "path",
            path: [
                { lat: 12.65, lng: -7.99 },
                { lat: 12.651, lng: -7.98 }
            ]
        },
        decision_policy: {
            planner: "patrol",
            reactive_rules: [
                { when: "intrusion_detected", then: "alert_and_continue" }
            ],
            ml: { models: ["person-detector-v1"] }
        }
    },

    watering_area: {
        version: 1,
        intent: { task: "watering", objective: "Arroser uniformément la zone" },
        environment: {
            mode: "area",
            area: [
                // exemple par défaut : tu peux laisser vide [] si tu préfères forcer le dessin
                { lat: 12.6505, lng: -7.9905 },
                { lat: 12.6510, lng: -7.9895 },
                { lat: 12.6500, lng: -7.9890 },
            ],
        },
        constraints: {
            energy: { min_battery_percent_to_continue: 30 },
            time_window: { start_after: "06:00", end_before: "18:00" },
            // (option) sécurité : éviter arrosage près d’infrastructures sensibles
            safety: { keep_distance_m: 2 },
        },
        decision_policy: {
            planner: "coverage",
            coverage: {
                pattern: "lawnmower",
                overlap_percent: 10, // léger recouvrement pour éviter les manques
            },
        },
        telemetry: { report_interval_sec: 30 },
    },

    // 2) Intervention d'urgence simple (point ou path court)
    emergency_basic: {
        version: 1,
        intent: { task: "emergency", objective: "Intervenir rapidement" },
        environment: {
            // Par défaut un point ; libre à l'opérateur de tracer un petit path en cas de patrouille courte
            mode: "point",
            point: { lat: 12.65, lng: -7.99 },
        },
        constraints: {
            energy: { min_battery_percent_to_continue: 20 }, // plus permissif en urgence
            time_window: { start_after: "00:00", end_before: "23:59" },
        },
        decision_policy: {
            planner: "reactive",
            reactive_rules: [
                { when: "blocked_path", then: "reroute" },
                { when: "high_risk_detected", then: "alert_and_hold_position" },
            ],
        },
        telemetry: { report_interval_sec: 15 },
    },
};


const Alerts: React.FC = () => {
    const mapApiRef = useRef<any>(null);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const formRef = useRef<any>(null);
    const alerts = useAppSelector(selectAlertList);
    const robots = useAppSelector(selectFilteredRobots);
    const missions = useAppSelector(selectMissionList);
    const status = useAppSelector(selectAlertStatus);
    const locations = useAppSelector(selectLocationList) as IRegion[];
    const [regionId, setRegionId] = useState<string>("");
    const [townId, setTownId] = useState<string>("");
    const { paginationPerPage, paginationOptions, isPaginationEnabled } = usePaginationSettings(alerts.length);
    const [loading, setLoading] = useState<boolean>(true);
    const [isModalOpen, setModalOpen] = useState<boolean>(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
    const [showToastr, setShowToastr] = useState<boolean>(false);
    const [toastrTitle, setToastrTitle] = useState<string>("");
    const [toastrMessage, setToastrMessage] = useState<string>("");
    const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');
    const [selectedAlert, setSelectedAlert] = useState<IAlert>();
    // Add these state variables
    const [isEditModalOpen, setEditModalOpen] = useState<boolean>(false);
    const [editingAlert, setEditingAlert] = useState<IAlert | null>(null);
    const MIN_BATTERY_TO_START = 30; // Minimum battery level to start a alert
    const [alertTemplate, setAlertTemplate] = useState("");

    const [drawMode, setDrawMode] = useState<"area" | "path" | "point">("area");
    const [geometry, setGeometry] = useState<any | null>(null);

    useEffect(() => {
        dispatch(fetchAlertsAsync());
        dispatch(fetchMissionsAsync());
        dispatch(getLocationsAsync());
        dispatch(fetchRobotsAsync());
    }, [dispatch]);

    useEffect(() => {
        if (status === "success") {
            setLoading(false);
        }
        if (status === "failed" && loading === true) {
            setLoading(false);
        }
    }, [status]);

    const isReady =
        alerts.length > 0 &&
        robots.length > 0 &&
        missions.length > 0;
    const missionMap = useMemo(
        () => Object.fromEntries(missions.map(m => [m.id, m.name])),
        [missions]
    );
    const robotMap = useMemo(
        () => Object.fromEntries(robots.map(r => [r.id, r.name])),
        [robots]
    );

    const centerMapOnDistrict = () => {
        if (!mapApiRef.current) return;

        const region = locations?.find(r => r.id === regionId);
        const town = region?.towns.find(t => t.id === townId);

        const districtId = formRef.current?.getFieldValue("district_id");
        const district = town?.districts.find(d => d.id === districtId);

        // ✅ 1. Si district a lat/lon → centrer dessus (cas normal)
        if (district && district.lat && district.lon) {
            mapApiRef.current.focusOn(district.lat, district.lon);
            return;
        }

        // ✅ 2. Si district n’a pas de coordonnées, centrer sur un point par défaut (ville)
        if (town && town.lat && town.lon) {
            mapApiRef.current.focusOn(town.lat, town.lon);
            return;
        }

        // ✅ 3. Sinon centrer sur la région
        if (region && region.lat && region.lon) {
            mapApiRef.current.focusOn(region.lat, region.lon);
            return;
        }

        // ✅ 4. Dernière solution → centrer sur Bamako (valeur par défaut)
        mapApiRef.current.focusOn(12.65, -7.99);
    };
    useEffect(() => {
        centerMapOnDistrict();
    }, [regionId, townId, locations]);

    const regionOptions = useMemo(
        () => (locations ?? []).map(r => ({ label: r.name, value: r.id })), [locations]
    );

    const townOptions = useMemo(() => {
        const r = locations?.find(x => x.id === regionId);
        return (r?.towns ?? []).map(t => ({ label: t.name, value: t.id }));
    }, [locations, regionId]);
    const districtOptions = useMemo(() => {
        const r = locations?.find(x => x.id === regionId);
        const t = r?.towns.find(x => x.id === townId);
        return (t?.districts ?? []).map(d => ({ label: d.name, value: d.id }));
    }, [locations, regionId, townId]);

    const missionOptions = useMemo(() =>
        missions.map(m => ({ label: m.name, value: m.id })),
        [missions]);

    const fields: IField[] = [
        {
            name: "title",
            label: "Titre de l'alerte",
            type: "text",
            required: true,
        },

        {
            name: "alert_type",
            label: "Type d’alerte",
            type: "select",
            required: true,
            options: [
                { label: "Nettoyage", value: "cleaning" },
                { label: "Surveillance", value: "surveillance" },
                { label: "Arrosage", value: "watering" },
                { label: "Urgence", value: "emergency" },
            ],
        },

        {
            name: "severity",
            label: "Sévérité",
            type: "select",
            required: true,
            options: [
                { label: "Critique", value: "critical" },
                { label: "Haute", value: "high" },
                { label: "Moyenne", value: "medium" },
                { label: "Faible", value: "low" },
            ],
        },

        {
            name: "message",
            label: "Message",
            type: "textarea",
            required: false,
        },

        // META: Région
        {
            name: "region_id",
            label: "Région",
            type: "select",
            required: true,
            options: regionOptions,
            onChange: (val: string) => {
                setRegionId(val);
                setTownId("");
            },
        },

        // META: Commune
        {
            name: "town_id",
            label: "Commune",
            type: "select",
            required: true,
            disabled: !regionId,
            options: townOptions,
            onChange: (val: string) => setTownId(val),
        },

        // META: Quartier
        {
            name: "district_id",
            label: "Quartier",
            type: "select",
            required: true,
            disabled: !townId,
            options: districtOptions,
        },

        // Robot (non obligatoire)
        {
            name: "robot_id",
            label: "Robot assigné",
            type: "select",
            required: false,
            options: robots.map(r => ({ label: r.name, value: r.id })),
        },
        {
            name: "mission_id",
            label: "Mission associée",
            type: "select",
            required: false,
            options: missionOptions,
        },

        // Confidence
        {
            name: "confidence",
            label: "Confiance (0–1)",
            type: "number",
            required: false,
            defaultValue: 1.0,
        },
    ];



    const SEVERITY_FR: Record<string, string> = {
        critical: "Critique",
        medium: "Moyenne",
        high: "Haute",
        low: "Petite",
    };
    const TYPE_FR: Record<string, string> = {
        watering: "Arrossage",
        cleaning: "Nettoyage",
        emergency: "Urgence",
        surveillance: "Surveillance",
    };

    const columns = useMemo(
        () => [
            {
                name: "Nom",
                selector: (row: any) => row.title,
                sortable: true,
                wrap: true,
            },
            {
                name: "Robot",
                selector: (row: any) => robotMap[row.robot_id] || "—"
            },
            // {
            //     name: "Mission",
            //     selector: (row: any) => missionMap[row.mission_id] || "—"
            // },
            {
                name: "Mission",
                cell: (row: any) => {
                    if (!row.mission_id) return "—";
                    return (
                        <a
                            href={`/missions/details/${row.mission_id}`}
                            style={{ color: "#0d6efd", textDecoration: "underline", cursor: "pointer" }}
                        >
                            {missionMap[row.mission_id] || `Mission #${row.mission_id}`}
                        </a>
                    );
                }
            },
            {
                name: "Type",
                selector: (row: any) => TYPE_FR[row.alert_type],
                sortable: true,
                wrap: true,
            },
            {
                name: "severity",
                selector: (row: any) => SEVERITY_FR[row.severity],
                sortable: true,
                wrap: true,
            },
            {
                name: "Message",
                selector: (row: any) => row.message,
                sortable: true,
                wrap: true,
            },
            {
                ignoreRowClick: true,
                allowOverflow: true,
                button: true,
                wrap: true,
                right: true,
                cell: (row: IAlert) => (
                    <div className="action-btn">
                        {/* {authUserPermissions.some((p: any) => p === 'AllowedToUpdateUser') && ( */}
                        <a
                            className="text-dark edit"
                            onClick={() => {
                                navigate(`/alerts/details/${row.id}`);
                            }}
                        >
                            <i className="ti ti-pencil fs-5"></i>
                        </a>
                        {/* )} */}

                    </div>
                ),
            },


        ],
        []
    );

    // Fonction générique qui construit un template selon le type d’alerte + géométrie
    function buildMissionTemplate(alertType: string, geometry: any) {
        // Trouver le template correspondant
        const template = alertTemplates[
            alertType + (alertType === "surveillance" ? "_patrol" :
                alertType === "cleaning" ? "_simple" :
                    alertType === "watering" ? "_area" :
                        alertType === "emergency" ? "_basic" :
                            "")
        ];

        if (!template) return null;
        if (!geometry?.features?.length) return template;

        const feature = geometry.features[0].geometry;

        // --- Point ---
        if (feature.type === "Point") {
            const [lon, lat] = feature.coordinates;
            template.environment = {
                mode: "point",
                point: { lat, lng: lon }
            };
        }

        // --- Trajet (LineString) ---
        if (feature.type === "LineString") {
            template.environment = {
                mode: "path",
                path: feature.coordinates.map(([lon, lat]: any) => ({ lat, lng: lon })),
            };
        }

        // --- Zone (Polygon) ---
        if (feature.type === "Polygon") {
            template.environment = {
                mode: "area",
                area: feature.coordinates[0].map(([lon, lat]: any) => ({ lat, lng: lon })),
            };
        }

        return template;
    }
    const handleCreateAlert = async (data: IAlertCreateAndUpdate): Promise<IResponse> => {
        try {
            const region = locations?.find(r => r.id === data.region_id);
            const town = region?.towns.find(t => t.id === data.town_id);
            const district = town?.districts.find(d => d.id === data.district_id);

            if (!district || district.lat == null || district.lon == null) {
                return { status: "Failed", message: "Ce quartier n’a pas de coordonnées GPS." };
            }

            let location = null;

            if (geometry?.features?.length) {
                const feature = geometry.features[0].geometry;

                if (feature.type === "Point") {
                    const [lon, lat] = feature.coordinates;
                    location = { lat, lon };
                } else if (feature.type === "LineString") {
                    const [lon, lat] = feature.coordinates[0];
                    location = { lat, lon };
                } else if (feature.type === "Polygon") {
                    const [lon, lat] = feature.coordinates[0][0];
                    location = { lat, lon };
                }
            }

            if (!location) {
                location = {
                    lat: district.lat,
                    lon: district.lon,
                };
            }

            const alertPayload = {
                alert_type: data.alert_type,
                severity: data.severity,
                message: data.message,
                title: data.title,
                location,
                confidence: data.confidence ?? 1.0,
                robot_id: data.robot_id || null,
                mission_template: buildMissionTemplate(data.alert_type, geometry),
                mission_id: data.mission_id || null,
            };

            const resp: any = await dispatch(
                createAlertAsync(alertPayload as unknown as IAlertCreateAndUpdate)
            );

            if (resp.meta.requestStatus === "fulfilled") {
                dispatch(fetchAlertsAsync());
                setToastrTitle("Succès 🎉");
                setToastrMessage("Alerte créée avec succès.");
                setToastrType("success");
                setShowToastr(true);
                setModalOpen(false);
                setGeometry(null);
                setDrawMode("point");
                return { status: "Success" };
            }

            return { status: "Failed", message: "Une erreur est survenue." };

        } catch (e) {
            return { status: "Failed", message: "Erreur interne." };
        }
    };
    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <div className="row">
                        <Breadcrumb data={{ icon: { icon: 'ti ti-home', link: '/' }, title: 'Liste des alerts', levels: [{ text: 'Alerts' }] }} />

                        <div className="col-lg-4 col-md-6 col-md-8 d-flex align-items-center justify-content-end">
                            <Button data={{
                                text: 'Ajouter',
                                type: "btn-primary", size: "",
                                dataBsTarget: '#alertModal',
                                dataBsToggle: "modal", icon: 'ti ti-plus'
                            }}
                                onClick={(e) => setModalOpen(true)}
                            />


                        </div>
                    </div>

                </div>
                {/* Filters */}
                {loading || !isReady ? (
                    <div className="spinner-center">
                        <Spinners sizeFromProps={5} />
                    </div>
                ) : (
                    <div className="card card-body mt-5">

                        <DataTable
                            columns={columns}
                            data={alerts}
                        />

                    </div>
                )}
            </div>
            <FormModal
                ref={formRef}
                title="Ajouter une nouvelle alerte"
                fields={fields}
                isOpen={isModalOpen}
                id="alertModal"
                onClose={() => setModalOpen(false)}
                onSubmit={(data) => handleCreateAlert(data)}
                renderExtra={
                    <div className="mt-3">
                        <div className="d-flex align-items-center gap-3 mb-2">
                            <label className="fw-semibold">Mode de dessin :</label>
                            <div className="btn-group">
                                <button
                                    type="button"
                                    className={`btn btn-sm ${drawMode === "area" ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => {
                                        setDrawMode("area");
                                        mapApiRef.current?.deleteNonPolygons?.();
                                        mapApiRef.current?.focusPolygonMode?.();
                                    }}>
                                    Zone (polygone)
                                </button>

                                <button
                                    type="button"
                                    className={`btn btn-sm ${drawMode === "path" ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => setDrawMode("path")}>
                                    Trajet (ligne)
                                </button>

                                <button
                                    type="button"
                                    className={`btn btn-sm ${drawMode === "point" ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => setDrawMode("point")}>
                                    Point
                                </button>
                            </div>
                        </div>

                        {/* ✅ La carte EXACTEMENT comme MissionMap */}
                        <MissionMap
                            ref={mapApiRef}
                            defaultMode={drawMode}
                            onGeometryChange={(geo) => setGeometry(geo)}
                            isOpen={isModalOpen}
                        />

                        <small className="text-muted d-block mt-2">
                            Dessinez un point, une ligne ou une zone pour définir les coordonnées de l’alerte.
                        </small>
                    </div>
                }
            />
            <Toastr
                title={toastrTitle}
                message={toastrMessage}
                type={toastrType}
                showToastr={showToastr}
            />
        </>
    );
};

export default Alerts;