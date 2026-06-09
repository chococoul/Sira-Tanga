import React, { useState } from "react";
import Breadcrumb from "../../helpers/Breadcrumb";
import Button from "../../shared/component/Button";
import Toastr from "../../shared/component/Toastr";

const Locations: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [showToastr, setShowToastr] = useState(false);
    const [toastrType, setToastrType] = useState<"success" | "error" | "info" | "warning" | "">("");
    const [toastrTitle, setToastrTitle] = useState("");
    const [toastrMessage, setToastrMessage] = useState("");

    const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setToastrTitle("Erreur");
            setToastrMessage("Veuillez sélectionner un fichier JSON.");
            setToastrType("error");
            setShowToastr(true);
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("http://127.0.0.1:8000/Locations/importLegacy", {
                method: "POST",
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                setToastrTitle("Succès !");
                setToastrMessage(
                    `Import terminé : ${result.stats.regions} régions, ${result.stats.towns} communes, ${result.stats.districts} quartiers.`
                );
                setToastrType("success");
                setShowToastr(true);
            } else {
                throw new Error(result.message || "Erreur inconnue");
            }
        } catch (error: any) {
            setToastrTitle("Erreur");
            setToastrMessage(error.message);
            setToastrType("error");
            setShowToastr(true);
        }

        setLoading(false);
    };

    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <Breadcrumb data={{
                        icon: { icon: 'ti ti-home', link: '/' },
                        title: 'Importer les Localisations',
                        levels: [{ text: 'Locations' }]
                    }} />
                </div>

                <div className="card card-body">
                    <h4>Importer les fichiers de localisation</h4>
                    <p className="text-muted">Sélectionnez le fichier JSON contenant la structure complète (régions &gt; communes &gt; quartiers).</p>

                    <input
                        type="file"
                        accept="application/json"
                        className="form-control mb-3"
                        onChange={handleSelectFile}
                    />

                    <Button
                        data={{
                            text: loading ? "Import en cours..." : "Importer",
                            size: "",
                            type: "btn-primary",
                            icon: "ti ti-upload"
                        }}
                        onClick={handleUpload}
                    // disabled={loading}
                    />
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
};

export default Locations;