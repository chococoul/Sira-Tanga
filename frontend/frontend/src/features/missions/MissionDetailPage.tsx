// import { useEffect, useState, useMemo } from "react";
// import { useAppDispatch, useAppSelector } from "../../app/hooks";
// import { useLocation, useNavigate, useParams } from "react-router-dom";

// import Breadcrumb from "../../helpers/Breadcrumb";
// import Tabs from "../../shared/component/Tab";
// import Form from "../../shared/component/Form";
// import ListingPage from "../../shared/component/ListingPage";
// import FormModal from "../../shared/component/FormModal";
// import ConfirmModal from "../../shared/component/ConfirmModal";
// import Spinners from "../../helpers/Spinners";
// import Toastr from "../../shared/component/Toastr";

// import {
//     fetchMissionAsync,
//     updateMissionAsync,
//     deleteMissionAsync,
//     selectSelectedMission,
//     setSelectedMission,
//     selectMissionStatus,
// } from "./missionSlice";

// import { fetchMissionsAsync, selectMissionList } from "../missions/missionSlice";
// import { fetchAlertsAsync, selectAlertList } from "../alertes/alertSlice";

// export default function MissionDetailsPage() {

//     const dispatch = useAppDispatch();
//     const location = useLocation();
//     const navigate = useNavigate();
//     const { id } = useParams();
//     const fromRobotDetails = location.state?.fromRobotDetails;
//     const robotId = location.state?.clientId;
//     // === STATE REDUX ===
//     const mission = useAppSelector(selectSelectedMission);
//     const missions = useAppSelector(selectMissionList);
//     const alerts = useAppSelector(selectAlertList);
//     const status = useAppSelector(selectMissionStatus);
//     // === UI STATE ===
//     const [loading, setLoading] = useState(true);
//     const [activeTab, setActiveTab] = useState("basic-info");

//     const [isEditModalOpen, setEditModalOpen] = useState(false);
//     const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
//     const [showToastr, setShowToastr] = useState<boolean>(false);
//     const [toastrTitle, setToastrTitle] = useState<string>("");
//     const [toastrMessage, setToastrMessage] = useState<string>("");
//     const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');

//     // === FORM FIELDS ===
//     const editFields: IField[] = [
//         { name: "name", label: "Nom", type: "text", required: true },
//         { name: "model", label: "Modèle", type: "text" },

//         {
//             name: "status",
//             label: "Statut",
//             type: "select",
//             options: [
//                 { label: "Disponible", value: "idle" },
//                 { label: "En mission", value: "on_mission" },
//                 { label: "En charge", value: "charging" },
//                 { label: "Maintenance", value: "maintenance" },
//                 { label: "Erreur", value: "error" },
//             ],
//             required: true,
//         },

//         { name: "battery_level", label: "Batterie (%)", type: "number", min: 0, max: 100, required: true },
//         { name: "latitude", label: "Latitude", type: "number", required: true },
//         { name: "longitude", label: "Longitude", type: "number", required: true },
//     ];

//     // === TABLES ===
//     const STATUS_FR: Record<string, string> = {
//         pending: "En attente",
//         in_progress: "En cours",
//         completed: "Terminé",
//         cancelled: "Annulé",
//     };

//     const PRIORITY_FR: Record<string, string> = {
//         urgent: "Urgente",
//         medium: "Moyenne",
//         high: "Haute",
//         low: "Petite",
//     };
//     const TYPE_FR: Record<string, string> = {
//         watering: "Arrossage",
//         cleaning: "Nettoyage",
//         emergency: "Urgence",
//         surveillance: "Surveillance",
//     };

//     const missionColumns = useMemo(
//         () => [
//             {
//                 name: "Nom",
//                 selector: (row: any) => row.name,
//                 sortable: true,
//                 wrap: true,
//             },
//             {
//                 name: "Type",
//                 selector: (row: any) => TYPE_FR[row.mission_type],
//                 sortable: true,
//                 wrap: true,
//             },
//             {
//                 name: "Statut",
//                 selector: (row: any) => STATUS_FR[row.status],
//                 sortable: true,
//                 wrap: true,
//             },
//             {
//                 name: "Statut de priorité",
//                 selector: (row: any) => PRIORITY_FR[row.priority],
//                 sortable: true,
//                 wrap: true,
//             },

//             {
//                 ignoreRowClick: true,
//                 allowOverflow: true,
//                 button: true,
//                 wrap: true,
//                 right: true,
//                 cell: (row: IMission) => (
//                     <div className="action-btn">
//                         {/* {authUserPermissions.some((p: any) => p === 'AllowedToUpdateUser') && ( */}

//                         <a
//                             onClick={() => {
//                                 navigate(`/missions/details/${row.id}`, {
//                                     state: { fromRobotDetails: true, robotId: id }
//                                 });
//                             }}
//                             className="text-dark eye ms-5"
//                             title="Voir les détails"
//                         >
//                             <i className="ti ti-eye fs-5"></i>
//                         </a>
//                         {/* )} */}

//                     </div>
//                 ),
//             },
//         ],
//         []
//     );

//     const alertColumns = useMemo(() => [
//         { name: "Titre", selector: (row: any) => row.title },
//         { name: "Type", selector: (row: any) => row.alert_type },
//         { name: "Sévérité", selector: (row: any) => row.severity },
//         {
//             name: "Voir",
//             cell: (row: any) => (
//                 <a className="text-primary" onClick={() => navigate(`/alerts/${row.id}`)}>
//                     <i className="ti ti-eye fs-5" />
//                 </a>
//             ),
//         },
//     ], []);

//     // === LOAD ROBOT DETAILS ===
//     useEffect(() => {
//         if (id) {
//             dispatch(fetchMissionAsync(id));
//             dispatch(fetchMissionsAsync());
//             dispatch(fetchAlertsAsync());
//         }
//     }, [id]);

//     useEffect(() => {
//         if (status === "success") {
//             setLoading(false);
//         }
//         if (status === "failed" && loading) {
//             setLoading(false);
//         }
//     }, [status, loading]);
//     useEffect(() => {
//         if (showToastr === true) {
//             const timer = setTimeout(() => {
//                 setShowToastr(false);
//                 setToastrMessage('');
//                 setToastrTitle('');
//                 setToastrType('');
//             }, 5000);

//             return () => clearTimeout(timer);
//         }
//     }, [showToastr])
//     // === UPDATE ROBOT ===
//     const handleUpdateRobot = async (data: any): Promise<IResponse> => {
//         try {
//             const resp = await dispatch(updateMissionAsync({ id: mission!.id, data }));

//             if (resp.meta.requestStatus === "fulfilled") {
//                 dispatch(fetchMissionAsync(id!));
//                 setToastrTitle('Succès!!!');
//                 setToastrMessage('Le Mission mis à jour avec succès.');
//                 setToastrType('success');
//                 setShowToastr(true);


//                 return { status: "Success" };
//             } else {
//                 return { status: 'Failed', message: 'Erreur lors de cette opération. Veuillez réessayer!!!' };
//             }

//         } catch (error) {
//             return { status: 'Failed', message: 'Une erreur inattendue est survenue.' };
//         }
//     };

//     // === DELETE ROBOT ===


//     // === TABS ===

//     const tabsData = [
//         {
//             id: "basic-info",
//             icon: "ti ti-info-circle",
//             label: "Informations",
//             content: mission ? (
//                 <Form fields={editFields} onSubmit={handleUpdateRobot} initialData={mission} />
//             ) : (
//                 <div>Aucune donnée</div>
//             ),
//         },
//         // {
//         //     id: "missions",
//         //     icon: "ti ti-map",
//         //     label: "Missions",
//         //     content: (
//         //         <ListingPage
//         //             data={mission?.missions || []}
//         //             columns={missionColumns}
//         //         />
//         //     ),
//         // },
//         // {
//         //     id: "alerts",
//         //     icon: "ti ti-alert-triangle",
//         //     label: "Alertes",
//         //     content: (
//         //         <ListingPage
//         //             data={mission?.alerts || []}
//         //             columns={alertColumns}
//         //         />
//         //     ),
//         // },
//     ];


//     return (
//         <>
//             <div className="container-fluid">
//                 <div className="page-titles mb-5">

//                     <Breadcrumb
//                         data={{
//                             icon: { icon: 'ti ti-home', link: '/' },
//                             title: `Détail de la mission: ${selectSelectedMission?.name}`,
//                             levels: fromRobotDetails
//                                 ? [
//                                     { link: "/robots", text: 'Robots' },
//                                     { link: `/robots/details/${robotId}`, text: 'Détail robot' },
//                                     { text: 'Mission' }
//                                 ]
//                                 : [
//                                     { link: "/missions", text: 'Missions' },
//                                     { text: 'Détails' }
//                                 ]
//                         }}
//                     />

//                     {loading ? (
//                         <div className="spinner-center"><Spinners sizeFromProps={5} /></div>
//                     ) : (
//                         <Tabs tabs={tabsData} activeTab={activeTab} onChangeTab={setActiveTab} />
//                     )}

//                 </div>
//             </div>

//             {/* Edit Modal
//             <FormModal
//                 title="Modifier la mission"
//                 fields={editFields}
//                 isOpen={isEditModalOpen}
//                 id="editRobotModal"
//                 onClose={() => setEditModalOpen(false)}
//                 onSubmit={handleUpdateRobot}
//                 initialData={mission || {}}
//             /> */}



//             <Toastr
//                 title={toastrTitle}
//                 message={toastrMessage}
//                 type={toastrType}
//                 showToastr={showToastr}
//             />
//         </>
//     );
// }
import { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Breadcrumb from "../../helpers/Breadcrumb";
import Tabs from "../../shared/component/Tab";
import Form from "../../shared/component/Form";
import ListingPage from "../../shared/component/ListingPage";
import Spinners from "../../helpers/Spinners";
import Toastr from "../../shared/component/Toastr";

import {
    fetchMissionAsync,
    updateMissionAsync,
    deleteMissionAsync,
    selectSelectedMission,
    selectMissionStatus,
} from "./missionSlice";

import { selectAlertList, fetchAlertsAsync } from "../alertes/alertSlice";
import { fetchRobotsAsync, selectFilteredRobots } from "../robots/robotSlice";

export default function MissionDetailsPage() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const location = useLocation();
    const fromRobot = location.state?.fromRobotDetails;
    const robotId = location.state?.robotId;

    // === REDUX STATE ===
    const mission = useAppSelector(selectSelectedMission);
    const alerts = useAppSelector(selectAlertList);
    const robots = useAppSelector(selectFilteredRobots);
    const status = useAppSelector(selectMissionStatus);

    // === UI STATE ===
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("basic-info");
    const [showToastr, setShowToastr] = useState(false);
    const [toastrTitle, setToastrTitle] = useState("");
    const [toastrMessage, setToastrMessage] = useState("");
    const [toastrType, setToastrType] = useState<"success" | "info" | "warning" | "error" | "">("");

    // === EDIT FIELDS ===
    const editFields: IField[] = [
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
            name: "status",
            label: "Statut",
            type: "select",
            options: [
                { label: "En attente", value: "pending" },
                { label: "En cours", value: "in_progress" },
                { label: "Terminée", value: "completed" },
                { label: "Annulée", value: "cancelled" },
            ],
            required: true,
        },

        { name: "scheduled_for", label: "Planifiée pour", type: "date", required: true },

        { name: "estimated_duration", label: "Durée estimée (min)", type: "number", required: true },

        { name: "description", label: "Description", type: "textarea" },
    ];

    // === ALERTS TABLE ===
    const alertColumns = useMemo(() => [
        { name: "Titre", selector: (row: any) => row.title },
        { name: "Type", selector: (row: any) => row.alert_type },
        { name: "Sévérité", selector: (row: any) => row.severity },
        {
            name: "Voir",
            cell: (row: any) => (
                <a className="text-primary" onClick={() => navigate(`/alerts/${row.id}`)}>
                    <i className="ti ti-eye fs-5" />
                </a>
            ),
        },
    ], []);

    // === LOAD MISSION + ALERTS + ROBOTS ===
    useEffect(() => {
        if (id) {
            dispatch(fetchMissionAsync(id));
            dispatch(fetchAlertsAsync());
            dispatch(fetchRobotsAsync());
        }
    }, [id]);

    useEffect(() => {
        if (status === "success") {
            setLoading(false);
        }
    }, [status]);

    // === Update Mission ===
    const handleUpdate = async (data: any): Promise<IResponse> => {
        try {
            const resp = await dispatch(updateMissionAsync({ id: mission!.id, data }));

            if (resp.meta.requestStatus === "fulfilled") {
                dispatch(fetchMissionAsync(id!));
                setToastrTitle("Succès !");
                setToastrMessage("La mission a été mise à jour avec succès.");
                setToastrType("success");
                setShowToastr(true);

                return { status: "Success" };
            }

            return { status: "Failed", message: "La mise à jour a échoué." };
        } catch {
            return { status: "Failed", message: "Erreur inattendue." };
        }
    };

    // === TABS ===
    const tabsData = [
        {
            id: "basic-info",
            icon: "ti ti-info-circle",
            label: "Informations",
            content: mission ? (
                <div>
                    <Form fields={editFields} onSubmit={handleUpdate} initialData={mission} />

                    {/* ROBOT ASSIGNÉ */}
                    <div className="mt-4 p-3 border rounded bg-light">
                        <h5>Robot Assigné</h5>
                        {mission.robot_id ? (
                            <p
                                className="cursor-pointer text-primary"
                                onClick={() => navigate(`/robots/details/${mission.robot_id}`)}
                            >
                                Voir le robot →
                            </p>
                        ) : (
                            <p>Aucun robot associé</p>
                        )}
                    </div>

                    {/* JSON */}

                </div>
            ) : (
                <div>Aucune donnée</div>
            ),
        },
        {
            id: "alerts",
            icon: "ti ti-alert-triangle",
            label: "Alertes",
            content: (
                <ListingPage
                    data={alerts.filter(a => a.mission_id === mission?.id)}
                    columns={alertColumns}
                    addButtonPermission={false}
                />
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
                            title: `Mission : ${mission?.name || ""}`,
                            levels: fromRobot
                                ? [
                                    { link: "/robots", text: "Robots" },
                                    { link: `/robots/details/${robotId}`, text: "Détail robot" },
                                    { text: "Mission" },
                                ]
                                : [
                                    { link: "/missions", text: "Missions" },
                                    { text: "Détails" },
                                ],
                        }}
                    />

                    {loading ? (
                        <div className="spinner-center">
                            <Spinners sizeFromProps={5} />
                        </div>
                    ) : (
                        <Tabs tabs={tabsData} activeTab={activeTab} onChangeTab={setActiveTab} />
                    )}
                </div>
            </div>

            <Toastr
                title={toastrTitle}
                message={toastrMessage}
                type={toastrType}
                showToastr={showToastr}
            />
        </>
    );
}