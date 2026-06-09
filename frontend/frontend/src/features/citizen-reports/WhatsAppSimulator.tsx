import React, { useState } from 'react';

const WhatsAppSimulator: React.FC = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [message, setMessage] = useState('');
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
                    channel: 'whatsapp',
                    language: 'fr'
                })
            });

            if (response.ok) {
                alert('✅ Signalement WhatsApp envoyé avec succès!');
                setPhoneNumber('');
                setMessage('');
                window.location.reload();
            }
        } catch (error) {
            alert('❌ Erreur lors de l\'envoi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal fade" id="whatsappModal" tabIndex={-1}>
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header bg-success text-white">
                        <h5 className="modal-title">
                            <i className="ti ti-brand-whatsapp me-2"></i>
                            Simulateur WhatsApp
                        </h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div className="modal-body">
                        <div className="alert alert-info">
                            <i className="ti ti-info-circle me-2"></i>
                            Simulez un signalement via WhatsApp
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Numéro WhatsApp</label>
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
                                placeholder="Ex: Inondation quartier Lafiabougou"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            ></textarea>
                        </div>

                        <div className="d-grid">
                            <button
                                className="btn btn-success"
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
                                        <i className="ti ti-brand-whatsapp me-2"></i>
                                        Envoyer via WhatsApp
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

export default WhatsAppSimulator;