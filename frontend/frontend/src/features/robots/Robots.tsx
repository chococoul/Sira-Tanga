
import React, { useEffect, useMemo, useState } from 'react';
import DataTable from 'react-data-table-component';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
    fetchRobotsAsync,
    selectFilteredRobots,
    selectError,
    setFilters,
    setSelectedRobot,
    toggleRobotSelection,
    selectSelectedRobotIds,
    startRobotMissionAsync,
    stopRobotMissionAsync,
    chargeRobotAsync,
    selectRobotStatus,
    createRobotAsync,
    deleteRobotAsync,
    updateRobotAsync,
} from './robotSlice';
import { usePaginationSettings } from '../../helpers/UsePaginationSettings';
import Breadcrumb from '../../helpers/Breadcrumb';
import Button from "../../shared/component/Button";
import Spinners from '../../helpers/Spinners';
import SearchBox from '../../helpers/SearchBox';
import { useFilterableList } from '../../shared/component/UserFilterableList';
import { IResponse, IRobot, IRobotCreate } from '../../type';
import FormModal from '../../shared/component/FormModal';
import ConfirmModal from '../../shared/component/ConfirmModal';
import Toastr from '../../shared/component/Toastr';
import { useNavigate } from 'react-router-dom';

const Robots: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const robots = useAppSelector(selectFilteredRobots);
    const status = useAppSelector(selectRobotStatus);
    const error = useAppSelector(selectError);
    const selectedIds = useAppSelector(selectSelectedRobotIds);
    const { paginationPerPage, paginationOptions, isPaginationEnabled } = usePaginationSettings(robots.length);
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
    // const [editRobotFields, setEditRobotFields] = useState<any[]>([]);
    useEffect(() => {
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

    const {
        filteredList: filteredRobots,
        searchTerm: filterText,
        setSearchTerm: handleSearchRobots,
        setFilteredData: handleFilteredDataChange
    } = useFilterableList<IRobot>(robots, ['name', 'longitude', 'battery_level', 'status', 'latitude', 'model']);


    const createRobotFields: any[] = [
        {
            name: "name",
            label: "Nom du robot",
            type: "text",
            required: true,

            validation: (value: string) => {
                if (!value || value.trim().length < 2) {
                    return "Le nom doit contenir au moins 2 caractères";
                }
                return true;
            }
        },
        {
            name: "model",
            label: "Modèle",
            type: "text",
            required: false,
        },
        {
            name: "battery_level",
            label: "Niveau de batterie initial",
            type: "number",
            min: 0,
            max: 100,
            required: true,
            defaultValue: 100,
            validation: (value: number) => {
                if (value < 0 || value > 100) {
                    return "La batterie doit être entre 0 et 100%";
                }
                return true;
            }
        },
        {
            name: "status",
            label: "Statut initial",
            type: "select",
            options: [
                { label: "Disponible", value: "idle" },
                { label: "En mission", value: "on_mission" },
                { label: "En charge", value: "charging" },
                { label: "Maintenance", value: "maintenance" },
                { label: "Erreur", value: "error" },
            ],
            isMulti: false,
            required: true,
        },
        {
            name: "latitude",
            label: "Latitude",
            type: "number",
            step: "any",
            required: true,
            defaultValue: 12.65,
            placeholder: "Ex: 12.65",
            validation: (value: number) => {
                if (value < -90 || value > 90) {
                    return "La latitude doit être entre -90 et 90";
                }
                return true;
            }
        },
        {
            name: "longitude",
            label: "Longitude",
            type: "number",
            step: "any",
            required: true,
            validation: (value: number) => {
                if (value < -180 || value > 180) {
                    return "La longitude doit être entre -180 et 180";
                }
                return true;
            }
        },
        {
            name: "capabilities",
            label: "Capacités",
            type: "select",
            options: [
                { label: "Nettoyage", value: "cleaning" },
                { label: "Surveillance", value: "surveillance" },
                { label: "Arrosage", value: "watering" },
                { label: "Collecte de déchets", value: "waste_collection" },
                { label: "Monitoring", value: "monitoring" },
                { label: "Transport", value: "transport" },
            ],
            isMulti: true,
            required: false,
        },
        {
            name: "tags",
            label: "Tags",
            type: "select",
            options: [
                { label: "Urbain", value: "urban" },
                { label: "Autonome", value: "autonomous" },
                { label: "Solaire", value: "solar" },
                { label: "Test", value: "test" },
                { label: "Production", value: "production" },
            ],
            isMulti: true,
            required: false,

        },
        // Remove the systems field from the form - let the backend handle defaults
        // OR create a simpler way to handle systems

    ];
    const editRobotFields: any[] = [
        {
            name: "name",
            label: "Nom du robot",
            type: "text",
            required: true,
        },
        {
            name: "model",
            label: "Modèle",
            type: "text",
            required: false,
        },
        {
            name: "battery_level",
            label: "Niveau de batterie",
            type: "number",
            min: 0,
            max: 100,
            required: true,
            validation: (value: number) => {
                if (value < 0 || value > 100) return "La batterie doit être entre 0 et 100%";
                return true;
            }
        },
        {
            name: "status",
            label: "Statut",
            type: "select",
            options: [
                { label: "Disponible", value: "idle" },
                { label: "En mission", value: "on_mission" },
                { label: "En charge", value: "charging" },
                { label: "Maintenance", value: "maintenance" },
                { label: "Erreur", value: "error" },
            ],
            isMulti: false,
            required: true,
        },
        {
            name: "latitude",
            label: "Latitude",
            type: "number",
            step: "any",
            required: true,
            validation: (value: number) => {
                if (value < -90 || value > 90) return "La latitude doit être entre -90 et 90";
                return true;
            }
        },
        {
            name: "longitude",
            label: "Longitude",
            type: "number",
            step: "any",
            required: true,
            validation: (value: number) => {
                if (value < -180 || value > 180) return "La longitude doit être entre -180 et 180";
                return true;
            }
        },
        {
            name: "capabilities",
            label: "Capacités",
            type: "select",
            options: [
                { label: "Nettoyage", value: "cleaning" },
                { label: "Surveillance", value: "surveillance" },
                { label: "Arrosage", value: "watering" },
                { label: "Collecte de déchets", value: "waste_collection" },
                { label: "Monitoring", value: "monitoring" },
                { label: "Transport", value: "transport" },
            ],
            isMulti: true,
            required: false,
        },
        {
            name: "tags",
            label: "Tags",
            type: "select",
            options: [
                { label: "Urbain", value: "urban" },
                { label: "Autonome", value: "autonomous" },
                { label: "Solaire", value: "solar" },
                { label: "Test", value: "test" },
                { label: "Production", value: "production" },
            ],
            isMulti: true,
            required: false,
        },
        {
            name: "last_maintenance",
            label: "Dernière maintenance",
            type: "date",
            required: true,
        },

    ];
    const handleCreateRobot = async (robotData: any): Promise<any> => {
        try {
            console.log('📝 Creating robot with raw form data:', robotData);

            // Parse and format the data according to RobotCreateDB model
            const parsedData: IRobotCreate = {
                name: robotData.name?.trim() || '',
                battery_level: Number(robotData.battery_level) || 100,
                status: (robotData.status as IRobot['status']) || 'idle',
                latitude: Number(robotData.latitude) || 12.65,
                longitude: Number(robotData.longitude) || -8.0,
                model: robotData.model?.trim() || "Sira-Tanga V1",
                capabilities: Array.isArray(robotData.capabilities)
                    ? robotData.capabilities
                    : (robotData.capabilities ? [robotData.capabilities] : ["cleaning", "surveillance", "watering"]),
                tags: Array.isArray(robotData.tags) ? robotData.tags : [],
                // Don't send systems - let backend use its defaults
                // OR send a properly formatted object if you want custom systems
            };

            console.log('📤 Sending to API (parsed):', parsedData);

            const resp = await dispatch(createRobotAsync(parsedData));

            if (resp.meta.requestStatus === 'fulfilled') {
                // Refresh the list
                dispatch(fetchRobotsAsync());

                // Close modal
                setModalOpen(false);

                // Success toastr
                setToastrTitle('Succès !');
                setToastrMessage(`Le robot "${parsedData.name}" a été créé avec succès.`);
                setToastrType('success');
                setShowToastr(true);

                return { status: 'Success' };
            } else {
                console.error('❌ Create failed:', resp);

                // TypeScript-safe error extraction
                const errorData = resp as any;
                const errorMessage = errorData.payload?.message ||
                    errorData.payload?.error?.message ||
                    errorData.error?.message ||
                    'Erreur lors de la création du robot.';

                // Show error toastr
                setToastrTitle('Erreur');
                setToastrMessage(errorMessage);
                setToastrType('error');
                setShowToastr(true);

                return {
                    status: 'Failed',
                    message: errorMessage
                };
            }
        } catch (error: any) {
            console.error('❌ Create error:', error);

            // Show error toastr
            setToastrTitle('Erreur');
            setToastrMessage(error.message || 'Une erreur inattendue est survenue.');
            setToastrType('error');
            setShowToastr(true);

            return {
                status: 'Failed',
                message: error.message || 'Une erreur inattendue est survenue.'
            };
        }
    };


    const handleEditRobot = async (formData: any): Promise<IResponse> => {
        try {
            if (!selectedRobot) {
                return { status: 'Failed', message: "Aucun robot sélectionné." };
            }

            // Normalisation des données pour PATCH
            const changes: any = {
                name: formData.name?.trim(),
                model: formData.model?.trim(),
                battery_level: formData.battery_level !== undefined ? Number(formData.battery_level) : undefined,
                status: formData.status,
                latitude: formData.latitude !== undefined ? Number(formData.latitude) : undefined,
                longitude: formData.longitude !== undefined ? Number(formData.longitude) : undefined,
                last_maintenance: formData.last_maintenance || undefined,
                // Multi-select: s'assurer d'un tableau de strings
                capabilities: Array.isArray(formData.capabilities) ? formData.capabilities : undefined,
                tags: Array.isArray(formData.tags) ? formData.tags : undefined,
                // systems : si tu ajoutes des sous-champs plus tard
                // systems: formData.systems || undefined,
            };
            Object.keys(changes).forEach((k) => changes[k] === undefined && delete changes[k]);

            const resp: any = await dispatch(updateRobotAsync({ id: selectedRobot.id, data: changes }));

            if (resp.meta.requestStatus === 'fulfilled') {

                const updated = resp.payload; // depends on your thunk’s return
                setSelectedRobot(updated);    // keep local selection in sync
                dispatch(fetchRobotsAsync());
                setEditModalOpen(false);

                setToastrTitle('Succès');
                setToastrMessage(`Le robot "${changes.name ?? selectedRobot.name}" a été modifié avec succès.`);
                setToastrType('success');
                setShowToastr(true);

                return { status: 'Success' };
            } else {
                const errorMessage =
                    resp.payload?.message ||
                    resp.payload?.error?.message ||
                    resp.error?.message ||
                    'Échec de la modification du robot.';

                setToastrTitle('Erreur');
                setToastrMessage(errorMessage);
                setToastrType('error');
                setShowToastr(true);

                return { status: 'Failed', message: errorMessage };
            }
        } catch (error: any) {
            setToastrTitle('Erreur');
            setToastrMessage(error.message || 'Une erreur inattendue est survenue.');
            setToastrType('error');
            setShowToastr(true);
            return { status: 'Failed', message: error.message || 'Une erreur inattendue est survenue.' };
        }
    };


    const handleFilterChange = (key: string, value: any) => {
        dispatch(setFilters({ [key]: value }));
    };

    const handleStartMission = (robotId: string) => {
        dispatch(startRobotMissionAsync(robotId));
    };

    const handleStopMission = (robotId: string) => {
        dispatch(stopRobotMissionAsync(robotId));
    };

    const handleCharge = (robotId: string) => {
        dispatch(chargeRobotAsync(robotId));
    };

    const openMissionPlanner = (robot: IRobot) => {
        setSelectedRobot(robot);
        // open ModalMissionPlanner = true
    };

    const openGeofenceEditor = (robot: IRobot) => {
        setSelectedRobot(robot);
        // open GeofenceModal = true
    };

    const simulateRoute = (id: string) => {
        // call /robots/:id/simulate or open preview modal
    };

    const rerouteMission = (id: string) => {
        // update current mission waypoints
    };

    const confirmEmergencyStop = (id: string) => {
        // open ConfirmModal + PIN
        // onConfirm: dispatch(emergencyStopAsync(id))
    };

    const runDiagnostics = (id: string) => {
        // dispatch(runDiagnosticsAsync(id))
    };

    const restartSubsystems = (id: string) => {
        // dispatch(restartSubsystemsAsync(id))
    };

    const createIncidentTicket = (robot: IRobot) => {
        // dispatch(createTicketAsync({ robotId: robot.id, ... }))
    };

    const openOtaModal = (robot: IRobot) => {
        setSelectedRobot(robot);
        // open OtaModal = true
    };

    const exportConfig = (id: string) => {
        // get config JSON, trigger file download
    };

    const importConfig = (id: string) => {
        // open file chooser -> dispatch(importConfigAsync(id, file))
    };

    const duplicateRobot = (id: string) => {
        // dispatch(duplicateRobotAsync(id))
    };

    const manageTags = (robot: IRobot) => {
        setSelectedRobot(robot);
        // open TagManagerModal = true
    };

    const openLiveLogs = (id: string) => {
        // open LogsModal with WebSocket/SSE
    };

    const downloadLogs = (id: string) => {
        // fetch logs and download
    };

    const replayLastMission = (id: string) => {
        // open MissionReplayModal
    };

    const centerOnMap = (id: string) => {
        // emit event to map panel to center on robot
    };

    const schedulePostChargeTask = (id: string) => {
        // open schedule modal to enqueue mission post-charge
    };

    const openMaintenanceScheduler = (robot: IRobot) => {
        setSelectedRobot(robot);
        // open MaintenanceSchedulerModal
    };

    const markMaintenanceDone = (id: string) => {
        // dispatch(updateRobotAsync({ id, data: { last_maintenance: new Date().toISOString().slice(0,10) }}))
    };

    const handlePauseMission = (id: string) => {
        // dispatch(pauseRobotMissionAsync(id))
    };


    // Put this near your return (or at top), memoized by selectedRobot:
    const initialEditData = React.useMemo(() => {
        if (!selectedRobot) return undefined;

        return {
            ...selectedRobot,
            // Normalize for <input type="date">
            last_maintenance:
                typeof selectedRobot.last_maintenance === 'string'
                    ? selectedRobot.last_maintenance.slice(0, 10) // "YYYY-MM-DD"
                    : '',

            // Ensure arrays for multi-selects
            capabilities: Array.isArray(selectedRobot.capabilities)
                ? selectedRobot.capabilities
                : [],

            tags: Array.isArray(selectedRobot.tags)
                ? selectedRobot.tags
                : [],
        };
    }, [selectedRobot]);


    // Put these above your component or in a small utils file.

    const statusToBadgeClass: Record<IRobot['status'], string> = {
        idle: 'text-bg-success',       // Disponible
        on_mission: 'text-bg-primary', // En mission
        charging: 'text-bg-warning',   // En charge
        maintenance: 'text-bg-secondary', // Maintenance
        error: 'text-bg-danger',       // Erreur
    };

    const statusToLabel: Record<IRobot['status'], string> = {
        idle: 'Disponible',
        on_mission: 'En mission',
        charging: 'En charge',
        maintenance: 'Maintenance',
        error: 'Erreur',
    };

    // Define columns for DataTable
    const columns = useMemo(
        () => [
            {
                name: (
                    <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedIds.length === robots.length && robots.length > 0}
                        onChange={(e) => {
                            if (e.target.checked) {
                                robots.forEach(robot => {
                                    if (!selectedIds.includes(robot.id)) {
                                        dispatch(toggleRobotSelection(robot.id));
                                    }
                                });
                            } else {
                                robots.forEach(robot => {
                                    if (selectedIds.includes(robot.id)) {
                                        dispatch(toggleRobotSelection(robot.id));
                                    }
                                });
                            }
                        }}
                    />
                ),
                cell: (row: any) => (
                    <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedIds.includes(row.id)}
                        onChange={() => dispatch(toggleRobotSelection(row.id))}
                    />
                ),
                width: '60px',
                center: true,
                sortable: false,
                wrap: true,
            },
            {
                name: 'Nom',
                selector: (row: any) => row.name,
                sortable: true,
                wrap: true,
                cell: (row: any) => (
                    <div
                        className="flex items-center cursor-pointer"
                        onClick={() => { setSelectedRobot(row) }}
                    >
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                            <span className="text-white font-bold">
                                {row.name.charAt(0)}
                            </span>
                        </div>
                        <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                                {row.name}
                            </div>
                            <div className="text-sm text-gray-500">
                                {row.model || 'Sira-Tanga V1'}
                            </div>
                        </div>
                    </div>
                ),
                grow: 2,
            },
            {
                name: 'Statut',
                selector: (row: any) => row.status,
                sortable: true,
                wrap: true,

                cell: (row: IRobot) => {
                    const badgeCls = statusToBadgeClass[row.status] ?? 'text-bg-light';
                    const label = statusToLabel[row.status] ?? row.status;
                    return (
                        <span className={`badge ${badgeCls}`}>
                            {label}
                        </span>
                    );
                },

                width: '140px',
            },
            {
                name: 'Batterie',
                selector: (row: any) => row.battery_level,
                sortable: true,
                wrap: true,
                cell: (row: any) => (
                    <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2.5 mr-3">
                            <div
                                className={`h-2.5 rounded-full ${row.battery_level > 70 ? 'bg-green-500' :
                                    row.battery_level > 30 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                style={{ width: `${row.battery_level}%` }}
                            ></div>
                        </div>
                        <span className={`text-sm font-medium ${row.battery_level > 70 ? 'text-green-600' :
                            row.battery_level > 30 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                            {row.battery_level}%
                        </span>
                    </div>
                ),
                width: '200px',
            },
            {
                name: 'Position',
                selector: (row: any) => `${row.latitude}, ${row.longitude}`,
                sortable: true,
                wrap: true,
                cell: (row: any) => (
                    <span className="text-sm text-gray-500">
                        {row.latitude.toFixed(4)}, {row.longitude.toFixed(4)}
                    </span>
                ),
                width: '180px',
            },
            {
                name: 'Actions',
                ignoreRowClick: true,
                allowOverflow: true,
                button: true,
                wrap: true,
                right: true,

                // cell: (row: IRobot) => (
                //     <div className="action-btn">
                //         {/* View button */}
                //         <a
                //             href="#"
                //             className="text-info view"
                //             onClick={(e) => {
                //                 e.preventDefault();
                //                 setSelectedRobot(row);
                //             }}
                //             title="Voir détails"
                //         >
                //             <i className="ti ti-eye fs-5"></i>
                //         </a>

                //         {/* Edit button */}
                //         <a
                //             href="javascript:void(0)"
                //             className="text-warning edit ms-1"
                //             data-bs-toggle="modal"
                //             data-bs-target="#editModal"
                //             onClick={(e) => {
                //                 e.preventDefault();
                //                 setSelectedRobot(row);
                //                 setEditModalOpen(true);
                //             }}
                //             title="Modifier"
                //         >
                //             <i className="ti ti-edit fs-5"></i>
                //         </a>

                //         {/* Mission control buttons */}
                //         {row.status === 'idle' && (
                //             <a
                //                 href="#"
                //                 className="text-success start ms-1"
                //                 onClick={(e) => {
                //                     e.preventDefault();
                //                     handleStartMission(row.id);
                //                 }}
                //                 title="Démarrer mission"
                //             >
                //                 <i className="ti ti-player-play fs-5"></i>
                //             </a>
                //         )}
                //         {row.status === 'on_mission' && (
                //             <a
                //                 href="#"
                //                 className="text-danger stop ms-1"
                //                 onClick={(e) => {
                //                     e.preventDefault();
                //                     handleStopMission(row.id);
                //                 }}
                //                 title="Arrêter mission"
                //             >
                //                 <i className="ti ti-player-stop fs-5"></i>
                //             </a>
                //         )}

                //         {/* Charge button */}
                //         {row.status !== 'charging' && (
                //             <a
                //                 href="#"
                //                 className="text-warning charge ms-1"
                //                 onClick={(e) => {
                //                     e.preventDefault();
                //                     handleCharge(row.id);
                //                 }}
                //                 title="Mettre en charge"
                //             >
                //                 <i className="ti ti-battery-charging fs-5"></i>
                //             </a>
                //         )}

                //         {/* More actions dropdown */}
                //         <div className="dropdown d-inline">
                //             <a
                //                 href="#"
                //                 className="text-secondary dropdown-toggle"
                //                 data-bs-toggle="dropdown"
                //                 onClick={(e) => e.preventDefault()}
                //                 title="Plus d'actions"
                //             >
                //                 <i className="ti ti-dots-vertical fs-5"></i>
                //             </a>
                //             <ul className="dropdown-menu">
                //                 <li>
                //                     <a
                //                         className="dropdown-item"
                //                         href="#"
                //                         onClick={(e) => {
                //                             e.preventDefault();
                //                             // Handle view location
                //                             console.log('View location for:', row.id);
                //                         }}
                //                     >
                //                         <i className="ti ti-map-pin me-2"></i>Voir position
                //                     </a>
                //                 </li>
                //                 <li>
                //                     <a
                //                         className="dropdown-item"
                //                         href="#"
                //                         onClick={(e) => {
                //                             e.preventDefault();
                //                             // Handle return to base
                //                             // You need to import and dispatch returnRobotToBaseAsync
                //                         }}
                //                     >
                //                         <i className="ti ti-home me-2"></i>Retour à la base
                //                     </a>
                //                 </li>
                //                 <li><hr className="dropdown-divider" /></li>
                //                 <li>
                //                     <a
                //                         className="dropdown-item text-danger"
                //                         href="#"
                //                         onClick={(e) => {
                //                             e.preventDefault();
                //                             setSelectedRobot(row);
                //                             setDeleteModalOpen(true);
                //                         }}
                //                     >
                //                         <i className="ti ti-trash me-2"></i>Supprimer
                //                     </a>
                //                 </li>
                //             </ul>
                //         </div>
                //     </div>
                // ),

                cell: (row: IRobot) => {
                    const isIdle = row.status === 'idle';
                    const isOnMission = row.status === 'on_mission';
                    const isCharging = row.status === 'charging';
                    const isMaint = row.status === 'maintenance';
                    const isError = row.status === 'error';

                    return (
                        <div className="action-btn d-flex align-items-center gap-1 data-table-actions">
                            {/* Quick view */}
                            <a
                                href="#"
                                className="text-info"
                                title="Voir détails"
                                onClick={(e) => { e.preventDefault(); setSelectedRobot(row); }}
                            >
                                <i className="ti ti-eye fs-5" />
                            </a>

                            {/* Edit */}
                            <a
                                href="#"
                                className="text-warning"
                                title="Modifier"
                                onClick={(e) => {
                                    e.preventDefault();
                                    setSelectedRobot(row);
                                    setEditModalOpen(true);
                                }}
                            >
                                <i className="ti ti-edit fs-5" />
                            </a>

                            {/* Status-aware quick actions */}
                            {isIdle && (
                                <>
                                    <a
                                        href="#"
                                        className="text-success"
                                        title="Démarrer mission"
                                        onClick={(e) => { e.preventDefault(); handleStartMission(row.id); }}
                                    >
                                        <i className="ti ti-player-play fs-5" />
                                    </a>
                                    <a
                                        href="#"
                                        className="text-warning"
                                        title="Aller à la station de charge"
                                        onClick={(e) => { e.preventDefault(); handleCharge(row.id); }}
                                    >
                                        <i className="ti ti-battery-charging fs-5" />
                                    </a>
                                </>
                            )}

                            {isOnMission && (
                                <>
                                    <a
                                        href="#"
                                        className="text-danger"
                                        title="Arrêter mission"
                                        onClick={(e) => { e.preventDefault(); handleStopMission(row.id); }}
                                    >
                                        <i className="ti ti-player-stop fs-5" />
                                    </a>
                                    <a
                                        href="#"
                                        className="text-warning"
                                        title="Mettre en pause (exemple)"
                                        onClick={(e) => { e.preventDefault(); handlePauseMission(row.id); }}
                                    >
                                        <i className="ti ti-player-pause fs-5" />
                                    </a>
                                </>
                            )}

                            {/* More actions: dropdown */}
                            <div className="dropdown d-inline">
                                <a
                                    href="#"
                                    className="text-secondary dropdown-toggle"
                                    data-bs-toggle="dropdown"
                                    onClick={(e) => e.preventDefault()}
                                    title="Plus d'actions"
                                >
                                    <i className="ti ti-dots-vertical fs-5" />
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    {/* Navigation / Mission */}
                                    {isIdle && (
                                        <>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); openMissionPlanner(row); }}>
                                                    <i className="ti ti-route me-2" /> Planifier une mission…
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); openGeofenceEditor(row); }}>
                                                    <i className="ti ti-fence me-2" /> Gérer géo‑clôtures
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); simulateRoute(row.id); }}>
                                                    <i className="ti ti-map me-2" /> Simuler l’itinéraire
                                                </a>
                                            </li>
                                        </>
                                    )}

                                    {isOnMission && (
                                        <>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); rerouteMission(row.id); }}>
                                                    <i className="ti ti-arrows-exchange-2 me-2" /> Rerouter
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item text-danger" href="#" onClick={(e) => { e.preventDefault(); confirmEmergencyStop(row.id); }}>
                                                    <i className="ti ti-alert-triangle me-2" /> Arrêt d’urgence
                                                </a>
                                            </li>
                                        </>
                                    )}

                                    {isCharging && (
                                        <li>
                                            <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); schedulePostChargeTask(row.id); }}>
                                                <i className="ti ti-calendar-time me-2" /> Planifier après charge
                                            </a>
                                        </li>
                                    )}

                                    {isMaint && (
                                        <>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); openMaintenanceScheduler(row); }}>
                                                    <i className="ti ti-tools me-2" /> Planifier maintenance
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); markMaintenanceDone(row.id); }}>
                                                    <i className="ti ti-circle-check me-2" /> Marquer maintenance effectuée
                                                </a>
                                            </li>
                                        </>
                                    )}

                                    {isError && (
                                        <>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); runDiagnostics(row.id); }}>
                                                    <i className="ti ti-stethoscope me-2" /> Diagnostiquer
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); restartSubsystems(row.id); }}>
                                                    <i className="ti ti-rotate-clockwise me-2" /> Redémarrer systèmes
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); createIncidentTicket(row); }}>
                                                    <i className="ti ti-ticket me-2" /> Créer un ticket
                                                </a>
                                            </li>
                                        </>
                                    )}

                                    <li><hr className="dropdown-divider" /></li>

                                    {/* Firmware / Config */}
                                    <li>
                                        <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); openOtaModal(row); }}>
                                            <i className="ti ti-cloud-upload me-2" /> Mettre à jour firmware (OTA)
                                        </a>
                                    </li>
                                    <li className="dropend">
                                        <a className="dropdown-item dropdown-toggle" href="#" data-bs-toggle="dropdown" onClick={(e) => e.preventDefault()}>
                                            <i className="ti ti-settings me-2" /> Configuration
                                        </a>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); exportConfig(row.id); }}>
                                                    <i className="ti ti-download me-2" /> Exporter la configuration
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); importConfig(row.id); }}>
                                                    <i className="ti ti-upload me-2" /> Importer une configuration
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); duplicateRobot(row.id); }}>
                                                    <i className="ti ti-copy me-2" /> Dupliquer le robot
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); manageTags(row); }}>
                                                    <i className="ti ti-tags me-2" /> Gérer tags / capacités
                                                </a>
                                            </li>
                                        </ul>
                                    </li>

                                    {/* Telemetry / Logs */}
                                    <li className="dropend">
                                        <a className="dropdown-item dropdown-toggle" href="#" data-bs-toggle="dropdown" onClick={(e) => e.preventDefault()}>
                                            <i className="ti ti-activity me-2" /> Télémétrie & Logs
                                        </a>
                                        <ul className="dropdown-menu">
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); openLiveLogs(row.id); }}>
                                                    <i className="ti ti-wave-sine me-2" /> Logs temps réel
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); downloadLogs(row.id); }}>
                                                    <i className="ti ti-file-download me-2" /> Télécharger logs
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); replayLastMission(row.id); }}>
                                                    <i className="ti ti-player-record me-2" /> Rejouer mission
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); centerOnMap(row.id); }}>
                                                    <i className="ti ti-map-pin me-2" /> Afficher sur carte
                                                </a>
                                            </li>
                                        </ul>
                                    </li>

                                    <li><hr className="dropdown-divider" /></li>

                                    {/* Dangerous actions */}
                                    <li>
                                        <a className="dropdown-item text-danger" href="#" onClick={(e) => { e.preventDefault(); confirmEmergencyStop(row.id); }}>
                                            <i className="ti ti-alert-octagon me-2" /> Arrêt d’urgence
                                        </a>
                                    </li>
                                    <li>
                                        <a className="dropdown-item text-danger" href="#" onClick={(e) => { e.preventDefault(); setSelectedRobot(row); setDeleteModalOpen(true); }}>
                                            <i className="ti ti-trash me-2" /> Supprimer
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    );
                },

            },
        ],
        [dispatch, robots, selectedIds, handleStartMission, handleStopMission, handleCharge]
    );

    // Custom styles for DataTable
    // const customStyles = {
    //     headCells: {
    //         style: {
    //             backgroundColor: '#f9fafb',
    //             fontWeight: '600',
    //             fontSize: '0.75rem',
    //             textTransform: 'uppercase',
    //             color: '#6b7280',
    //             paddingTop: '0.75rem',
    //             paddingBottom: '0.75rem',
    //             paddingLeft: '1.5rem',
    //             paddingRight: '1.5rem',
    //         },
    //     },
    //     cells: {
    //         style: {
    //             paddingTop: '1rem',
    //             paddingBottom: '1rem',
    //             paddingLeft: '1.5rem',
    //             paddingRight: '1.5rem',
    //         },
    //     },
    //     rows: {
    //         style: {
    //             '&:hover': {
    //                 backgroundColor: '#f9fafb',
    //             },
    //         },
    //         selectedHighlightStyle: {
    //             backgroundColor: '#eff6ff',
    //         },
    //     },
    // };

    // Handle row selection
    const handleRowSelected = useMemo(() => ({
        onSelectedRowsChange: ({ selectedRows }: { selectedRows: any[] }) => {
            selectedRows.forEach(row => {
                if (!selectedIds.includes(row.id)) {
                    dispatch(toggleRobotSelection(row.id));
                }
            });

            // Find rows that were deselected
            const selectedRowIds = selectedRows.map(row => row.id);
            const deselectedIds = selectedIds.filter((id: string) => !selectedRowIds.includes(id));
            deselectedIds.forEach(id => {
                dispatch(toggleRobotSelection(id));
            });
        },
        selectedRowIds: selectedIds,
    }), [dispatch, selectedIds]);
    const handleCancel = () => {
        setDeleteModalOpen(false);
    };

    const handleDeleteRobot = async (robotDataId: string): Promise<IResponse> => {
        try {

            const resp = await dispatch(deleteRobotAsync(robotDataId));
            if (resp.meta.requestStatus === 'fulfilled') {
                dispatch(fetchRobotsAsync());
                setDeleteModalOpen(false)
                // message de confirmation en cas de succès
                setToastrTitle('Succès!!!');
                setToastrMessage('Le robot a été supprimé avec succès.');
                setToastrType('success');
                setShowToastr(true);
                return { status: 'Success' };
            } else {
                return { status: 'Failed', message: 'Erreur lors de cette opération. Veuillez réessayer!!!' };
            }

        } catch (error) {
            return { status: 'Failed', message: 'Une erreur inattendue est survenue.' };
        }
    };


    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <div className="row">
                        <Breadcrumb data={{ icon: { icon: 'ti ti-home', link: '/' }, title: 'Liste des robots', levels: [{ text: 'Robots' }] }} />

                        <div className="col-lg-4 col-md-6 col-md-8 d-flex align-items-center justify-content-end">
                            <Button data={{
                                text: 'Ajouter',
                                type: "btn-primary", size: "",
                                dataBsTarget: '#robotModal',
                                dataBsToggle: "modal", icon: 'ti ti-plus'
                            }}
                                onClick={(e) => setModalOpen(true)}
                            />


                        </div>
                    </div>

                </div>
                {/* Filters */}
                {loading ? (
                    <div className="spinner-center">
                        <Spinners sizeFromProps={5} />
                    </div>
                ) : (
                    <div className="card card-body mt-5">

                        <SearchBox filterText={filterText} onSearch={handleSearchRobots} placeholder="Rechercher un robot..." />
                        {/* DataTable */}
                        <DataTable
                            columns={columns}
                            data={filteredRobots!}
                            striped={true}
                            pagination={isPaginationEnabled}
                            paginationPerPage={paginationPerPage}
                            paginationRowsPerPageOptions={paginationOptions}
                            className="datatable_overflow"

                        />
                    </div>
                )}
            </div>
            <FormModal
                title="Ajouter un nouveau robot"
                fields={createRobotFields}
                isOpen={isModalOpen}
                id="robotModal"
                onClose={() => setModalOpen(false)}
                onSubmit={(data) => handleCreateRobot(data as IRobotCreate)}
            />


            <FormModal
                // key={selectedRobot?.id}  // 👈 ensures the form remounts for each robot
                title={`Modifier un robot : ${selectedRobot?.name}`}
                fields={editRobotFields}
                isOpen={isEditModalOpen}
                id="editModal"
                onClose={() => {
                    setEditModalOpen(false);
                }}
                onSubmit={(data) => handleEditRobot(data)}
                initialData={initialEditData}
            />


            <ConfirmModal
                title="Confirmation"
                message={`Êtes-vous sûr de vouloir supprimer ce client: ${selectedRobot?.name}`}
                isOpen={isDeleteModalOpen}
                id="deleteRobotModal"
                onConfirm={() => handleDeleteRobot(selectedRobot?.id!)}
                onCancel={handleCancel}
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

export default Robots;