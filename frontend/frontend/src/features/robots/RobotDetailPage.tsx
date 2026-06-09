import { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { useNavigate, useParams } from "react-router-dom";

import Breadcrumb from "../../helpers/Breadcrumb";
import Tabs from "../../shared/component/Tab";
import Form from "../../shared/component/Form";
import ListingPage from "../../shared/component/ListingPage";
import FormModal from "../../shared/component/FormModal";
import ConfirmModal from "../../shared/component/ConfirmModal";
import Spinners from "../../helpers/Spinners";
import Toastr from "../../shared/component/Toastr";

import {
    fetchRobotAsync,
    updateRobotAsync,
    deleteRobotAsync,
    selectSelectedRobot,
    setSelectedRobot,
    selectRobotStatus,
} from "./robotSlice";

import { fetchMissionsAsync, selectMissionList } from "../missions/missionSlice";
import { fetchAlertsAsync, selectAlertList } from "../alertes/alertSlice";

export default function RobotDetailsPage() {

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    // === STATE REDUX ===
    const robot = useAppSelector(selectSelectedRobot);
    const missions = useAppSelector(selectMissionList);
    const alerts = useAppSelector(selectAlertList);
    const status = useAppSelector(selectRobotStatus);
    // === UI STATE ===
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("basic-info");

    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [showToastr, setShowToastr] = useState<boolean>(false);
    const [toastrTitle, setToastrTitle] = useState<string>("");
    const [toastrMessage, setToastrMessage] = useState<string>("");
    const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');

    // === FORM FIELDS ===
    const editFields: IField[] = [
        { name: "name", label: "Nom", type: "text", required: true },
        { name: "model", label: "Modèle", type: "text" },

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
            required: true,
        },

        { name: "battery_level", label: "Batterie (%)", type: "number", min: 0, max: 100, required: true },
        { name: "latitude", label: "Latitude", type: "number", required: true },
        { name: "longitude", label: "Longitude", type: "number", required: true },
    ];

    // === TABLES ===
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

    const communityImpactData = [
        { id: "1", channel: "SMS", message: "Caniveau bouché rue 305, Banconi", status: "Traité", is_gender_sensitive: true },
        { id: "2", channel: "USSD (*123#)", message: "Beaucoup d'eau près du marché", status: "En cours", is_gender_sensitive: true },
        { id: "3", channel: "SMS", message: "Déchets plastiques accumulation", status: "Traité", is_gender_sensitive: false },
    ];

    const missionColumns = useMemo(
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
                            onClick={() => {
                                navigate(`/missions/details/${row.id}`, {
                                    state: { fromRobotDetails: true, robotId: id }
                                });
                            }}
                            className="text-dark eye ms-5"
                            title="Voir les détails"
                        >
                            <i className="ti ti-eye fs-5"></i>
                        </a>
                        {/* )} */}

                    </div>
                ),
            },
        ],
        []
    );

    const alertColumns = useMemo(() => [
        { name: "Titre", selector: (row: any) => row.title },
        { name: "Type", selector: (row: any) => row.alert_type },
        { name: "Sévérité", selector: (row: any) => row.severity },
        {
            name: "Accessibilité", // 👈 Fracture de l'alphabétisation
            cell: (row: any) => (
                <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => {
                        if ('speechSynthesis' in window) {
                            const utterance = new SpeechSynthesisUtterance(`${row.title}. ${row.message || ''}`);
                            utterance.lang = 'fr-FR';
                            window.speechSynthesis.speak(utterance);
                        }
                    }}
                    title="Écouter l'alerte (Accessibilité vocale)"
                >
                    <i className="ti ti-volume"></i> Écouter
                </button>
            )
        },
        {
            name: "Voir",
            cell: (row: any) => (
                <a className="text-primary" onClick={() => navigate(`/alerts/${row.id}`)}>
                    <i className="ti ti-eye fs-5" />
                </a>
            ),
        },
    ], []);

    // 🌟 AJOUT 2 : Colonnes pour l'onglet Impact
    const impactColumns = [
        {
            name: "Canal (Low-Tech)",
            selector: (row: any) => row.channel,
            cell: (row: any) => (
                <span className="badge bg-light text-dark border">
                    <i className={row.channel.includes('USSD') ? 'ti ti-hash' : 'ti ti-message-circle'}></i> {row.channel}
                </span>
            )
        },
        { name: "Message du Citoyen", selector: (row: any) => row.message },
        {
            name: "Statut",
            selector: (row: any) => row.status,
            cell: (row: any) => (
                <span className={`badge ${row.status === 'Traité' ? 'text-bg-success' : 'text-bg-warning'}`}>{row.status}</span>
            )
        },
        {
            name: "Inclusion (UNDP)",
            selector: (row: any) => row.is_gender_sensitive,
            cell: (row: any) => (
                row.is_gender_sensitive
                    ? <span className="badge bg-light text-purple border" title="Impact sur la sécurité/sanité des femmes"><i className="ti ti-shield-lock"></i> Zone Genre</span>
                    : <span className="text-muted">-</span>
            )
        },
    ];

    // === LOAD ROBOT DETAILS ===
    useEffect(() => {
        if (id) {
            dispatch(fetchRobotAsync(id));
            dispatch(fetchMissionsAsync());
            dispatch(fetchAlertsAsync());
        }
    }, [id]);

    useEffect(() => {
        if (status === "success") {
            setLoading(false);
        }
        if (status === "failed" && loading) {
            setLoading(false);
        }
    }, [status, loading]);
    useEffect(() => {
        if (showToastr === true) {
            const timer = setTimeout(() => {
                setShowToastr(false);
                setToastrMessage('');
                setToastrTitle('');
                setToastrType('');
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [showToastr])
    // === UPDATE ROBOT ===
    const handleUpdateRobot = async (data: any): Promise<IResponse> => {
        try {
            const resp = await dispatch(updateRobotAsync({ id: robot!.id, data }));

            if (resp.meta.requestStatus === "fulfilled") {
                dispatch(fetchRobotAsync(id!));
                setToastrTitle('Succès!!!');
                setToastrMessage('Le Robot mis à jour avec succès.');
                setToastrType('success');
                setShowToastr(true);


                return { status: "Success" };
            } else {
                return { status: 'Failed', message: 'Erreur lors de cette opération. Veuillez réessayer!!!' };
            }

        } catch (error) {
            return { status: 'Failed', message: 'Une erreur inattendue est survenue.' };
        }
    };

    // === DELETE ROBOT ===


    // === TABS ===

    const tabsData = [
        {
            id: "basic-info",
            icon: "ti ti-info-circle",
            label: "Informations",
            content: robot ? (
                <Form fields={editFields} onSubmit={handleUpdateRobot} initialData={robot} />
            ) : (
                <div>Aucune donnée</div>
            ),
        },
        {
            id: "missions",
            icon: "ti ti-map",
            label: "Missions",
            content: (
                <ListingPage
                    data={robot?.missions || []}
                    columns={missionColumns}
                />
            ),
        },
        {
            id: "alerts",
            icon: "ti ti-alert-triangle",
            label: "Alertes",
            content: (
                <ListingPage
                    data={robot?.alerts || []}
                    columns={alertColumns}
                />
            ),
        },
        {
            id: "impact",
            icon: "ti ti-heart",
            label: "Impact & Inclusion", // 👈 Le nouvel onglet UNDP
            content: (
                <div className="p-3">
                    <div className="alert alert-info d-flex align-items-center mb-4" role="alert">
                        <i className="ti ti-info-circle fs-4 me-3"></i>
                        <div>
                            <strong>Conformité UNDP - Bridging the Digital Divide:</strong>
                            Cet onglet affiche les signalements citoyens reçus via SMS/USSD (Fracture Civique) et met en évidence les zones d'intervention sensibles au genre (Fracture de Genre) autour de ce robot.
                        </div>
                    </div>
                    <ListingPage data={communityImpactData} columns={impactColumns} />
                </div>
            ),
        },

    ];


    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">

                    <Breadcrumb
                        data={{
                            icon: { icon: "ti ti-home", link: "/" },
                            title: `Robot : ${robot?.name || ""}`,
                            levels: [{ link: "/robots", text: "Robots" }, { text: "Details" }],
                        }}
                    />

                    {loading ? (
                        <div className="spinner-center"><Spinners sizeFromProps={5} /></div>
                    ) : (
                        <Tabs tabs={tabsData} activeTab={activeTab} onChangeTab={setActiveTab} />
                    )}

                </div>
            </div>

            {/* Edit Modal
            <FormModal
                title="Modifier le robot"
                fields={editFields}
                isOpen={isEditModalOpen}
                id="editRobotModal"
                onClose={() => setEditModalOpen(false)}
                onSubmit={handleUpdateRobot}
                initialData={robot || {}}
            /> */}



            <Toastr
                title={toastrTitle}
                message={toastrMessage}
                type={toastrType}
                showToastr={showToastr}
            />
        </>
    );
}