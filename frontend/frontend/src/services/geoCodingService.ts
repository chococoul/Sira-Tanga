// src/services/geocodingService.ts
import api from './api';

// Carmen GeoJSON format expected by MaplibreGeocoder
export interface CarmenGeoJsonFeature {
    id?: string;
    type: 'Feature';
    text: string;           // Display name
    place_name: string;     // Full place name
    place_type: string[];   // ['place', 'city', etc.]
    relevance?: number;
    properties: {
        short_code?: string;
        wikidata?: string;
        [key: string]: any;
    };
    geometry: {
        type: 'Point';
        coordinates: [number, number];
    };
    bbox?: [number, number, number, number];
    center?: [number, number];
    context?: any[];
}

export interface MaplibreGeocoderFeatureResults {
    type: 'FeatureCollection';
    features: CarmenGeoJsonFeature[];
    attribution?: string;
}

// Mock data for common Malian cities
export const MALIAN_CITIES: Record<string, [number, number]> = {
    'bamako': [-7.99, 12.65],
    'sikasso': [-5.68, 11.32],
    'kayes': [-11.44, 14.45],
    'mopti': [-4.18, 14.49],
    'tombouctou': [-3.01, 16.77],
    'gao': [-0.04, 16.27],
    'kidal': [1.41, 18.44],
    'koulikoro': [-7.56, 12.86],
    'segou': [-6.27, 13.44],
    'san': [-4.90, 13.30],
    'koutiala': [-5.46, 12.39],
};

class GeoCodingService {
    /**
     * Search for locations by name
     */
    async search(query: string, limit: number = 5): Promise<MaplibreGeocoderFeatureResults> {
        if (!query.trim() || query.trim().length < 2) {
            return { type: "FeatureCollection", features: [] };
        }

        try {
            // Try backend proxy first

            const response = await api.get('/missions/actions/geocode', {
                params: {
                    q: query,
                    limit,
                    countrycodes: 'ml,bf,ci,sn,gn,mr'
                }
            });


            if (response.data?.features?.length > 0) {
                return this.convertToCarmenFormat(response.data);
            }

            // If no results, try with mock data
            return this.getMockSuggestions(query);

        } catch (error) {
            console.warn('Backend geocoding failed, using mock data:', error);
            return this.getMockSuggestions(query);
        }
    }

    /**
     * Convert Nominatim GeoJSON to Carmen GeoJSON format
     */
    private convertToCarmenFormat(nominatimData: any): MaplibreGeocoderFeatureResults {
        if (!nominatimData?.features) {
            return { type: "FeatureCollection", features: [] };
        }

        const features: CarmenGeoJsonFeature[] = nominatimData.features
            .filter((f: any) => f?.geometry?.coordinates)
            .map((f: any, index: number) => {
                const coords = f.geometry.coordinates;
                const props = f.properties || {};
                const address = props.address || {};

                // Create a display name
                const displayName = props.display_name ||
                    [props.name, address.city, address.country].filter(Boolean).join(', ');

                // Determine place type
                const placeType = this.getPlaceType(props);

                return {
                    id: `place.${index}`,
                    type: 'Feature',
                    text: props.name || address.city || address.town || address.village || 'Unknown',
                    place_name: displayName,
                    place_type: placeType,
                    relevance: 0.9,
                    properties: {
                        short_code: address.country_code?.toLowerCase(),
                        wikidata: props.wikidata,
                        ...props
                    },
                    geometry: {
                        type: 'Point',
                        coordinates: [coords[0], coords[1]]
                    },
                    center: [coords[0], coords[1]],
                    bbox: f.bbox,
                    context: this.buildContext(address)
                };
            });

        return {
            type: "FeatureCollection",
            features,
            attribution: "© OpenStreetMap contributors"
        };
    }

    /**
     * Determine place type from properties
     */
    private getPlaceType(properties: any): string[] {
        if (properties.city || properties.town || properties.village) {
            return ['place', 'city'];
        }
        if (properties.country) {
            return ['country'];
        }
        if (properties.state) {
            return ['region'];
        }
        return ['place'];
    }

    /**
     * Build context array for Carmen format
     */
    private buildContext(address: any): any[] {
        const context = [];

        if (address.city || address.town || address.village) {
            context.push({
                id: `place.${address.city || address.town || address.village}`,
                text: address.city || address.town || address.village,
                wikidata: address.wikidata
            });
        }

        if (address.state) {
            context.push({
                id: `region.${address.state}`,
                text: address.state,
                short_code: address.state_code
            });
        }

        if (address.country) {
            context.push({
                id: `country.${address.country_code}`,
                text: address.country,
                short_code: address.country_code?.toLowerCase()
            });
        }

        return context;
    }

    /**
     * Get mock city suggestions in Carmen format
     */
    private getMockSuggestions(query: string): MaplibreGeocoderFeatureResults {
        const searchTerm = query.toLowerCase().trim();

        const features: CarmenGeoJsonFeature[] = Object.entries(MALIAN_CITIES)
            .filter(([city]) => city.includes(searchTerm))
            .map(([city, coords], index) => {
                const cityName = city.charAt(0).toUpperCase() + city.slice(1);

                return {
                    id: `place.${index}`,
                    type: 'Feature',
                    text: cityName,
                    place_name: `${cityName}, Mali`,
                    place_type: ['place', 'city'],
                    relevance: 0.95,
                    properties: {
                        short_code: 'ml',
                        city: cityName,
                        country: 'Mali'
                    },
                    geometry: {
                        type: 'Point',
                        coordinates: [coords[0], coords[1]]
                    },
                    center: [coords[0], coords[1]],
                    context: [
                        {
                            id: 'country.ml',
                            text: 'Mali',
                            short_code: 'ml'
                        }
                    ]
                };
            });

        return {
            type: "FeatureCollection",
            features,
            attribution: "Mock data for Mali cities"
        };
    }

    /**
     * Reverse geocode (coordinates to address)
     */
    async reverseGeocode(lat: number, lng: number): Promise<MaplibreGeocoderFeatureResults> {
        try {
            const response = await api.get('/missions/reverse-geocode', {
                params: { lat, lng }
            });

            if (response.data?.features?.length > 0) {
                return this.convertToCarmenFormat(response.data);
            }

            return { type: "FeatureCollection", features: [] };
        } catch (error) {
            console.error('Reverse geocoding failed:', error);
            return { type: "FeatureCollection", features: [] };
        }
    }
}

export default new GeoCodingService();