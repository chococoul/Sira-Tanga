// frontend/src/features/robots/robotApi.ts
import api from "../../services/api";



export async function getLocations(): Promise<IApiResponse<{ regions: IRegion[] }>> {
    try {
        const res = await api.get<{ regions: IRegion[] }>("/locations/list");
        console.log("LOCATIONS RESPONSE:", res);
        return {
            success: true,
            data: res.data, // contains { regions: [...] }
            message: "Locations récupérées avec succès"
        };

    } catch (error: any) {

        return {
            success: false,
            error: {
                code: "FETCH_LOCATIONS_ERROR",
                message: error.message || "Erreur lors du chargement des locations",
                details: error.response?.data
            }
        };
    }
}

