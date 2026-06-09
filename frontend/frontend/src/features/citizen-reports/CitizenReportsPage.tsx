import React, { useEffect, useState } from 'react';
import { UNDP_TAGS, UNDP_TAG_LABELS } from '../../types/undp-tags';
import USSDSimulator from './USSDSimulator';
import WhatsAppSimulator from './WhatsAppSimulator';
import ConfirmModal from '../../shared/component/ConfirmModal';
import Toastr from '../../shared/component/Toastr';

// Interface pour les signalements citoyens
interface ICitizenReport {
    id: string;
    channel: 'ussd' | 'sms' | 'whatsapp';
    raw_message: string;
    language: string;
    parsed_intent: string | null;
    parsed_location_text: string | null;
    parsed_coordinates_lat: number | null;
    parsed_coordinates_lon: number | null;
    status: 'pending' | 'converted' | 'dismissed';
    confidence_score: number;
    created_at: string;
    district_id?: string;
    town_id?: string;
    region_id?: string;
    converted_alert_id?: string;
}

// Interface pour les statistiques
interface IStats {
    total_reports: number;
    by_status: Record<string, number>;
    by_intent: Record<string, number>;
    by_channel: Record<string, number>;
}

const CitizenReportsPage: React.FC = () => {
    const [reports, setReports] = useState<ICitizenReport[]>([]);
    const [stats, setStats] = useState<IStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [filterIntent, setFilterIntent] = useState<string>('all');
    const [filterChannel, setFilterChannel] = useState<string>('all');
    const [convertId, setConvertId] = useState<string | null>(null);
    const [isConvertModalOpen, setConvertModalOpen] = useState<boolean>(false);
    const [selectedReport, setSelectedReport] = useState<ICitizenReport | null>(null);

    // Pour les notifications (comme dans Robots.tsx)
    const [showToastr, setShowToastr] = useState<boolean>(false);
    const [toastrTitle, setToastrTitle] = useState<string>("");
    const [toastrMessage, setToastrMessage] = useState<string>("");
    const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');
    // Charger les signalements
    const fetchReports = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:8000/api/citizen-reports/?limit=50&offset=0');
            const data = await response.json();
            setReports(data.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement des signalements:', error);
        } finally {
            setLoading(false);
        }
    };

    // Charger les statistiques
    const fetchStats = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/citizen-reports/stats/dashboard');
            const data = await response.json();
            setStats(data);
        } catch (error) {
            console.error('Erreur lors du chargement des statistiques:', error);
        }
    };

    useEffect(() => {
        fetchReports();
        fetchStats();
    }, []);

    // Filtrer les signalements
    const filteredReports = reports.filter(report => {
        if (filterStatus !== 'all' && report.status !== filterStatus) return false;
        if (filterIntent !== 'all' && report.parsed_intent !== filterIntent) return false;
        if (filterChannel !== 'all' && report.channel !== filterChannel) return false;
        return true;
    });

    // Badge pour l'intention
    const getIntentBadge = (intent: string | null) => {
        if (!intent) return <span className="badge bg-secondary">Inconnu</span>;

        const badges: Record<string, { class: string; icon: string; label: string }> = {
            waste: { class: 'bg-warning text-dark', icon: 'ti ti-trash', label: 'Déchets' },
            flood: { class: 'bg-info', icon: 'ti ti-cloud-rain', label: 'Inondation' },
            security: { class: 'bg-danger', icon: 'ti ti-shield-lock', label: 'Sécurité' },
            infrastructure: { class: 'bg-primary', icon: 'ti ti-road', label: 'Infrastructure' },
        };

        const badge = badges[intent] || { class: 'bg-secondary', icon: 'ti ti-question-mark', label: intent };

        return (
            <span className={`badge ${badge.class}`}>
                <i className={`${badge.icon} me-1`}></i>
                {badge.label}
            </span>
        );
    };

    // Badge pour le canal
    const getChannelBadge = (channel: string) => {
        const badges: Record<string, { class: string; icon: string }> = {
            sms: { class: 'bg-success', icon: 'ti ti-message-circle' },
            ussd: { class: 'bg-primary', icon: 'ti ti-hash' },
            whatsapp: { class: 'bg-info', icon: 'ti ti-brand-whatsapp' },
        };

        const badge = badges[channel] || { class: 'bg-secondary', icon: 'ti ti-phone' };

        return (
            <span className={`badge ${badge.class}`}>
                <i className={`${badge.icon} me-1`}></i>
                {channel.toUpperCase()}
            </span>
        );
    };

    // Badge pour le statut
    const getStatusBadge = (status: string) => {
        const badges: Record<string, { class: string; label: string }> = {
            pending: { class: 'bg-warning text-dark', label: 'En attente' },
            converted: { class: 'bg-success', label: 'Converti' },
            dismissed: { class: 'bg-secondary', label: 'Rejeté' },
        };

        const badge = badges[status] || { class: 'bg-secondary', label: status };

        return <span className={`badge ${badge.class}`}>{badge.label}</span>;
    };

    // Formater la date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };


    // Ajoutez cette fonction
    const handleConvertToAlert = async (reportId: string): Promise<IResponse> => {
        try {
            const response = await fetch(
                `http://localhost:8000/api/citizen-reports/${reportId}/convert-to-alert`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                }
            );

            if (response.ok) {
                const data = await response.json();

                // Rafraîchir les données
                fetchReports();
                fetchStats();

                // Fermer le modal
                setConvertModalOpen(false);
                setSelectedReport(null);

                // Notification de succès (comme dans Robots.tsx)
                setToastrTitle('Succès!!!');
                setToastrMessage(`Signalement converti en alerte officielle. ID Alerte: ${data.alert_id}`);
                setToastrType('success');
                setShowToastr(true);

                return { status: 'Success', message: 'Conversion réussie' };
            } else {
                const errorData = await response.json();
                return {
                    status: 'Failed',
                    message: errorData.detail || 'Erreur lors de la conversion'
                };
            }
        } catch (error: any) {
            return {
                status: 'Failed',
                message: error.message || 'Une erreur inattendue est survenue.'
            };
        }
    };

    const handleCancelConvert = () => {
        setConvertModalOpen(false);
        setSelectedReport(null);
    };
    return (
        <div className="container-fluid p-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1">
                        <i className="ti ti-message-circle me-2"></i>
                        Signalements Citoyens
                    </h2>
                    <p className="text-muted mb-0">
                        Module UNDP - Fracture Civique : Signalements via SMS/USSD/WhatsApp
                    </p>
                </div>
                <div className="d-flex gap-2">
                    {/* Bouton USSD */}
                    <button
                        className="btn btn-outline-primary"
                        data-bs-toggle="modal"
                        data-bs-target="#ussdModal"
                    >
                        <i className="ti ti-hash me-2"></i>
                        Simuler USSD
                    </button>

                    {/* Bouton WhatsApp */}
                    <button
                        className="btn btn-outline-success"
                        data-bs-toggle="modal"
                        data-bs-target="#whatsappModal"
                    >
                        <i className="ti ti-brand-whatsapp me-2"></i>
                        Simuler WhatsApp
                    </button>

                    {/* Bouton Actualiser */}
                    <button
                        className="btn btn-primary"
                        onClick={() => { fetchReports(); fetchStats(); }}
                    >
                        <i className="ti ti-refresh me-2"></i>
                        Actualiser
                    </button>
                </div>
            </div>

            {/* Alert UNDP */}
            <div className="alert alert-info d-flex align-items-center mb-4" role="alert">
                <i className="ti ti-info-circle fs-4 me-3"></i>
                <div>
                    <strong>Conformité UNDP - Bridging the Digital Divide:</strong>
                    Cette page affiche les alertes générées par les citoyens via SMS, USSD (*123#) ou WhatsApp,
                    permettant aux personnes sans smartphone de signaler les problèmes de salubrité, d'inondation ou de sécurité.
                </div>
            </div>

            {/* Statistiques */}
            {stats && (
                <div className="row mb-4">
                    <div className="col-md-3">
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <h6 className="text-muted mb-1">Total Signalements</h6>
                                        <h2 className="mb-0">{stats.total_reports}</h2>
                                    </div>
                                    <i className="ti ti-inbox fs-1 text-primary opacity-50"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <h6 className="text-muted mb-1">En attente</h6>
                                        <h2 className="mb-0 text-warning">{stats.by_status?.pending || 0}</h2>
                                    </div>
                                    <i className="ti ti-clock fs-1 text-warning opacity-50"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <h6 className="text-muted mb-1">Convertis</h6>
                                        <h2 className="mb-0 text-success">{stats.by_status?.converted || 0}</h2>
                                    </div>
                                    <i className="ti ti-check fs-1 text-success opacity-50"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <h6 className="text-muted mb-1">Par SMS</h6>
                                        <h2 className="mb-0 text-info">{stats.by_channel?.sms || 0}</h2>
                                    </div>
                                    <i className="ti ti-message-circle fs-1 text-info opacity-50"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filtres */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-white">
                    <h5 className="mb-0">
                        <i className="ti ti-filter me-2"></i>
                        Filtres
                    </h5>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-4">
                            <label className="form-label">Statut</label>
                            <select
                                className="form-select"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                            >
                                <option value="all">Tous les statuts</option>
                                <option value="pending">En attente</option>
                                <option value="converted">Convertis</option>
                                <option value="dismissed">Rejetés</option>
                            </select>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Type d'alerte</label>
                            <select
                                className="form-select"
                                value={filterIntent}
                                onChange={(e) => setFilterIntent(e.target.value)}
                            >
                                <option value="all">Tous les types</option>
                                <option value="waste">Déchets</option>
                                <option value="flood">Inondation</option>
                                <option value="security">Sécurité</option>
                                <option value="infrastructure">Infrastructure</option>
                            </select>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Canal</label>
                            <select
                                className="form-select"
                                value={filterChannel}
                                onChange={(e) => setFilterChannel(e.target.value)}
                            >
                                <option value="all">Tous les canaux</option>
                                <option value="sms">SMS</option>
                                <option value="ussd">USSD</option>
                                <option value="whatsapp">WhatsApp</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tableau des signalements */}
            <div className="card shadow-sm">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                        <i className="ti ti-list me-2"></i>
                        Liste des signalements ({filteredReports.length})
                    </h5>
                </div>
                <div className="card-body p-0">
                    {loading ? (
                        <div className="text-center p-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Chargement...</span>
                            </div>
                            <p className="mt-3 text-muted">Chargement des signalements...</p>
                        </div>
                    ) : filteredReports.length === 0 ? (
                        <div className="text-center p-5">
                            <i className="ti ti-inbox fs-1 text-muted mb-3 d-block"></i>
                            <h5>Aucun signalement trouvé</h5>
                            <p className="text-muted">
                                {filterStatus !== 'all' || filterIntent !== 'all' || filterChannel !== 'all'
                                    ? 'Essayez de modifier les filtres'
                                    : 'Les signalements citoyens apparaîtront ici une fois reçus via SMS/USSD'}
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="bg-light">
                                    <tr>
                                        <th>Date</th>
                                        <th>Canal</th>
                                        <th>Message</th>
                                        <th>Type</th>
                                        <th>Localisation</th>
                                        <th>Confiance</th>
                                        <th>Statut</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredReports.map((report) => (
                                        <tr key={report.id}>
                                            <td>
                                                <small className="text-muted">
                                                    {formatDate(report.created_at)}
                                                </small>
                                            </td>
                                            <td>{getChannelBadge(report.channel)}</td>
                                            <td>
                                                <div style={{ maxWidth: '300px' }}>
                                                    <small>{report.raw_message}</small>
                                                </div>
                                            </td>
                                            <td>{getIntentBadge(report.parsed_intent)}</td>
                                            <td>
                                                <small>
                                                    {report.parsed_location_text || 'Non localisé'}
                                                    {report.parsed_coordinates_lat && (
                                                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                            <i className="ti ti-map-pin me-1"></i>
                                                            {report.parsed_coordinates_lat.toFixed(4)},
                                                            {report.parsed_coordinates_lon?.toFixed(4)}
                                                        </div>
                                                    )}
                                                </small>
                                            </td>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="progress flex-grow-1 me-2" style={{ height: '6px', maxWidth: '80px' }}>
                                                        <div
                                                            className={`progress-bar ${report.confidence_score > 0.7 ? 'bg-success' :
                                                                report.confidence_score > 0.4 ? 'bg-warning' : 'bg-danger'
                                                                }`}
                                                            style={{ width: `${report.confidence_score * 100}%` }}
                                                        ></div>
                                                    </div>
                                                    <small>{(report.confidence_score * 100).toFixed(0)}%</small>
                                                </div>
                                            </td>
                                            <td>{getStatusBadge(report.status)}</td>
                                            <td>
                                                {report.status === 'pending' && (
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={() => {
                                                            setSelectedReport(report);
                                                            setConvertModalOpen(true);
                                                        }}
                                                        title="Convertir en alerte officielle"
                                                    >
                                                        <i className="ti ti-check me-1"></i>
                                                        Valider
                                                    </button>
                                                )}

                                                {report.status === 'converted' && (
                                                    <a
                                                        href={`/alerts/${report.converted_alert_id}`}
                                                        className="btn btn-sm btn-outline-primary"
                                                        title="Voir l'alerte créée"
                                                    >
                                                        <i className="ti ti-eye me-1"></i>
                                                        Voir
                                                    </a>
                                                )}

                                                {report.status === 'dismissed' && (
                                                    <span className="text-muted">
                                                        <i className="ti ti-ban"></i>
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer UNDP */}
            <div className="alert alert-light mt-4 d-flex align-items-center" role="alert">
                <i className="ti ti-info-circle fs-4 me-3 text-primary"></i>
                <div>
                    <strong>Module UNDP - Bridging the Digital Divide:</strong>
                    Ce système permet l'inclusion des citoyens maliens sans smartphone dans la gestion de la salubrité urbaine,
                    conformément aux principes de l'UNDP pour une ville intelligente et inclusive.
                </div>
            </div>
            <USSDSimulator />
            <WhatsAppSimulator />
            <ConfirmModal
                title="Conversion en Alerte Officielle"
                message={`Êtes-vous sûr de vouloir convertir ce signalement en alerte officielle ?\n\nMessage: "${selectedReport?.raw_message}"\n\nUn robot pourra être dispatché pour intervention.`}
                isOpen={isConvertModalOpen}
                id="convertToAlertModal"
                onConfirm={() => handleConvertToAlert(selectedReport?.id!)}
                onCancel={handleCancelConvert}
            />

            {/* ✅ TOASTR - MÊME PATTERN QUE ROBOTS.TSX */}
            <Toastr
                title={toastrTitle}
                message={toastrMessage}
                type={toastrType}
                showToastr={showToastr}
            />
        </div>
    );
};

export default CitizenReportsPage;