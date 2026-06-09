import React, { useState } from 'react';

const USSDSimulator: React.FC = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [message, setMessage] = useState('');
    const [showResult, setShowResult] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/citizen-reports/webhook/sms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phone_number: phoneNumber,
                    message,
                    channel: 'ussd',
                    language: 'fr'
                })
            });

            if (response.ok) {
                alert('✅ Signalement USSD envoyé avec succès!');
                setPhoneNumber('');
                setMessage('');
                setShowResult(false);
                window.location.reload(); // Rafraîchir la page
            }
        } catch (error) {
            alert('❌ Erreur lors de l\'envoi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal fade" id="ussdModal" tabIndex={-1}>
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header bg-primary text-white">
                        <h5 className="modal-title">
                            <i className="ti ti-hash me-2"></i>
                            Simulateur USSD (*123#)
                        </h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div className="modal-body">
                        <div className="alert alert-info">
                            <i className="ti ti-info-circle me-2"></i>
                            Simulez un signalement via le code USSD *123#
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Numéro de téléphone</label>
                            <input
                                type="tel"
                                className="form-control"
                                placeholder="+22370123456"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Message</label>
                            <textarea
                                className="form-control"
                                rows={3}
                                placeholder="Ex: Déchets accumulés quartier Banconi"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            ></textarea>
                        </div>

                        <div className="d-grid">
                            <button
                                className="btn btn-primary"
                                onClick={handleSend}
                                disabled={loading || !phoneNumber || !message}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Envoi en cours...
                                    </>
                                ) : (
                                    <>
                                        <i className="ti ti-send me-2"></i>
                                        Envoyer le signalement
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default USSDSimulator;