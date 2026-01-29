// frontend/src/features/robots/robotApi.ts
import api from "../../services/api";
import {
    IRobot,
    IRobotCommand,
    IRobotCreate,
    IRobotUpdate,
    IApiResponse,
} from "../../type";

/* ============================
   API Calls - FIXED VERSION
============================ */

export interface RobotFilters {
    status?: string;
    min_battery?: number;
    capability?: string;
}

// GET /robots
export async function getRobots(filters?: RobotFilters): Promise<IApiResponse<IRobot[]>> {
    try {
        console.log("🔍 Calling GET /robots/");

        // Your API returns a plain array, not wrapped in data property
        const res = await api.get<IRobot[]>("/robots/", {
            params: filters,
        });

        console.log("✅ GET /robots/ raw response:", res);
        console.log("✅ Response data type:", typeof res.data);
        console.log("✅ Is array?", Array.isArray(res.data));

        // IMPORTANT: Your API returns the array directly as response.data
        // NOT as response.data.data
        const robotsData = res.data;

        return {
            success: true,
            data: robotsData, // This is already the array of robots
            message: "Robots récupérés avec succès"
        };
    } catch (error: any) {
        console.error("❌ GET /robots/ error:", error);

        // Check if it's actually a network error or just parsing issue
        if (error.response) {
            // The request was made and the server responded
            console.error("❌ Server responded with error:", error.response.status);
            console.error("❌ Server error data:", error.response.data);
        } else if (error.request) {
            // The request was made but no response received
            console.error("❌ No response received:", error.request);
        } else {
            // Something else happened
            console.error("❌ Error setting up request:", error.message);
        }

        return {
            success: false,
            error: {
                code: "FETCH_ROBOTS_ERROR",
                message: error.message || "Erreur lors du chargement des robots",
                details: error.response?.data
            }
        };
    }
}

// GET /robots/{id}
export async function getRobot(robotId: string): Promise<IApiResponse<IRobot>> {
    try {
        const res = await api.get<IRobot>(`/robots/${robotId}`);
        return {
            success: true,
            data: res.data, // Direct IRobot object
            message: "Robot récupéré avec succès"
        };
    } catch (error: any) {
        return {
            success: false,
            error: {
                code: "FETCH_ROBOT_ERROR",
                message: error.response?.data?.detail || "Erreur lors du chargement du robot",
                details: error.response?.data
            }
        };
    }
}

// POST /robots
export async function createRobot(data: IRobotCreate): Promise<IApiResponse<IRobot>> {
    try {
        const payload = {
            name: data.name,
            battery_level: data.battery_level,
            status: data.status || "idle",
            latitude: data.latitude,
            longitude: data.longitude,
            model: data.model || "Sira-Tanga V1",
            capabilities: data.capabilities || ["cleaning", "surveillance", "watering"],
        };

        const res = await api.post<IRobot>("/robots/", payload);
        return {
            success: true,
            data: res.data, // Direct IRobot object
            message: `Robot "${data.name}" créé avec succès`
        };
    } catch (error: any) {
        return {
            success: false,
            error: {
                code: "CREATE_ROBOT_ERROR",
                message: error.response?.data?.detail || "Erreur lors de la création du robot",
                details: error.response?.data
            }
        };
    }
}

// PUT /robots/{id}
export async function updateRobot(
    robotId: string,
    data: IRobotUpdate
): Promise<IApiResponse<IRobot>> {
    try {
        const res = await api.patch<IRobot>(`/robots/${robotId}`, data);
        return {
            success: true,
            data: res.data, // Direct IRobot object
            message: "Robot mis à jour avec succès"
        };
    } catch (error: any) {
        return {
            success: false,
            error: {
                code: "UPDATE_ROBOT_ERROR",
                message: error.response?.data?.detail || "Erreur lors de la mise à jour du robot",
                details: error.response?.data
            }
        };
    }
}

// DELETE /robots/{id}
export async function deleteRobot(robotId: string): Promise<IApiResponse<void>> {
    try {
        await api.delete(`/robots/${robotId}`);
        return {
            success: true,
            message: "Robot supprimé avec succès"
        };
    } catch (error: any) {
        return {
            success: false,
            error: {
                code: "DELETE_ROBOT_ERROR",
                message: error.response?.data?.detail || "Erreur lors de la suppression du robot",
                details: error.response?.data
            }
        };
    }
}

// POST /robots/{id}/commands
export async function controlRobot(
    robotId: string,
    command: IRobotCommand
): Promise<IApiResponse<any>> {
    try {
        const res = await api.post<any>(`/robots/${robotId}/commands`, command);
        return {
            success: true,
            data: res.data, // Direct response object
            message: `Commande "${command.action}" exécutée avec succès`
        };
    } catch (error: any) {
        return {
            success: false,
            error: {
                code: "ROBOT_COMMAND_ERROR",
                message: error.response?.data?.detail || "Erreur lors de l'exécution de la commande",
                details: error.response?.data
            }
        };
    }
}

// POST /robots/{id}/commands - COMMANDE CORRECTE POUR VOTRE BACKEND


/* ============================
   Robot Commands Helpers - ADAPTÉ À VOTRE BACKEND
============================ */

export const RobotCommands = {
    startMission: (): IRobotCommand => ({
        action: "start_mission",
    }),

    stopMission: (): IRobotCommand => ({
        action: "stop_mission",
    }),

    charge: (): IRobotCommand => ({
        action: "charge",
    }),

    moveTo: (latitude: number, longitude: number): IRobotCommand => ({
        action: "move_to",
        latitude,
        longitude,
        parameters: {
            destination: {
                latitude: latitude,
                longitude: longitude
            }
        }
    }),

    returnToBase: (): IRobotCommand => ({
        action: "return_to_base",
        parameters: {
            destination: {
                latitude: 12.65,
                longitude: -8.0
            }
        }
    }),

    diagnostic: (): IRobotCommand => ({
        action: "diagnostic",
        parameters: {
            detailed: true
        }
    }),

    emergencyStop: (): IRobotCommand => ({
        action: "emergency_stop",
    }),
};

/* ============================
   API Health Test (DEV ONLY)
============================ */

export async function testApiConnection(): Promise<void> {
    console.log("🧪 Testing API connection to backend...");

    try {
        const root = await api.get("/");
        console.log("✅ API root OK:", root.data);
    } catch (e) {
        console.error("❌ API root failed");
    }

    try {
        const health = await api.get("/health");
        console.log("✅ GET /health OK:", health.data);
    } catch (e: any) {
        console.error("❌ GET /health failed:", e.response?.status);
    }

    try {
        const robots = await api.get("/robots");
        console.log(`✅ GET /robots OK: ${robots.data.length} robots`);
    } catch (e: any) {
        console.error("❌ GET /robots failed:", e.response?.data);
    }
}