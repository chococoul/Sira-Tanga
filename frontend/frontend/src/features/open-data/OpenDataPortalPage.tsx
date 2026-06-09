import React from 'react';

const OpenDataPortalPage: React.FC = () => {
    // Données simulées représentant les "Biens Publics Numériques"
    const datasets = [
        {
            id: 1,
            title: "Carte des Zones Inondables (Commune I & IV)",
            description: "Données géolocalisées et anonymisées des points d'eau stagnante détectés par les robots.",
            format: "GeoJSON / CSV",
            category: "Environnement & Risques",
            icon: "ti ti-cloud-rain"
        },
        {
            id: 2,
            title: "Points Noirs de Salubrité (Déchets)",
            description: "Historique des accumulations de déchets identifiées, utile pour l'optimisation des tournées.",
            format: "JSON / Excel",
            category: "Salubrité Publique",
            icon: "ti ti-trash"
        },
        {
            id: 3,
            title: "Zones Sensibles au Genre (Éclairage & Sécurité)",
            description: "Cartographie des zones mal éclairées ou à risque, croisée avec les marchés féminins.",
            format: "GeoJSON",
            category: "Inclusion & Genre (UNDP)",
            icon: "ti ti-shield-lock"
        }
    ];

    return (
        <div className="container-fluid p-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                    <h2 className="mb-1">Portail Open Data - Sira Tanga</h2>
                    <p className="text-muted mb-0">
                        <i className="ti ti-database me-2"></i>
                        Données Publiques Numériques (Digital Public Goods) pour les ONG, startups et chercheurs.
                    </p>
                </div>
                <button className="btn btn-outline-primary">
                    <i className="ti ti-api me-2"></i> Accéder à l'API REST
                </button>
            </div>

            {/* Cartes de statistiques */}
            <div className="row mb-4">
                <div className="col-md-4">
                    <div className="card bg-primary text-white shadow-sm">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <h6 className="card-title mb-0">Jeux de Données</h6>
                                <h2 className="mb-0 mt-2">3</h2>
                            </div>
                            <i className="ti ti-database fs-1 opacity-50"></i>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-success text-white shadow-sm">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <h6 className="card-title mb-0">Téléchargements</h6>
                                <h2 className="mb-0 mt-2">142</h2>
                            </div>
                            <i className="ti ti-download fs-1 opacity-50"></i>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-warning text-white shadow-sm">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <h6 className="card-title mb-0">Partenaires ONG</h6>
                                <h2 className="mb-0 mt-2">5</h2>
                            </div>
                            <i className="ti ti-building-community fs-1 opacity-50"></i>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tableau des datasets */}
            <div className="card shadow-sm">
                <div className="card-header bg-white">
                    <h5 className="mb-0"><i className="ti ti-table-export me-2"></i> Jeux de données disponibles</h5>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th>Dataset</th>
                                    <th>Catégorie</th>
                                    <th>Format</th>
                                    <th className="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {datasets.map((data) => (
                                    <tr key={data.id}>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <i className={`${data.icon} fs-4 text-primary me-3`}></i>
                                                <div>
                                                    <h6 className="mb-0">{data.title}</h6>
                                                    <small className="text-muted">{data.description}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td><span className="badge bg-light text-dark border">{data.category}</span></td>
                                        <td><code>{data.format}</code></td>
                                        <td className="text-end">
                                            <button className="btn btn-sm btn-outline-primary me-2">
                                                <i className="ti ti-eye"></i> Aperçu
                                            </button>
                                            <button className="btn btn-sm btn-primary">
                                                <i className="ti ti-download"></i> Télécharger
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Note UNDP */}
            <div className="alert alert-info mt-4 d-flex align-items-center" role="alert">
                <i className="ti ti-info-circle fs-4 me-3"></i>
                <div>
                    <strong>Conformité UNDP - Bridging the Digital Divide:</strong> Ce portail respecte le principe de
                    l'UNDP sur les "Biens Publics Numériques". Les données sont anonymisées pour protéger la vie privée
                    et sont mises à disposition de l'écosystème local pour favoriser l'innovation sociale.
                </div>
            </div>
        </div>
    );
};

export default OpenDataPortalPage;