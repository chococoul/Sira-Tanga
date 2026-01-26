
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
    const [editRobotFields, setEditRobotFields] = useState<any[]>([]);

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

    // In your component
    const [createRobotFields, setCreateRobotFields] = useState<any[]>([]);

    // Load form fields
    // Update the form fields setup
    useEffect(() => {
        // Create robot fields based on IRobotCreate DTO
        const createFields: any[] = [
            {
                name: "name",
                label: "Nom du robot",
                type: "text",
                required: true,
                placeholder: "Ex: Sira-001",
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
                placeholder: "Ex: Sira-Tanga V1",
                defaultValue: "Sira-Tanga V1"
            },
            {
                name: "battery_level",
                label: "Niveau de batterie initial",
                type: "number",
                min: 0,
                max: 100,
                required: true,
                defaultValue: 100,
                placeholder: "0-100%",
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
                defaultValue: "idle"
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
                defaultValue: -8.0,
                placeholder: "Ex: -8.0",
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
                type: "creatable-select",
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
                placeholder: "Sélectionnez ou ajoutez des capacités...",
                isClearable: true,
                defaultValue: ["cleaning", "surveillance", "watering"]
            },
            {
                name: "tags",
                label: "Tags",
                type: "creatable-select",
                options: [
                    { label: "Urbain", value: "urban" },
                    { label: "Autonome", value: "autonomous" },
                    { label: "Solaire", value: "solar" },
                    { label: "Test", value: "test" },
                    { label: "Production", value: "production" },
                ],
                isMulti: true,
                required: false,
                placeholder: "Ajoutez des tags...",
                isClearable: true
            },
            // In your useEffect where you set form fields:
            {
                name: "systems",
                label: "Systèmes",
                type: "object-input", // You might need a custom component
                fields: [
                    { name: "cleaning", label: "Nettoyage", type: "select", options: ["operational", "warning", "error"], defaultValue: "operational" },
                    { name: "navigation", label: "Navigation", type: "select", options: ["operational", "warning", "error"], defaultValue: "operational" },
                    { name: "communication", label: "Communication", type: "select", options: ["operational", "warning", "error"], defaultValue: "operational" },
                    { name: "sensors", label: "Capteurs", type: "select", options: ["operational", "warning", "error"], defaultValue: "operational" },
                ],
                defaultValue: {
                    cleaning: "operational",
                    navigation: "operational",
                    communication: "operational",
                    sensors: "operational"
                }
            }
        ];

        // Edit robot fields (similar but with different defaults)
        const editFields: any[] = [
            {
                name: "name",
                label: "Nom du robot",
                type: "text",
                required: true,
                placeholder: "Ex: Sira-001"
            },
            {
                name: "model",
                label: "Modèle",
                type: "text",
                required: false,
                placeholder: "Ex: Sira-Tanga V1"
            },
            {
                name: "battery_level",
                label: "Niveau de batterie",
                type: "number",
                min: 0,
                max: 100,
                required: true,
                placeholder: "0-100%"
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
                required: true
            },
            {
                name: "latitude",
                label: "Latitude",
                type: "number",
                step: "any",
                required: true,
                placeholder: "Ex: 12.65"
            },
            {
                name: "longitude",
                label: "Longitude",
                type: "number",
                step: "any",
                required: true,
                placeholder: "Ex: -8.0"
            },
            {
                name: "capabilities",
                label: "Capacités",
                type: "creatable-select",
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
                placeholder: "Sélectionnez ou ajoutez des capacités..."
            },
            {
                name: "tags",
                label: "Tags",
                type: "creatable-select",
                options: [
                    { label: "Urbain", value: "urban" },
                    { label: "Autonome", value: "autonomous" },
                    { label: "Solair", value: "solar" },
                    { label: "Test", value: "test" },
                    { label: "Production", value: "production" },
                ],
                isMulti: true,
                required: false,
                placeholder: "Ajoutez des tags..."
            },
            {
                name: "last_maintenance",
                label: "Dernière maintenance",
                type: "date",
                required: false,
                placeholder: "Date de dernière maintenance"
            }
        ];

        setCreateRobotFields(createFields);
        setEditRobotFields(editFields);
    }, []);

    // Handle create robot with your IRobotCreate interface
    // Handle create robot - Updated for Robot DTO
    const handleCreateRobot = async (robotData: IRobotCreate): Promise<any> => {
        try {
            console.log('📝 Creating robot with data:', robotData);

            // Parse and validate data according to IRobotCreate DTO
            const parsedData: IRobotCreate = {
                name: robotData.name.trim(),
                battery_level: Number(robotData.battery_level),
                status: robotData.status as IRobot['status'],
                latitude: Number(robotData.latitude),
                longitude: Number(robotData.longitude),
                model: robotData.model || "Sira-Tanga V1",
                capabilities: Array.isArray(robotData.capabilities)
                    ? robotData.capabilities
                    : robotData.capabilities
                        ? [robotData.capabilities]
                        : ["cleaning", "surveillance", "watering"],
                tags: Array.isArray(robotData.tags) ? robotData.tags : [],
                systems: robotData.systems || {
                    cleaning: "operational",
                    navigation: "operational",
                    communication: "operational",
                    sensors: "operational"
                }
            };

            console.log('📤 Sending to API:', parsedData);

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

                return {
                    status: 'Failed',
                    message: errorMessage
                };
            }
        } catch (error: any) {
            console.error('❌ Create error:', error);
            return {
                status: 'Failed',
                message: error.message || 'Une erreur inattendue est survenue.'
            };
        }
    };
    useEffect(() => {
        dispatch(fetchRobotsAsync());
    }, [dispatch]);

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
                cell: (row: any) => (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.status === 'idle' ? 'bg-green-100 text-green-800' :
                        row.status === 'on_mission' ? 'bg-blue-100 text-blue-800' :
                            row.status === 'charging' ? 'bg-yellow-100 text-yellow-800' :
                                row.status === 'maintenance' ? 'bg-orange-100 text-orange-800' :
                                    'bg-red-100 text-red-800'
                        }`}>
                        {row.status === 'idle' ? 'Disponible' :
                            row.status === 'on_mission' ? 'En mission' :
                                row.status === 'charging' ? 'En charge' :
                                    row.status === 'maintenance' ? 'Maintenance' : 'Erreur'}
                    </span>
                ),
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
                // cell: (row: any) => (
                //     <div className="action-btn">
                //         <a
                //             href="#"
                //             className="text-info view"
                //             onClick={(e) => {
                //                 e.preventDefault();
                //                 setSelectedRobot(row);
                //             }}
                //         >
                //             <i className="ti ti-eye fs-5"></i>
                //         </a>
                //         {row.status === 'idle' && (

                //             <a
                //                 href="#"
                //                 className="text-success start  ms-1"
                //                 onClick={(e) => {
                //                     e.preventDefault();
                //                     handleStartMission(row.id);
                //                 }}
                //             >
                //                 <i className="ti ti-player-play fs-5"></i>
                //             </a>
                //         )}
                //         {row.status === 'on_mission' && (
                //             <a
                //                 href="#"
                //                 className="text-danger stop  ms-1"
                //                 onClick={(e) => {
                //                     e.preventDefault();
                //                     handleStopMission(row.id);
                //                 }}
                //             >
                //                 <i className="ti ti-player-stop fs-5"></i>
                //             </a>
                //         )}
                //         {row.status !== 'charging' && (
                //             <a
                //                 href="#"
                //                 className="text-warning charge ms-1"
                //                 onClick={(e) => {
                //                     e.preventDefault();
                //                     handleCharge(row.id);
                //                 }}
                //             >
                //                 <i className="ti ti-battery-charging fs-5"></i>
                //             </a>
                //         )}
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
                //                         }}
                //                     >
                //                         <i className="ti ti-home me-2"></i>Retour à la base
                //                     </a>
                //                 </li>
                //                 <li>
                //                     <a
                //                         className="dropdown-item"
                //                         href="#"
                //                         onClick={(e) => {
                //                             e.preventDefault();
                //                             // Handle emergency stop
                //                         }}
                //                     >
                //                         <i className="ti ti-alert-triangle me-2"></i>Arrêt d'urgence
                //                     </a>
                //                 </li>
                //                 <li><hr className="dropdown-divider" /></li>
                //                 <li>
                //                     <a
                //                         className="dropdown-item text-danger"
                //                         href="#"
                //                         onClick={(e) => {
                //                             e.preventDefault();
                //                             // Handle delete
                //                             // setDeleteModalOpen(true);
                //                         }}
                //                     >
                //                         <i className="ti ti-trash me-2"></i>Supprimer
                //                     </a>
                //                 </li>
                //             </ul>
                //         </div>
                //     </div>
                // ),
                // Update the Actions cell in your columns array:
                cell: (row: IRobot) => (
                    <div className="action-btn">
                        {/* View button */}
                        <a
                            href="#"
                            className="text-info view"
                            onClick={(e) => {
                                e.preventDefault();
                                setSelectedRobot(row);
                            }}
                            title="Voir détails"
                        >
                            <i className="ti ti-eye fs-5"></i>
                        </a>

                        {/* Edit button */}
                        <a
                            href="#"
                            className="text-warning edit ms-1"
                            onClick={(e) => {
                                e.preventDefault();
                                setEditingRobot(row);
                                setEditModalOpen(true);
                            }}
                            title="Modifier"
                        >
                            <i className="ti ti-edit fs-5"></i>
                        </a>

                        {/* Mission control buttons */}
                        {row.status === 'idle' && (
                            <a
                                href="#"
                                className="text-success start ms-1"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleStartMission(row.id);
                                }}
                                title="Démarrer mission"
                            >
                                <i className="ti ti-player-play fs-5"></i>
                            </a>
                        )}
                        {row.status === 'on_mission' && (
                            <a
                                href="#"
                                className="text-danger stop ms-1"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleStopMission(row.id);
                                }}
                                title="Arrêter mission"
                            >
                                <i className="ti ti-player-stop fs-5"></i>
                            </a>
                        )}

                        {/* Charge button */}
                        {row.status !== 'charging' && (
                            <a
                                href="#"
                                className="text-warning charge ms-1"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleCharge(row.id);
                                }}
                                title="Mettre en charge"
                            >
                                <i className="ti ti-battery-charging fs-5"></i>
                            </a>
                        )}

                        {/* More actions dropdown */}
                        <div className="dropdown d-inline">
                            <a
                                href="#"
                                className="text-secondary dropdown-toggle"
                                data-bs-toggle="dropdown"
                                onClick={(e) => e.preventDefault()}
                                title="Plus d'actions"
                            >
                                <i className="ti ti-dots-vertical fs-5"></i>
                            </a>
                            <ul className="dropdown-menu">
                                <li>
                                    <a
                                        className="dropdown-item"
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            // Handle view location
                                            console.log('View location for:', row.id);
                                        }}
                                    >
                                        <i className="ti ti-map-pin me-2"></i>Voir position
                                    </a>
                                </li>
                                <li>
                                    <a
                                        className="dropdown-item"
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            // Handle return to base
                                            // You need to import and dispatch returnRobotToBaseAsync
                                        }}
                                    >
                                        <i className="ti ti-home me-2"></i>Retour à la base
                                    </a>
                                </li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <a
                                        className="dropdown-item text-danger"
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setSelectedRobot(row);
                                            setDeleteModalOpen(true);
                                        }}
                                    >
                                        <i className="ti ti-trash me-2"></i>Supprimer
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                ),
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

                        />
                    </div>
                )}
            </div>
            // Create Robot Modal
            <FormModal
                title="Ajouter un nouveau robot"
                fields={createRobotFields}
                isOpen={isModalOpen}
                id="robotModal"
                onClose={() => setModalOpen(false)}
                onSubmit={(data) => handleCreateRobot(data as IRobotCreate)}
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