
import React, { useEffect, useMemo, useRef, useState } from 'react';
import DataTable from 'react-data-table-component';
import { useAppDispatch, useAppSelector } from '../../app/hooks';

import { usePaginationSettings } from '../../helpers/UsePaginationSettings';
import Breadcrumb from '../../helpers/Breadcrumb';
import Button from "../../shared/component/Button";
import Spinners from '../../helpers/Spinners';
import SearchBox from '../../helpers/SearchBox';
import { useFilterableList } from '../../shared/component/UserFilterableList';
// import { IField, IMission, IMissionCreate, IResponse, IRobot, IRobotCreate } from '../../type';
import FormModal from '../../shared/component/FormModal';
import ConfirmModal from '../../shared/component/ConfirmModal';
import Toastr from '../../shared/component/Toastr';
import { useNavigate } from 'react-router-dom';
import { cancelMissionAsync, completeMissionAsync, createMissionAsync, fetchMissionsAsync, selectMissionList, selectMissionStatus, startMissionAsync } from './missionSlice';
import { selectFilteredRobots, fetchRobotsAsync } from '../robots/robotSlice';
import { getLocationsAsync, selectLocationList } from '../locations/locationSlice';
// import type { IRegion } from '../../type';
import MissionMap from '../../shared/component/MissionMap';


const missionTemplates: Record<string, any> = {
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


const Missions: React.FC = () => {
    const mapApiRef = useRef<any>(null);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const formRef = useRef<any>(null);
    const missions = useAppSelector(selectMissionList);
    const robots = useAppSelector(selectFilteredRobots);
    const status = useAppSelector(selectMissionStatus);
    const locations = useAppSelector(selectLocationList) as IRegion[];
    const [regionId, setRegionId] = useState<string>("");
    const [townId, setTownId] = useState<string>("");
    const { paginationPerPage, paginationOptions, isPaginationEnabled } = usePaginationSettings(missions?.length);
    const [loading, setLoading] = useState<boolean>(true);
    const [isModalOpen, setModalOpen] = useState<boolean>(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
    const [showToastr, setShowToastr] = useState<boolean>(false);
    const [toastrTitle, setToastrTitle] = useState<string>("");
    const [toastrMessage, setToastrMessage] = useState<string>("");
    const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');
    const [selectedRobot, setSelectedRobot] = useState<IRobot>();
    // Add these state variables
    const [isEditModalOpen, setEditModalOpen] = useState<boolean>(false);
    const [editingRobot, setEditingRobot] = useState<IRobot | null>(null);
    const MIN_BATTERY_TO_START = 30; // Minimum battery level to start a mission
    const [missionTemplate, setMissionTemplate] = useState("");

    const [drawMode, setDrawMode] = useState<"area" | "path" | "point">("area");
    const [geometry, setGeometry] = useState<any | null>(null);


    const centerMapOnDistrict = () => {
        if (!regionId || !townId) return;

        const region = locations?.find(r => r.id === regionId);
        const town = region?.towns.find(t => t.id === townId);

        // On récupère la valeur sélectionnée dans le formulaire
        const districtId = formRef.current?.getFieldValue("district_id");

        const district = town?.districts.find(d => d.id === districtId);

        if (district && district.lat && district.lon) {
            // ✅ Appel direct de MissionMap
            mapApiRef.current?.focusOn(district.lat, district.lon);
        }
    };

    useEffect(() => {
        dispatch(fetchMissionsAsync());
        dispatch(getLocationsAsync());
        dispatch(fetchRobotsAsync());
    }, [dispatch]);

    useEffect(() => {
        const ready =
            status === "success" &&
            Array.isArray(missions) &&
            Array.isArray(robots) &&
            Array.isArray(locations);

        if (ready) {
            setLoading(false);
        }
    }, [status, missions, robots, locations]);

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

    const fields: IField[] = [
        {
            name: "region_id",
            label: "Région",
            type: "select",
            required: true,
            options: regionOptions,
            onChange: (val: string) => { setRegionId(val); setTownId(""); },
        },
        {
            name: "town_id",
            label: "Commune",
            type: "select",
            required: true,
            options: townOptions,
            disabled: !regionId,
            onChange: (val: string) => setTownId(val),
        },
        {
            name: "district_id",
            label: "Quartier",
            type: "select",
            required: true,
            options: districtOptions,
            disabled: !townId,
        },

        { name: "name", label: "Nom", type: "text", required: true },

        {
            name: "mission_type",
            label: "Type de mission",
            type: "select",
            options: [
                { label: "Nettoyage", value: "cleaning" },
                { label: "Surveillance", value: "surveillance" },
                { label: "Arrosage", value: "watering" },
                { label: "Urgence", value: "emergency" },
            ],
            required: true,
        },

        {
            name: "priority",
            label: "Priorité",
            type: "select",
            options: [
                { label: "Basse", value: "low" },
                { label: "Moyenne", value: "medium" },
                { label: "Haute", value: "high" },
                { label: "Urgente", value: "urgent" },
            ],
            required: true,
        },

        {
            name: "robot_id",
            label: "Robot assigné",
            type: "select",
            options: (robots ?? []).map((r) => ({ label: r.name, value: r.id })),
            required: false,
        },

        { name: "scheduled_for", label: "Programmé pour", type: "date", required: true },
        { name: "estimated_duration", label: "Durée estimée (min)", type: "number", required: true },

        {
            name: "mission_template",
            label: "Modèle de mission",
            type: "select",
            options: [
                { label: "Nettoyage simple", value: "cleaning_simple" },
                { label: "Surveillance patrouille", value: "surveillance_patrol" },
                { label: "Arrosage zone", value: "watering_area" },
                { label: "Intervention d'urgence", value: "emergency_basic" }
            ],
            onChange: (v: string) => setMissionTemplate(v)
        }
        ,
        { name: "description", label: "Description", type: "textarea", required: false },
    ];


    useEffect(() => {
        if (missionTemplate && missionTemplates[missionTemplate]) {
            formRef.current?.setFieldValue(
                "mission_data",
                JSON.stringify(missionTemplates[missionTemplate], null, 2)
            );
        }
        if (missionTemplate === "watering_area") {
            setDrawMode("area");
            // Nettoyer point/ligne et activer polygone
            mapApiRef.current?.deleteNonPolygons?.();
            mapApiRef.current?.focusPolygonMode?.();
        }
    }, [missionTemplate]);

    useEffect(() => {
        centerMapOnDistrict();
    }, [regionId, townId, locations]);

    const STATUS_FR: Record<string, string> = {
        pending: "En attente",
        in_progress: "En cours",
        completed: "Terminé",
        cancelled: "Annulé",
    };

    const PRIORITY_FR: Record<string, string> = {
        urgent: "Urgente",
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

    const handleStartMission = async (missionId: string) => {
        try {
            await dispatch(startMissionAsync(missionId)).unwrap();

            setToastrTitle("Succès");
            setToastrMessage("Mission démarrée avec succès !");
            setToastrType("success");
            setShowToastr(true);

            await dispatch(fetchMissionsAsync());
            dispatch(fetchRobotsAsync());

            setTimeout(() => {
                setShowToastr(false);
                setToastrTitle("");
                setToastrMessage("");
                setToastrType("");
            }, 2500);

        } catch (error) {
            setToastrTitle("Erreur");
            setToastrMessage("Impossible de démarrer la mission.");
            setToastrType("error");
            setShowToastr(true);
        }
    };

    const handleCompleteMission = async (missionId: string) => {
        try {
            await dispatch(completeMissionAsync(missionId)).unwrap();

            setToastrTitle("Succès");
            setToastrMessage("Mission terminée avec succès.");
            setToastrType("success");
            setShowToastr(true);

            await dispatch(fetchMissionsAsync());
            dispatch(fetchRobotsAsync());

            setTimeout(() => {
                setShowToastr(false);
                setToastrTitle("");
                setToastrMessage("");
                setToastrType("");
            }, 2500);

        } catch (error) {
            setToastrTitle("Erreur");
            setToastrMessage("Impossible de terminer la mission.");
            setToastrType("error");
            setShowToastr(true);
        }
    };

    const handleCancelMission = async (missionId: string) => {
        try {
            await dispatch(cancelMissionAsync(missionId)).unwrap();

            setToastrTitle("Info");
            setToastrMessage("Mission annulée.");
            setToastrType("info");
            setShowToastr(true);

            await dispatch(fetchMissionsAsync());
            dispatch(fetchRobotsAsync());

            setTimeout(() => {
                setShowToastr(false);
                setToastrTitle("");
                setToastrMessage("");
                setToastrType("");
            }, 2500);

        } catch (error) {
            setToastrTitle("Erreur");
            setToastrMessage("Impossible d’annuler la mission.");
            setToastrType("error");
            setShowToastr(true);
        }
    };
    const columns = useMemo(
        () => [
            {
                name: "Nom",
                selector: (row: any) => row.name,
                sortable: true,
                wrap: true,
            },
            {
                name: "Type",
                selector: (row: any) => TYPE_FR[row.mission_type],
                sortable: true,
                wrap: true,
            },
            {
                name: "Statut",
                selector: (row: any) => STATUS_FR[row.status],
                sortable: true,
                wrap: true,
            },
            {
                name: "Statut de priorité",
                selector: (row: any) => PRIORITY_FR[row.priority],
                sortable: true,
                wrap: true,
            },

            {
                ignoreRowClick: true,
                allowOverflow: true,
                button: true,
                wrap: true,
                right: true,
                cell: (row: IMission) => (
                    <div className="action-btn">
                        {/* {authUserPermissions.some((p: any) => p === 'AllowedToUpdateUser') && ( */}
                        <a
                            className="text-dark edit"
                            onClick={() => {
                                navigate(`/missions/details/${row.id}`);
                            }}
                        >
                            <i className="ti ti-pencil fs-5"></i>
                        </a>
                        {/* )} */}


                        {(row.status === null || row.status === "pending") && (
                            <a
                                className="text-success"
                                title="Démarrer la mission"
                                onClick={() => handleStartMission(row.id)}
                            >
                                <i className="ti ti-player-play fs-5"></i>
                            </a>
                        )}

                        {row.status === "in_progress" && (
                            <a
                                className="text-primary"
                                title="Terminer la mission"
                                onClick={() => handleCompleteMission(row.id)}
                            >
                                <i className="ti ti-check fs-5"></i>
                            </a>
                        )}

                        {row.status !== "completed" && row.status !== "cancelled" && (
                            <a
                                className="text-danger"
                                title="Annuler la mission"
                                onClick={() => handleCancelMission(row.id)}
                            >
                                <i className="ti ti-x fs-5"></i>
                            </a>
                        )}

                    </div>
                ),
            },
        ],
        []
    );


    const geometryToMissionData = (geo: any, type: IMissionCreate["mission_type"]) => {
        if (!geo?.features?.length) return null;
        const feature = geo.features[0];

        if (feature.geometry.type === "Polygon") {
            return {
                version: 1,
                intent: { task: type },
                environment: {
                    mode: "area",
                    area: feature.geometry.coordinates[0].map(([lng, lat]: [number, number]) => ({ lat, lng }))
                }
            };
        }

        if (feature.geometry.type === "LineString") {
            return {
                version: 1,
                intent: { task: type },
                environment: {
                    mode: "path",
                    path: feature.geometry.coordinates.map(([lng, lat]: [number, number]) => ({ lat, lng }))
                }
            };
        }

        if (feature.geometry.type === "Point") {
            return {
                version: 1,
                intent: { task: type },
                environment: {
                    mode: "point",
                    point: {
                        lat: feature.geometry.coordinates[1],
                        lng: feature.geometry.coordinates[0]
                    }
                }
            };
        }

        return null;
    };

    const handleCreateMission = async (missionData: IMissionCreate): Promise<IResponse> => {
        try {
            // 1) Date -> ISO
            if (missionData.scheduled_for && typeof missionData.scheduled_for === "string") {
                missionData.scheduled_for = new Date(missionData.scheduled_for).toISOString();
            }

            if (!missionData.region_id || !missionData.town_id || !missionData.district_id) {
                return { status: "Failed", message: "Veuillez sélectionner Région, Commune et Quartier." };
            }

            // S'assurer que la durée est bien un nombre
            if (typeof missionData.estimated_duration === "string") {
                const parsed = parseInt(missionData.estimated_duration, 10);
                missionData.estimated_duration = Number.isFinite(parsed) ? parsed : 0; // ou 60 par défaut
            }

            // 2) If user drew a geometry -> generate mission_data from map (takes priority)
            if (geometry) {
                const md = geometryToMissionData(geometry, missionData.mission_type);
                if (md) missionData.mission_data = md;
            } else {
                // 3) Else try to parse any mission_data from a textarea (if present)
                if (typeof missionData.mission_data === "string" && missionData.mission_data.trim() !== "") {
                    try {
                        missionData.mission_data = JSON.parse(missionData.mission_data);
                    } catch {
                        return { status: "Failed", message: "JSON invalide dans mission_data" };
                    }
                }
                // 4) Ensure minimum autonomous fields if object
                if (typeof missionData.mission_data === "object" && missionData.mission_data) {
                    if (!missionData.mission_data.version) missionData.mission_data.version = 1;
                    missionData.mission_data.intent = missionData.mission_data.intent || {};
                    missionData.mission_data.intent.task = missionData.mission_type;
                }
            }

            if (missionTemplate === "watering_area") {
                const hasPolygon = geometry?.features?.[0]?.geometry?.type === "Polygon";
                if (!hasPolygon) {
                    setToastrTitle("Zone requise");
                    setToastrMessage("Dessinez un polygone pour l’arrosage.");
                    setToastrType("warning");
                    setShowToastr(true);
                    return { status: "Failed", message: "Polygon missing" };
                }
            }
            const resp: any = await dispatch(createMissionAsync(missionData));
            if (resp.meta.requestStatus === "fulfilled") {
                dispatch(fetchMissionsAsync());
                setToastrTitle("Succès !!!");
                setToastrMessage("La nouvelle mission a été créée avec succès.");
                setToastrType("success");
                setShowToastr(true);
                setModalOpen(false);

                setDrawMode("area");

                // ✅ Auto-fermeture du toast après 2.5 secondes
                setTimeout(() => {
                    setShowToastr(false);
                    setToastrTitle("");
                    setToastrMessage("");
                    setToastrType("");
                }, 2500);

                // reset geometry for next creation
                setGeometry(null);
                setDrawMode("area");

                return { status: "Success" };
            }
            return { status: "Failed", message: "Erreur lors de la création. Veuillez réessayer." };
        } catch {
            return { status: "Failed", message: "Une erreur inattendue est survenue." };
        }
    };

    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <div className="row">
                        <Breadcrumb data={{ icon: { icon: 'ti ti-home', link: '/' }, title: 'Liste des missions', levels: [{ text: 'Missions' }] }} />

                        <div className="col-lg-4 col-md-6 col-md-8 d-flex align-items-center justify-content-end">
                            <Button data={{
                                text: 'Ajouter',
                                type: "btn-primary", size: "",
                                dataBsTarget: '#missionModal',
                                dataBsToggle: "modal", icon: 'ti ti-plus'
                            }}
                                onClick={(e) => setModalOpen(true)}
                            />
                        </div>
                    </div>

                </div>
                {/* Filters */}
                {(!missions || !robots || !locations) ? (
                    <div className="spinner-center">
                        <Spinners sizeFromProps={5} />
                    </div>
                ) : (
                    <div className="card card-body mt-5">

                        <DataTable
                            columns={columns}
                            data={missions}
                        />

                    </div>
                )}
            </div>
            <FormModal
                //    ref ={formRef}
                title="Ajouter une nouvelle mission"
                fields={fields}
                isOpen={isModalOpen}
                id="missionModal"
                onClose={() => setModalOpen(false)}
                onSubmit={(data) => handleCreateMission(data)}
                renderExtra={
                    <div className="mt-3">
                        <div className="d-flex align-items-center gap-3 mb-2">
                            <label className="fw-semibold">Mode de dessin :</label>
                            <div className="btn-group" role="group" aria-label="Draw mode">
                                <button
                                    type="button"
                                    className={`btn btn-sm ${drawMode === "area" ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => {
                                        setDrawMode("area");
                                        mapApiRef.current?.deleteNonPolygons?.();
                                        mapApiRef.current?.focusPolygonMode?.();
                                    }}
                                >
                                    Zone (polygone)
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm ${drawMode === "path" ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => setDrawMode("path")}
                                >
                                    Trajet (ligne)
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm ${drawMode === "point" ? "btn-primary" : "btn-outline-primary"}`}
                                    onClick={() => setDrawMode("point")}
                                >
                                    Point
                                </button>
                            </div>
                        </div>

                        <MissionMap
                            ref={mapApiRef}
                            defaultMode={drawMode}
                            onGeometryChange={(geo) => setGeometry(geo)}
                            isOpen={isModalOpen}   // <<< CRITIQUE
                        />


                        <small className="text-muted d-block mt-2">
                            Dessinez la zone, le trajet, ou le point de mission. Si vous dessinez ici, ces coordonnées seront utilisées pour <code>mission_data.environment</code>.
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

export default Missions;
// ========================= MissionMap.tsx ========================= //

