import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import Breadcrumb from "../../helpers/Breadcrumb";
import Tabs from "../../shared/component/Tab";
import Form from "../../shared/component/Form";
import Spinners from "../../helpers/Spinners";
import Toastr from "../../shared/component/Toastr";

import {
    fetchAlertAsync,
    updateAlertAsync,
    deleteAlertAsync,
    selectSelectedAlert,
    selectAlertStatus,
} from "./alertSlice";

export default function AlertDetailsPage() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const alert = useAppSelector(selectSelectedAlert);
    const status = useAppSelector(selectAlertStatus);

    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("basic-info");
    const [toastr, setToastr] = useState({ show: false, title: "", message: "", type: "" as any });

    /* ✅ PARSE JSON FIELDS */
    const parsedLocation = useMemo(() => {
        try {
            return typeof alert?.location === "string"
                ? JSON.parse(alert.location)
                : alert?.location;
        } catch {
            return null;
        }
    }, [alert]);

    const parsedTemplate = useMemo(() => {
        try {
            return typeof alert?.mission_template === "string"
                ? JSON.parse(alert.mission_template)
                : alert?.mission_template;
        } catch {
            return alert?.mission_template;
        }
    }, [alert]);

    /* ✅ LOAD ALERT */
    useEffect(() => {
        if (id) dispatch(fetchAlertAsync(id));
    }, [id]);

    useEffect(() => {
        if (alert) setLoading(false);
    }, [alert]);

    /* ✅ EDITABLE FORM FIELDS */
    const editFields: IField[] = [
        { name: "title", label: "Titre", type: "text", required: true },
        { name: "message", label: "Message", type: "textarea", required: true },

        {
            name: "alert_type",
            label: "Type",
            type: "select",
            required: true,
            options: [
                { label: "Sécurité", value: "security" },
                { label: "Déchets", value: "cleaning" },
                { label: "Surveillance", value: "surveillance" },
                { label: "Inondation", value: "flood" },
                { label: "Infrastructure", value: "infrastructure" },
            ]
        },

        {
            name: "severity",
            label: "Sévérité",
            type: "select",
            required: true,
            options: [
                { label: "Faible", value: "low" },
                { label: "Moyenne", value: "medium" },
                { label: "Haute", value: "high" },
                { label: "Critique", value: "critical" },
            ]
        },

        {
            name: "status",
            label: "Statut",
            type: "select",
            options: [
                { label: "Active", value: "active" },
                { label: "Accusée", value: "acknowledged" },
                { label: "Résolue", value: "resolved" },
                { label: "Fausse alerte", value: "false_positive" },
            ],
            required: false
        },

        { name: "confidence", label: "Confiance (0-1)", type: "number", min: 0, max: 1 },

        { name: "acknowledged_by", label: "Accusée par", type: "text" },
        { name: "resolved_by", label: "Résolue par", type: "text" },
    ];

    /* ✅ UPDATE ALERT */
    const handleUpdate = async (data: Partial<IAlertCreateAndUpdate>): Promise<IResponse> => {
        const resp = await dispatch(updateAlertAsync({ id: alert!.id, data }));

        if (resp.meta.requestStatus === "fulfilled") {
            dispatch(fetchAlertAsync(alert!.id));
            setToastr({
                show: true,
                title: "Succès",
                message: "L’alerte a été mise à jour.",
                type: "success"
            });
            return { status: "Success" };
        }

        return { status: "Failed", message: "Mise à jour échouée" };
    };

    /* ✅ RESOLVE */
    const handleResolve = async () => {
        await handleUpdate({ is_resolved: true, status: "resolved" });
    };

    /* ✅ DELETE */
    const handleDelete = async () => {
        const resp = await dispatch(deleteAlertAsync(alert!.id));
        if (resp.meta.requestStatus === "fulfilled") navigate("/alerts");
    };

    /* ✅ TABS */
    const tabsData = [
        {
            id: "basic-info",
            icon: "ti ti-edit",
            label: "Informations",
            content: alert ? (
                <div>
                    {/* ✅ FORMULAIRE ÉDITABLE */}
                    <Form fields={editFields} onSubmit={handleUpdate} initialData={alert} />

                    {/* ✅ LOCATION */}
                    <div className="mt-4 p-3 bg-light border rounded">
                        <h5>Position</h5>
                        {parsedLocation?.lat ? (
                            <>
                                Latitude : {parsedLocation.lat} <br />
                                Longitude : {parsedLocation.lon}
                            </>
                        ) : (
                            <p>Non renseignée</p>
                        )}
                    </div>



                    {!alert.is_resolved && (
                        <button className="btn btn-success mt-3" onClick={handleResolve}>
                            Marquer comme résolue
                        </button>
                    )}

                    <button className="btn btn-danger mt-3 ms-3" onClick={handleDelete}>
                        Supprimer
                    </button>
                </div>
            ) : (
                <div>Aucune donnée</div>
            ),
        },

        {
            id: "robot",
            icon: "ti ti-robot",
            label: "Robot lié",
            content: (
                <div className="p-3">
                    {alert?.robot_id ? (
                        <p className="text-primary cursor-pointer"
                            onClick={() => navigate(`/robots/${alert.robot_id}`)}>
                            Voir le robot →
                        </p>
                    ) : (
                        <p>Aucun robot lié</p>
                    )}
                </div>
            ),
        },

        {
            id: "mission",
            icon: "ti ti-map",
            label: "Mission liée",
            content: (
                <div className="p-3">
                    {alert?.mission_id ? (
                        <p className="text-primary cursor-pointer"
                            onClick={() => navigate(`/missions/${alert.mission_id}`)}>
                            Voir la mission →
                        </p>
                    ) : (
                        <p>Aucune mission liée</p>
                    )}
                </div>
            ),
        }
    ];

    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <Breadcrumb
                        data={{
                            icon: { icon: "ti ti-alert-triangle", link: "/alerts" },
                            title: `Alerte : ${alert?.title || ""}`,
                            levels: [{ link: "/alerts", text: "Alertes" }, { text: "Détails" }],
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
                title={toastr.title}
                message={toastr.message}
                type={toastr.type}
                showToastr={toastr.show}
            />
        </>
    );
}