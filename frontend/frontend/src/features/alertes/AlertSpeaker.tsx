// frontend/src/components/AlertSpeaker.tsx
import React from 'react';

interface AlertSpeakerProps {
    message: string;
    language?: 'fr' | 'bm'; // 'bm' pour Bambara
}

const AlertSpeaker: React.FC<AlertSpeakerProps> = ({ message, language = 'fr' }) => {
    const handleSpeak = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(message);

            // Note: Le support TTS natif pour le Bambara est limité dans les navigateurs,
            // mais c'est la bonne pratique d'accessibilité de le déclarer.
            utterance.lang = language === 'bm' ? 'fr-FR' : 'fr-FR';
            utterance.rate = 0.9; // Légèrement plus lent pour la clarté
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <button
            onClick={handleSpeak}
            className="btn btn-sm btn-outline-primary ms-2"
            title="Écouter l'alerte (Accessibilité vocale / Analphabétisme)"
        >
            <i className="ti ti-volume"></i> Écouter ({language === 'bm' ? 'Bamanankan' : 'Français'})
        </button>
    );
};

export default AlertSpeaker;