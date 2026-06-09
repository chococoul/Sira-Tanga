from typing import Dict, Any, Tuple, Optional
import re

class NLPParserService:
    """
    Service de parsing NLP pour extraire l'intention et la localisation
    des messages SMS/USSD en français et bambara
    """
    
    # 🌟 LISTE DES QUARTIERS CONNUS DE BAMAKO (Extraite de votre JSON)
    # Cela permet au parser de reconnaître les districts même avec des mots autour
    KNOWN_DISTRICTS = [
        "BANCONI", "HAMDALLAYE", "LAFIABOUGOU", "BADALABOUGOU", "SABALIBOUGOU",
        "TOROKOROBOUGOU", "KALABANCOURA", "FALADIE", "YIRIMADJO", "NIARELA",
        "MEDINA-COURA", "BAGADADJI", "BOZOLA", "DRAVELA", "DARSALAM", "POINT G",
        "SOTUBA", "KOROFINA", "DIELIBOUGOU", "FADJIGUILA", "SEBENINKORO",
        "LASSA", "TALICO", "DJIKORONI-PARA", "KALABAMBOUGOU", "NIAMANA",
        "MORIBABOUGOU", "KATI", "SANGAREBOUGOU"
    ]

    # Mots-clés enrichis pour détecter l'intention (Français)
    INTENT_KEYWORDS_FR = {
        'waste': [
            'déchet', 'déchets', 'ordure', 'ordures', 'poubelle', 
            'saleté', 'saletés', 'plastique', 'détritus', 'nettoyer',
            'nettoyage', 'ramasser', 'accumul', 'accumulation',
            'désordre', 'pollution', 'insalubrité', 'immondice',
            'encombrant', 'encombrants', 'décharge'
        ],
        'flood': [
            'eau', 'eaux', 'inondation', 'inondations', 'caniveau', 
            'caniveaux', 'égout', 'égouts', 'bouch', 'obstru',
            'pluie', 'pluies', 'débordement', 'ruissellement',
            'flaque', 'inonder', 'inondé', 'inondée', 'inondés',
            'canal', 'canaux', 'drain', 'drains', 'évacuation'
        ],
        'security': [
            'sécurité', 'danger', 'dangers', 'vol', 'vols', 
            'agression', 'agressions', 'suspect', 'suspects',
            'urgent', 'urgence', 'accident', 'accidents',
            'insécurité', 'agresseur', 'voleur', 'cambriolage',
            'violence', 'bagarre', 'crime', 'délinquance'
        ],
        'infrastructure': [
            'route', 'routes', 'chaussée', 'chaussées', 'nid', 'nids',
            'éclairage', 'éclairages', 'lampe', 'lampes', 'panne', 'pannes',
            'trou', 'trous', 'dégrad', 'réparation', 'réparer',
            'abîm', 'cassé', 'cassée', 'cassés', 'cassées',
            'défectueux', 'défectueuse', 'défectueuses', 'travaux'
        ]
    }
    
    # Mots-clés en Bambara (simplifié)
    INTENT_KEYWORDS_BM = {
        'waste': ['fɛn', 'knɔ', 'dɛsɛ', 'kɔlɔsi', 'sɛnɛ'],
        'flood': ['ji', 'kan', 'dɔgkun', 'sira', 'dugu'],
        'security': ['kaɲɛ', 'kuma', 'dɛm', 'fanga'],
        'infrastructure': ['sira', 'kɔl', 'dalaka', 'bɛn']
    }
    
    # Patterns pour extraire les localisations (Fallback si le district n'est pas dans la liste)
    LOCATION_PATTERNS = [
        r'(?:rue|avenue|quartier|près\s+de|derrière|devant|au\s+niveau\s+de|à|dans\s+le)\s+([A-Za-z0-9\s]+)',
        r'(\d{3,5})\s*(?:rue|avenue|quartier)',
        r'(?:marché|mosquée|école|hôpital|centre)\s+de\s+([A-Za-z0-9\s]+)',
    ]
    
    async def extract_intent(self, message: str, language: str = 'fr') -> Tuple[Optional[str], float]:
        """Extrait l'intention du message"""
        message_lower = message.lower().strip()
        keywords_dict = self.INTENT_KEYWORDS_FR if language == 'fr' else self.INTENT_KEYWORDS_BM
        
        best_intent = None
        best_score = 0.0
        
        for intent, keywords in keywords_dict.items():
            matches = sum(1 for keyword in keywords if keyword in message_lower)
            if matches > 0:
                score = max((matches / len(keywords)) * 5, 0.6)
                if score > best_score:
                    best_score = score
                    best_intent = intent
        
        if best_score < 0.05 or best_intent is None:
            return None, 0.0
        
        return best_intent, min(best_score, 1.0)
    
    async def extract_location(self, message: str) -> Tuple[Optional[str], Optional[str]]:
        """
        Extrait la localisation du message.
        🌟 PRIORITÉ : Vérifie d'abord si un quartier connu de Bamako est mentionné.
        """
        message_lower = message.lower().strip()
        
        # 1. 🌟 RECHERCHE PARMI LES QUARTIERS CONNUS (Le plus fiable)
        for district in self.KNOWN_DISTRICTS:
            if district.lower() in message_lower:
                # On retourne le nom propre du district pour la recherche en base
                return f"Quartier {district.title()}", district
        
        # 2. FALLBACK : Regex si le quartier n'est pas dans notre liste
        for pattern in self.LOCATION_PATTERNS:
            match = re.search(pattern, message_lower, re.IGNORECASE)
            if match:
                location_text = match.group(0).strip()
                district = match.group(1).strip() if match.lastindex else None
                return location_text, district
        
        return None, None
    
    async def parse_message(self, message: str, language: str = 'fr') -> Dict[str, Any]:
        """Parse complet d'un message SMS/USSD"""
        intent, confidence = await self.extract_intent(message, language)
        location_text, district = await self.extract_location(message)
        
        return {
            'parsed_intent': intent,
            'confidence_score': confidence,
            'parsed_location_text': location_text,
            'district_name': district,
            'is_valid': intent is not None or location_text is not None
        }

# Instance singleton
nlp_parser_service = NLPParserService()