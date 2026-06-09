

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../../app/store";
import * as robotApi from './robotApi';
// import { IRobot, IRobotFilters, IRobotCommand, IRobotCreate, IRobotUpdate, IApiResponse } from '../../type';
import { sortedArray } from "../../helpers/objectMapper";

// ==================== TYPES DE L'ÉTAT ====================

interface RobotState {
    robotList: IRobot[];
    selectedRobot: IRobot | null;
    robotMetrics: any | null;
    commandHistory: any[];

    // État de chargement global
    status: "pending" | "success" | "failed" | "";

    // État spécifique pour les commandes
    commandStatus: "pending" | "success" | "failed" | "";

    // Filtres et sélection
    filters: IRobotFilters;
    selectedRobotIds: string[];

    // Erreurs
    error: string | null;
    commandError: string | null;

    // Statistiques
    lastUpdated: string | null;
}

// ==================== ÉTAT INITIAL ====================

const initialState: RobotState = {
    robotList: [],
    selectedRobot: null,
    robotMetrics: null,
    commandHistory: [],

    status: "",
    commandStatus: "",

    filters: {},
    selectedRobotIds: [],

    error: null,
    commandError: null,

    lastUpdated: null,
};

// ==================== HELPER FUNCTIONS ====================

// In robotSlice.ts, update your thunks to handle IApiResponse:

// Helper function to extract data from IApiResponse or throw error
const handleApiResponse = <T>(response: IApiResponse<T>): T => {
    if (response.success && response.data !== undefined) {
        return response.data;
    } else {
        throw new Error(response.error?.message || response.message || 'API request failed');
    }
};

// Récupérer tous les robots
// In robotSlice.ts
export const fetchRobotsAsync = createAsyncThunk(
    "robot/getAll",
    async () => {
        console.log("🔄 Starting fetchRobotsAsync");

        try {
            const response = await robotApi.getRobots();
            console.log("📦 API Response:", response);

            if (response.success) {
                // response.data is already the array of robots
                const robots = response.data || [];
                console.log(`✅ Got ${robots.length} robots from API`);
                return robots;
            } else {
                console.error("❌ API returned success: false", response.error);
                throw new Error(response.error?.message || "API call failed");
            }
        } catch (error: any) {
            console.error("❌ fetchRobotsAsync error:", error);
            throw error;
        }
    }
);

// Récupérer un robot spécifique
export const fetchRobotAsync = createAsyncThunk(
    "robot/getOne",
    async (robotId: string) => {
        const response = await robotApi.getRobot(robotId);
        return handleApiResponse(response);
    }
);

// Créer un nouveau robot
export const createRobotAsync = createAsyncThunk(
    "robot/create",
    async (robotData: IRobotCreate) => {
        console.log('📡 API CALL - Sending data:', robotData);
        console.log('📡 API CALL - Systems:', robotData.systems);
        console.log('📡 API CALL - Tags:', robotData.tags);
        const response = await robotApi.createRobot(robotData);
        return handleApiResponse(response);
    }
);

// Mettre à jour un robot
export const updateRobotAsync = createAsyncThunk(
    "robot/update",
    async ({ id, data }: { id: string; data: IRobotUpdate }) => {
        const response = await robotApi.updateRobot(id, data);
        return handleApiResponse(response);
    }
);

// Supprimer un robot
export const deleteRobotAsync = createAsyncThunk(
    "robot/delete",
    async (robotId: string) => {
        const response = await robotApi.deleteRobot(robotId);
        if (response.success) {
            return robotId;
        } else {
            throw new Error(response.error?.message || 'Failed to delete robot');
        }
    }
);

// Envoyer une commande au robot
export const sendRobotCommandAsync = createAsyncThunk(
    "robot/sendCommand",
    async ({ robotId, command }: { robotId: string; command: IRobotCommand }) => {
        const response = await robotApi.controlRobot(robotId, command);
        const data = handleApiResponse(response);
        return {
            command,
            response: data,
            robotId,
        };
    }
);

// Commandes prédéfinies
export const startRobotMissionAsync = createAsyncThunk(
    "robot/startMission",
    async (robotId: string) => {
        const command = robotApi.RobotCommands.startMission();
        const response = await robotApi.controlRobot(robotId, command);
        const data = handleApiResponse(response);
        return {
            command,
            response: data,
            robotId,
        };
    }
);

export const stopRobotMissionAsync = createAsyncThunk(
    "robot/stopMission",
    async (robotId: string) => {
        const command = robotApi.RobotCommands.stopMission();
        const response = await robotApi.controlRobot(robotId, command);
        const data = handleApiResponse(response);
        return {
            command,
            response: data,
            robotId,
        };
    }
);

export const chargeRobotAsync = createAsyncThunk(
    "robot/charge",
    async (robotId: string) => {
        const command = robotApi.RobotCommands.charge();
        const response = await robotApi.controlRobot(robotId, command);
        const data = handleApiResponse(response);
        return {
            command,
            response: data,
            robotId,
        };
    }
);

export const moveRobotToAsync = createAsyncThunk(
    "robot/moveTo",
    async ({ robotId, lat, lon }: { robotId: string; lat: number; lon: number }) => {
        const command = robotApi.RobotCommands.moveTo(lat, lon);
        const response = await robotApi.controlRobot(robotId, command);
        const data = handleApiResponse(response);
        return {
            command,
            response: data,
            robotId,
            destination: { lat, lon },
        };
    }
);

export const returnRobotToBaseAsync = createAsyncThunk(
    "robot/returnToBase",
    async (robotId: string) => {
        const command = robotApi.RobotCommands.returnToBase();
        const response = await robotApi.controlRobot(robotId, command);
        const data = handleApiResponse(response);
        return {
            command,
            response: data,
            robotId,
        };
    }
);

// ==================== SLICE ====================

export const robotSlice = createSlice({
    name: "robot",
    initialState,
    reducers: {
        // Initialiser le statut des actions
        initializeActionStatus: (state) => {
            state.status = "";
        },

        // Initialiser le statut des commandes
        initializeCommandStatus: (state) => {
            state.commandStatus = "";
        },

        // Sélectionner un robot
        setSelectedRobot: (state, action: PayloadAction<IRobot | null>) => {
            state.selectedRobot = action.payload;
        },

        // Définir les filtres
        setFilters: (state, action: PayloadAction<IRobotFilters>) => {
            state.filters = action.payload;
        },

        // Réinitialiser les filtres
        clearFilters: (state) => {
            state.filters = {};
        },

        // Basculer la sélection d'un robot
        toggleRobotSelection: (state, action: PayloadAction<string>) => {
            const robotId = action.payload;
            if (state.selectedRobotIds.includes(robotId)) {
                state.selectedRobotIds = state.selectedRobotIds.filter(id => id !== robotId);
            } else {
                state.selectedRobotIds.push(robotId);
            }
        },

        // Effacer la sélection des robots
        clearRobotSelection: (state) => {
            state.selectedRobotIds = [];
        },

        // Effacer les erreurs
        clearError: (state) => {
            state.error = null;
            state.commandError = null;
        },

        // Mettre à jour un robot dans la liste - FIXED
        updateRobotInList: (state, action: PayloadAction<IRobot>) => {
            const robotData = action.payload;
            const index = state.robotList.findIndex(r => r.id === robotData.id);
            if (index !== -1) {
                state.robotList[index] = robotData;
            }
            if (state.selectedRobot?.id === robotData.id) {
                state.selectedRobot = robotData;
            }
        },

        // Ajouter une commande à l'historique
        addCommandToHistory: (state, action: PayloadAction<any>) => {
            state.commandHistory.unshift({
                ...action.payload,
                timestamp: new Date().toISOString(),
            });
        },

        // Effacer l'historique des commandes
        clearCommandHistory: (state) => {
            state.commandHistory = [];
        },

        // Réinitialiser l'état
        resetRobotState: (state) => {
            return initialState;
        },
    },
    extraReducers: (builder) => {
        builder
            // ============ FETCH ALL ROBOTS ============
            .addCase(fetchRobotsAsync.pending, (state) => {
                state.status = "pending";
                state.error = null;
            })
            .addCase(fetchRobotsAsync.fulfilled, (state, action) => {
                state.status = "success";
                // action.payload is now guaranteed to be IRobot[]
                state.robotList = sortedArray(action.payload) as IRobot[];
                state.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchRobotsAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message || "Erreur lors du chargement des robots";
            })

            // ============ FETCH SINGLE ROBOT ============
            .addCase(fetchRobotAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(fetchRobotAsync.fulfilled, (state, action) => {
                state.status = "success";
                const robotData = action.payload;

                const index = state.robotList.findIndex(r => r.id === robotData.id);
                if (index !== -1) {
                    state.robotList[index] = robotData;
                } else {
                    state.robotList.push(robotData);
                }

                // ✅ Super important
                state.selectedRobot = robotData;
            })
            .addCase(fetchRobotAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message || "Erreur lors du chargement du robot";
            })

            // ============ CREATE ROBOT ============
            .addCase(createRobotAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(createRobotAsync.fulfilled, (state, action) => {
                state.status = "success";
                const robotData = action.payload; // Now it's IRobot
                state.robotList.unshift(robotData);
                state.selectedRobot = robotData;
            })
            .addCase(createRobotAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message || "Erreur lors de la création du robot";
            })

            // ============ UPDATE ROBOT ============
            .addCase(updateRobotAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(updateRobotAsync.fulfilled, (state, action) => {
                state.status = "success";
                const robotData = action.payload; // Now it's IRobot
                const index = state.robotList.findIndex(r => r.id === robotData.id);
                if (index !== -1) {
                    state.robotList[index] = robotData;
                }
                if (state.selectedRobot?.id === robotData.id) {
                    state.selectedRobot = robotData;
                }
            })
            .addCase(updateRobotAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message || "Erreur lors de la mise à jour du robot";
            })

            // ============ DELETE ROBOT ============
            .addCase(deleteRobotAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(deleteRobotAsync.fulfilled, (state, action) => {
                state.status = "success";
                const robotId = action.meta.arg; // Get robotId from the thunk argument
                state.robotList = state.robotList.filter(r => r.id !== robotId);
                state.selectedRobotIds = state.selectedRobotIds.filter(id => id !== robotId);

                if (state.selectedRobot?.id === robotId) {
                    state.selectedRobot = null;
                }
            })
            .addCase(deleteRobotAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message || "Erreur lors de la suppression du robot";
            })

            // ============ SEND COMMAND ============
            .addCase(sendRobotCommandAsync.pending, (state) => {
                state.commandStatus = "pending";
                state.commandError = null;
            })
            .addCase(sendRobotCommandAsync.fulfilled, (state, action) => {
                state.commandStatus = "success";

                // Ajouter à l'historique
                state.commandHistory.unshift({
                    ...action.payload,
                    timestamp: new Date().toISOString(),
                    success: true,
                });

                // Mettre à jour le robot dans la liste
                const robotData = action.payload.response; // Now it's IRobot
                const index = state.robotList.findIndex(r => r.id === robotData.id);
                if (index !== -1) {
                    // Merge the updated data with existing robot
                    state.robotList[index] = { ...state.robotList[index], ...robotData };
                }
                if (state.selectedRobot?.id === robotData.id) {
                    state.selectedRobot = { ...state.selectedRobot, ...robotData };
                }
            })
            .addCase(sendRobotCommandAsync.rejected, (state, action) => {
                state.commandStatus = "failed";
                state.commandError = action.error.message || "Erreur lors de l'envoi de la commande";

                // Ajouter à l'historique même en cas d'erreur
                state.commandHistory.unshift({
                    robotId: action.meta.arg.robotId,
                    command: action.meta.arg.command,
                    timestamp: new Date().toISOString(),
                    success: false,
                    error: action.error.message,
                });
            })

            // ============ START MISSION ============
            .addCase(startRobotMissionAsync.fulfilled, (state, action) => {
                const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
                if (index !== -1) {
                    state.robotList[index].status = 'on_mission';
                }
                if (state.selectedRobot?.id === action.payload.robotId) {
                    state.selectedRobot.status = 'on_mission';
                }
            })

            // ============ STOP MISSION ============
            .addCase(stopRobotMissionAsync.fulfilled, (state, action) => {
                const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
                if (index !== -1) {
                    state.robotList[index].status = 'idle';
                }
                if (state.selectedRobot?.id === action.payload.robotId) {
                    state.selectedRobot.status = 'idle';
                }
            })

            // ============ CHARGE ROBOT ============
            .addCase(chargeRobotAsync.fulfilled, (state, action) => {
                const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
                if (index !== -1) {
                    state.robotList[index].status = 'charging';
                    // Also update battery level
                    state.robotList[index].battery_level = Math.min(
                        100,
                        state.robotList[index].battery_level + 20
                    );
                }
                if (state.selectedRobot?.id === action.payload.robotId) {
                    state.selectedRobot.status = 'charging';
                    state.selectedRobot.battery_level = Math.min(
                        100,
                        state.selectedRobot.battery_level + 20
                    );
                }
            })

            // ============ MOVE ROBOT TO ============
            .addCase(moveRobotToAsync.fulfilled, (state, action) => {
                const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
                if (index !== -1 && action.payload.destination) {
                    const robot = state.robotList[index];
                    robot.latitude = action.payload.destination.lat;
                    robot.longitude = action.payload.destination.lon;
                }
                if (state.selectedRobot?.id === action.payload.robotId && action.payload.destination) {
                    state.selectedRobot.latitude = action.payload.destination.lat;
                    state.selectedRobot.longitude = action.payload.destination.lon;
                }
            })

            // ============ RETURN TO BASE ============
            .addCase(returnRobotToBaseAsync.fulfilled, (state, action) => {
                const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
                if (index !== -1) {
                    const robot = state.robotList[index];
                    robot.status = 'idle';
                    robot.latitude = 12.65;
                    robot.longitude = -8.0;
                }
                if (state.selectedRobot?.id === action.payload.robotId) {
                    state.selectedRobot.status = 'idle';
                    state.selectedRobot.latitude = 12.65;
                    state.selectedRobot.longitude = -8.0;
                }
            });
    },
});

// ==================== EXPORT DES ACTIONS ====================

export const {
    initializeActionStatus,
    initializeCommandStatus,
    setSelectedRobot,
    setFilters,
    clearFilters,
    toggleRobotSelection,
    clearRobotSelection,
    clearError,
    updateRobotInList,
    addCommandToHistory,
    clearCommandHistory,
    resetRobotState,
} = robotSlice.actions;

// ==================== SELECTEURS ====================

export const selectRobotList = (state: RootState) => state.robots.robotList;
export const selectSelectedRobot = (state: RootState) => state.robots.selectedRobot;
export const selectRobotMetrics = (state: RootState) => state.robots.robotMetrics;
export const selectCommandHistory = (state: RootState) => state.robots.commandHistory;

export const selectRobotStatus = (state: RootState) => state.robots.status;
export const selectCommandStatus = (state: RootState) => state.robots.commandStatus;

export const selectFilters = (state: RootState) => state.robots.filters;
export const selectSelectedRobotIds = (state: RootState) => state.robots.selectedRobotIds;

export const selectError = (state: RootState) => state.robots.error;
export const selectCommandError = (state: RootState) => state.robots.commandError;

export const selectLastUpdated = (state: RootState) => state.robots.lastUpdated;

// Sélecteur pour les robots filtrés
export const selectFilteredRobots = (state: RootState) => {
    const { robotList, filters } = state.robots;

    return robotList.filter((robot) => {
        if (filters.status && robot.status !== filters.status) return false;
        if (filters.minBattery && robot.battery_level < filters.minBattery) return false;
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            return (
                robot.name.toLowerCase().includes(searchLower) ||
                robot.id.toLowerCase().includes(searchLower) ||
                (robot.model && robot.model.toLowerCase().includes(searchLower))
            );
        }
        return true;
    });
};

// Sélecteurs utilitaires
export const selectRobotsByStatus = (status: string) => (state: RootState) =>
    state.robots.robotList.filter(robot => robot.status === status);

export const selectRobotsWithLowBattery = (threshold: number = 20) => (state: RootState) =>
    state.robots.robotList.filter(robot => robot.battery_level < threshold);

export const selectAvailableRobots = (state: RootState) =>
    state.robots.robotList.filter(robot => robot.status === 'idle' || robot.status === 'charging');

// ==================== EXPORT DU REDUCER ====================

export default robotSlice.reducer;