// // import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
// // import * as robotApi from './robotApi';
// // import { IRobot, IRobotFilters, IRobotCommand, IRobotCreate, IRobotUpdate } from '../../type';

// // // ==================== TYPES DE L'ÉTAT ====================

// // interface RobotState {
// //     // Données
// //     robots: IRobot[];
// //     selectedRobot: IRobot | null;
// //     robotMetrics: any | null;
// //     commandHistory: any[];

// //     // État de chargement
// //     isLoading: boolean;
// //     isUpdating: boolean;
// //     isCommandPending: boolean;

// //     // Filtres et sélection
// //     filters: IRobotFilters;
// //     selectedRobotIds: string[];

// //     // Erreurs
// //     error: string | null;
// //     commandError: string | null;

// //     // Statistiques
// //     lastUpdated: string | null;
// //     status: "pending" | "success" | "failed" | "";
// // }

// // // ==================== ÉTAT INITIAL ====================

// // const initialState: RobotState = {
// //     robots: [],
// //     selectedRobot: null,
// //     robotMetrics: null,
// //     commandHistory: [],

// //     isLoading: false,
// //     isUpdating: false,
// //     isCommandPending: false,

// //     filters: {},
// //     selectedRobotIds: [],

// //     error: null,
// //     commandError: null,
// //     status: "",
// //     lastUpdated: null,
// // };

// // // ==================== THUNKS ASYNCHRONES ====================

// // // Récupérer tous les robots
// // export const fetchRobots = createAsyncThunk(
// //     'robots/fetchAll',
// //     async (_, { rejectWithValue }) => {
// //         try {
// //             const robots = await robotApi.getRobots();
// //             return robots;
// //         } catch (error: any) {
// //             return rejectWithValue(
// //                 error.message || 'Erreur lors du chargement des robots'
// //             );
// //         }
// //     }
// // );

// // // Récupérer un robot spécifique
// // export const fetchRobot = createAsyncThunk(
// //     'robots/fetchOne',
// //     async (robotId: string, { rejectWithValue }) => {
// //         try {
// //             const robot = await robotApi.getRobot(robotId);
// //             return robot;
// //         } catch (error: any) {
// //             return rejectWithValue(
// //                 error.message || 'Erreur lors du chargement du robot'
// //             );
// //         }
// //     }
// // );

// // // Créer un nouveau robot
// // export const createRobot = createAsyncThunk(
// //     'robots/create',
// //     async (robotData: IRobotCreate, { rejectWithValue }) => {
// //         try {
// //             const robot = await robotApi.createRobot(robotData);
// //             return robot;
// //         } catch (error: any) {
// //             return rejectWithValue(
// //                 error.message || 'Erreur lors de la création du robot'
// //             );
// //         }
// //     }
// // );

// // // Mettre à jour un robot
// // export const updateRobot = createAsyncThunk(
// //     'robots/update',
// //     async ({ id, data }: { id: string; data: IRobotUpdate }, { rejectWithValue }) => {
// //         try {
// //             const robot = await robotApi.updateRobot(id, data);
// //             return robot;
// //         } catch (error: any) {
// //             return rejectWithValue(
// //                 error.message || 'Erreur lors de la mise à jour du robot'
// //             );
// //         }
// //     }
// // );

// // // Supprimer un robot
// // export const deleteRobot = createAsyncThunk(
// //     'robots/delete',
// //     async (robotId: string, { rejectWithValue }) => {
// //         try {
// //             await robotApi.deleteRobot(robotId);
// //             return robotId;
// //         } catch (error: any) {
// //             return rejectWithValue(
// //                 error.message || 'Erreur lors de la suppression du robot'
// //             );
// //         }
// //     }
// // );

// // // Envoyer une commande au robot
// // export const sendRobotCommand = createAsyncThunk(
// //     'robots/sendCommand',
// //     async ({ robotId, command }: { robotId: string; command: IRobotCommand }, { rejectWithValue }) => {
// //         try {
// //             const response = await robotApi.controlRobot(robotId, command);
// //             return {
// //                 command,
// //                 response,
// //                 robotId,
// //             };
// //         } catch (error: any) {
// //             return rejectWithValue({
// //                 error: error.message || 'Erreur lors de l\'envoi de la commande',
// //                 command,
// //                 robotId,
// //             });
// //         }
// //     }
// // );

// // // Commandes prédéfinies
// // export const startRobotMission = createAsyncThunk(
// //     'robots/startMission',
// //     async (robotId: string, { rejectWithValue }) => {
// //         try {
// //             const command = robotApi.RobotCommands.startMission();
// //             const response = await robotApi.controlRobot(robotId, command);
// //             return {
// //                 command,
// //                 response,
// //                 robotId,
// //             };
// //         } catch (error: any) {
// //             return rejectWithValue({
// //                 error: error.message || 'Erreur lors du démarrage de la mission',
// //                 robotId,
// //             });
// //         }
// //     }
// // );

// // export const stopRobotMission = createAsyncThunk(
// //     'robots/stopMission',
// //     async (robotId: string, { rejectWithValue }) => {
// //         try {
// //             const command = robotApi.RobotCommands.stopMission();
// //             const response = await robotApi.controlRobot(robotId, command);
// //             return {
// //                 command,
// //                 response,
// //                 robotId,
// //             };
// //         } catch (error: any) {
// //             return rejectWithValue({
// //                 error: error.message || 'Erreur lors de l\'arrêt de la mission',
// //                 robotId,
// //             });
// //         }
// //     }
// // );

// // export const chargeRobot = createAsyncThunk(
// //     'robots/charge',
// //     async (robotId: string, { rejectWithValue }) => {
// //         try {
// //             const command = robotApi.RobotCommands.charge();
// //             const response = await robotApi.controlRobot(robotId, command);
// //             return {
// //                 command,
// //                 response,
// //                 robotId,
// //             };
// //         } catch (error: any) {
// //             return rejectWithValue({
// //                 error: error.message || 'Erreur lors du démarrage de la charge',
// //                 robotId,
// //             });
// //         }
// //     }
// // );

// // export const moveRobotTo = createAsyncThunk(
// //     'robots/moveTo',
// //     async ({ robotId, lat, lon }: { robotId: string; lat: number; lon: number }, { rejectWithValue }) => {
// //         try {
// //             const command = robotApi.RobotCommands.moveTo(lat, lon);
// //             const response = await robotApi.controlRobot(robotId, command);
// //             return {
// //                 command,
// //                 response,
// //                 robotId,
// //                 destination: { lat, lon },
// //             };
// //         } catch (error: any) {
// //             return rejectWithValue({
// //                 error: error.message || 'Erreur lors du déplacement du robot',
// //                 robotId,
// //                 destination: { lat, lon },
// //             });
// //         }
// //     }
// // );

// // export const returnRobotToBase = createAsyncThunk(
// //     'robots/returnToBase',
// //     async (robotId: string, { rejectWithValue }) => {
// //         try {
// //             const command = robotApi.RobotCommands.returnToBase();
// //             const response = await robotApi.controlRobot(robotId, command);
// //             return {
// //                 command,
// //                 response,
// //                 robotId,
// //             };
// //         } catch (error: any) {
// //             return rejectWithValue({
// //                 error: error.message || 'Erreur lors du retour à la base',
// //                 robotId,
// //             });
// //         }
// //     }
// // );

// // // ==================== SLICE ====================

// // const robotSlice = createSlice({
// //     name: 'robots',
// //     initialState,
// //     reducers: {
// //         setSelectedRobot: (state, action: PayloadAction<IRobot | null>) => {
// //             state.selectedRobot = action.payload;
// //         },

// //         setFilters: (state, action: PayloadAction<IRobotFilters>) => {
// //             state.filters = action.payload;
// //         },

// //         clearFilters: (state) => {
// //             state.filters = {};
// //         },
// //         initializeActionStatus: (state) => {
// //             state.status = "";
// //         },
// //         toggleRobotSelection: (state, action: PayloadAction<string>) => {
// //             const robotId = action.payload;
// //             if (state.selectedRobotIds.includes(robotId)) {
// //                 state.selectedRobotIds = state.selectedRobotIds.filter(id => id !== robotId);
// //             } else {
// //                 state.selectedRobotIds.push(robotId);
// //             }
// //         },

// //         clearRobotSelection: (state) => {
// //             state.selectedRobotIds = [];
// //         },

// //         clearError: (state) => {
// //             state.error = null;
// //             state.commandError = null;
// //         },

// //         updateRobotInList: (state, action: PayloadAction<IRobot>) => {
// //             const index = state.robots.findIndex(r => r.id === action.payload.id);
// //             if (index !== -1) {
// //                 state.robots[index] = action.payload;
// //             }
// //             if (state.selectedRobot?.id === action.payload.id) {
// //                 state.selectedRobot = action.payload;
// //             }
// //         },

// //         addCommandToHistory: (state, action: PayloadAction<any>) => {
// //             state.commandHistory.unshift({
// //                 ...action.payload,
// //                 timestamp: new Date().toISOString(),
// //             });
// //         },

// //         clearCommandHistory: (state) => {
// //             state.commandHistory = [];
// //         },

// //         resetRobotState: (state) => {
// //             return initialState;
// //         },
// //     },
// //     extraReducers: (builder) => {
// //         builder
// //             // ============ FETCH ROBOTS ============
// //             .addCase(fetchRobots.pending, (state) => {
// //                 state.isLoading = true;
// //                 state.error = null;
// //             })
// //             .addCase(fetchRobots.fulfilled, (state, action) => {
// //                 state.isLoading = false;
// //                 state.robots = action.payload;
// //                 state.lastUpdated = new Date().toISOString();
// //             })
// //             .addCase(fetchRobots.rejected, (state, action) => {
// //                 state.isLoading = false;
// //                 state.error = action.payload as string;
// //             })

// //             // ============ FETCH SINGLE ROBOT ============
// //             .addCase(fetchRobot.fulfilled, (state, action) => {
// //                 const index = state.robots.findIndex(r => r.id === action.payload.id);
// //                 if (index !== -1) {
// //                     state.robots[index] = action.payload;
// //                 } else {
// //                     state.robots.push(action.payload);
// //                 }

// //                 if (state.selectedRobot?.id === action.payload.id) {
// //                     state.selectedRobot = action.payload;
// //                 }
// //             })

// //             // ============ CREATE ROBOT ============
// //             .addCase(createRobot.pending, (state) => {
// //                 state.isUpdating = true;
// //                 state.error = null;
// //             })
// //             .addCase(createRobot.fulfilled, (state, action) => {
// //                 state.isUpdating = false;
// //                 state.robots.unshift(action.payload);
// //                 state.selectedRobot = action.payload;
// //             })
// //             .addCase(createRobot.rejected, (state, action) => {
// //                 state.isUpdating = false;
// //                 state.error = action.payload as string;
// //             })

// //             // ============ UPDATE ROBOT ============
// //             .addCase(updateRobot.pending, (state) => {
// //                 state.isUpdating = true;
// //                 state.error = null;
// //             })
// //             .addCase(updateRobot.fulfilled, (state, action) => {
// //                 state.isUpdating = false;
// //                 const index = state.robots.findIndex(r => r.id === action.payload.id);
// //                 if (index !== -1) {
// //                     state.robots[index] = action.payload;
// //                 }

// //                 if (state.selectedRobot?.id === action.payload.id) {
// //                     state.selectedRobot = action.payload;
// //                 }
// //             })
// //             .addCase(updateRobot.rejected, (state, action) => {
// //                 state.isUpdating = false;
// //                 state.error = action.payload as string;
// //             })

// //             // ============ DELETE ROBOT ============
// //             .addCase(deleteRobot.fulfilled, (state, action) => {
// //                 state.robots = state.robots.filter(r => r.id !== action.payload);
// //                 state.selectedRobotIds = state.selectedRobotIds.filter(id => id !== action.payload);

// //                 if (state.selectedRobot?.id === action.payload) {
// //                     state.selectedRobot = null;
// //                 }
// //             })

// //             // ============ SEND COMMAND ============
// //             .addCase(sendRobotCommand.pending, (state) => {
// //                 state.isCommandPending = true;
// //                 state.commandError = null;
// //             })
// //             .addCase(sendRobotCommand.fulfilled, (state, action) => {
// //                 state.isCommandPending = false;

// //                 // Ajouter à l'historique
// //                 state.commandHistory.unshift({
// //                     ...action.payload,
// //                     timestamp: new Date().toISOString(),
// //                     success: true,
// //                 });

// //                 // Mettre à jour le robot si la réponse contient des données
// //                 if (action.payload.response) {
// //                     const index = state.robots.findIndex(r => r.id === action.payload.robotId);
// //                     if (index !== -1) {
// //                         state.robots[index] = action.payload.response;
// //                     }
// //                     if (state.selectedRobot?.id === action.payload.robotId) {
// //                         state.selectedRobot = action.payload.response;
// //                     }
// //                 }
// //             })
// //             .addCase(sendRobotCommand.rejected, (state, action) => {
// //                 state.isCommandPending = false;
// //                 const errorData = action.payload as any;
// //                 state.commandError = errorData.error;

// //                 // Ajouter à l'historique même en cas d'erreur
// //                 state.commandHistory.unshift({
// //                     command: errorData.command,
// //                     robotId: errorData.robotId,
// //                     timestamp: new Date().toISOString(),
// //                     success: false,
// //                     error: errorData.error,
// //                 });
// //             })

// //             // ============ COMMANDES PRÉDÉFINIES ============
// //             .addCase(startRobotMission.fulfilled, (state, action) => {
// //                 const index = state.robots.findIndex(r => r.id === action.payload.robotId);
// //                 if (index !== -1) {
// //                     state.robots[index].status = 'on_mission';
// //                 }
// //                 if (state.selectedRobot?.id === action.payload.robotId) {
// //                     state.selectedRobot.status = 'on_mission';
// //                 }
// //             })

// //             .addCase(stopRobotMission.fulfilled, (state, action) => {
// //                 const index = state.robots.findIndex(r => r.id === action.payload.robotId);
// //                 if (index !== -1) {
// //                     state.robots[index].status = 'idle';
// //                 }
// //                 if (state.selectedRobot?.id === action.payload.robotId) {
// //                     state.selectedRobot.status = 'idle';
// //                 }
// //             })

// //             .addCase(chargeRobot.fulfilled, (state, action) => {
// //                 const index = state.robots.findIndex(r => r.id === action.payload.robotId);
// //                 if (index !== -1) {
// //                     state.robots[index].status = 'charging';
// //                 }
// //                 if (state.selectedRobot?.id === action.payload.robotId) {
// //                     state.selectedRobot.status = 'charging';
// //                 }
// //             })

// //             .addCase(moveRobotTo.fulfilled, (state, action) => {
// //                 const index = state.robots.findIndex(r => r.id === action.payload.robotId);
// //                 if (index !== -1 && action.payload.destination) {
// //                     const robot = state.robots[index];
// //                     robot.latitude = action.payload.destination.lat;
// //                     robot.longitude = action.payload.destination.lon;

// //                     // Mettre à jour les alias si existent
// //                     if (robot.lat !== undefined) robot.lat = action.payload.destination.lat;
// //                     if (robot.lon !== undefined) robot.lon = action.payload.destination.lon;

// //                     // Mettre à jour la position structurée si existente
// //                     if (robot.position) {
// //                         robot.position.latitude = action.payload.destination.lat;
// //                         robot.position.longitude = action.payload.destination.lon;
// //                     }
// //                 }
// //                 if (state.selectedRobot?.id === action.payload.robotId && action.payload.destination) {
// //                     state.selectedRobot.latitude = action.payload.destination.lat;
// //                     state.selectedRobot.longitude = action.payload.destination.lon;
// //                 }
// //             })

// //             .addCase(returnRobotToBase.fulfilled, (state, action) => {
// //                 const index = state.robots.findIndex(r => r.id === action.payload.robotId);
// //                 if (index !== -1) {
// //                     const robot = state.robots[index];
// //                     robot.status = 'idle';
// //                     robot.latitude = 12.65;
// //                     robot.longitude = -8.0;

// //                     // Mettre à jour les alias
// //                     if (robot.lat !== undefined) robot.lat = 12.65;
// //                     if (robot.lon !== undefined) robot.lon = -8.0;

// //                     // Mettre à jour la position structurée
// //                     if (robot.position) {
// //                         robot.position.latitude = 12.65;
// //                         robot.position.longitude = -8.0;
// //                     }
// //                 }
// //                 if (state.selectedRobot?.id === action.payload.robotId) {
// //                     state.selectedRobot.status = 'idle';
// //                     state.selectedRobot.latitude = 12.65;
// //                     state.selectedRobot.longitude = -8.0;
// //                 }
// //             });
// //     },
// // });

// // // ==================== SELECTEURS ====================

// // export const selectAllRobots = (state: { robots: RobotState }) => state.robots.robots;
// // export const selectRobotById = (id: string) => (state: { robots: RobotState }) =>
// //     state.robots.robots.find(r => r.id === id);
// // export const selectSelectedRobot = (state: { robots: RobotState }) => state.robots.selectedRobot;
// // export const selectRobotMetrics = (state: { robots: RobotState }) => state.robots.robotMetrics;
// // export const selectCommandHistory = (state: { robots: RobotState }) => state.robots.commandHistory;

// // export const selectFilteredRobots = (state: { robots: RobotState }) => {
// //     const { robots, filters } = state.robots;

// //     return robots.filter(robot => {
// //         if (filters.status && robot.status !== filters.status) return false;
// //         if (filters.minBattery && robot.battery_level < filters.minBattery) return false;
// //         if (filters.search) {
// //             const searchLower = filters.search.toLowerCase();
// //             return (
// //                 robot.name.toLowerCase().includes(searchLower) ||
// //                 robot.id.toLowerCase().includes(searchLower) ||
// //                 (robot.model && robot.model.toLowerCase().includes(searchLower))
// //             );
// //         }
// //         return true;
// //     });
// // };

// // export const selectRobotsByStatus = (status: string) => (state: { robots: RobotState }) =>
// //     state.robots.robots.filter(robot => robot.status === status);

// // export const selectRobotsWithLowBattery = (threshold: number = 20) => (state: { robots: RobotState }) =>
// //     state.robots.robots.filter(robot => robot.battery_level < threshold);

// // export const selectAvailableRobots = (state: { robots: RobotState }) =>
// //     state.robots.robots.filter(robot => robot.status === 'idle' || robot.status === 'charging');

// // export const selectIsLoading = (state: { robots: RobotState }) => state.robots.isLoading;
// // export const selectIsUpdating = (state: { robots: RobotState }) => state.robots.isUpdating;
// // export const selectIsCommandPending = (state: { robots: RobotState }) => state.robots.isCommandPending;
// // export const selectError = (state: { robots: RobotState }) => state.robots.error;
// // export const selectCommandError = (state: { robots: RobotState }) => state.robots.commandError;
// // export const selectLastUpdated = (state: { robots: RobotState }) => state.robots.lastUpdated;
// // export const selectSelectedRobotIds = (state: { robots: RobotState }) => state.robots.selectedRobotIds;

// // // ==================== EXPORTS ====================

// // export const {
// //     setSelectedRobot,
// //     setFilters,
// //     clearFilters,
// //     toggleRobotSelection,
// //     clearRobotSelection,
// //     clearError,
// //     updateRobotInList,
// //     addCommandToHistory,
// //     clearCommandHistory,
// //     resetRobotState,
// // } = robotSlice.actions;

// // export default robotSlice.reducer;

// import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
// import { RootState } from "../../app/store";
// import * as robotApi from './robotApi';
// import { IRobot, IRobotFilters, IRobotCommand, IRobotCreate, IRobotUpdate } from '../../type';
// import { sortedArray } from "../../helpers/objectMapper";

// // ==================== TYPES DE L'ÉTAT ====================

// interface RobotState {
//     robotList: IRobot[];
//     selectedRobot: IRobot | null;
//     robotMetrics: any | null;
//     commandHistory: any[];

//     // État de chargement global
//     status: "pending" | "success" | "failed" | "";

//     // État spécifique pour les commandes
//     commandStatus: "pending" | "success" | "failed" | "";

//     // Filtres et sélection
//     filters: IRobotFilters;
//     selectedRobotIds: string[];

//     // Erreurs
//     error: string | null;
//     commandError: string | null;

//     // Statistiques
//     lastUpdated: string | null;
// }

// // ==================== ÉTAT INITIAL ====================

// const initialState: RobotState = {
//     robotList: [],
//     selectedRobot: null,
//     robotMetrics: null,
//     commandHistory: [],

//     status: "",
//     commandStatus: "",

//     filters: {},
//     selectedRobotIds: [],

//     error: null,
//     commandError: null,

//     lastUpdated: null,
// };

// // ==================== THUNKS ASYNCHRONES ====================

// // Récupérer tous les robots
// export const fetchRobotsAsync = createAsyncThunk(
//     "robot/getAll",
//     async () => {
//         const response = await robotApi.getRobots();
//         return response.data; // This is now properly typed
//     }
// );

// // Récupérer un robot spécifique
// export const fetchRobotAsync = createAsyncThunk(
//     "robot/getOne",
//     async (robotId: string) => {
//         const response = await robotApi.getRobot(robotId);
//         return response.data || response;
//     }
// );

// // Créer un nouveau robot
// export const createRobotAsync = createAsyncThunk(
//     "robot/create",
//     async (robotData: IRobotCreate) => {
//         const response = await robotApi.createRobot(robotData);
//         return response.data;
//     }
// );

// // Mettre à jour un robot
// export const updateRobotAsync = createAsyncThunk(
//     "robot/update",
//     async ({ id, data }: { id: string; data: IRobotUpdate }) => {
//         const response = await robotApi.updateRobot(id, data);
//         return response.data || response;
//     }
// );

// // Supprimer un robot
// export const deleteRobotAsync = createAsyncThunk(
//     "robot/delete",
//     async (robotId: string) => {
//         const response = await robotApi.deleteRobot(robotId);
//         return response.data || response;
//     }
// );

// // Envoyer une commande au robot
// export const sendRobotCommandAsync = createAsyncThunk(
//     "robot/sendCommand",
//     async ({ robotId, command }: { robotId: string; command: IRobotCommand }) => {
//         const response = await robotApi.controlRobot(robotId, command);
//         return {
//             command,
//             response: response.data || response,
//             robotId,
//         };
//     }
// );

// // Commandes prédéfinies
// export const startRobotMissionAsync = createAsyncThunk(
//     "robot/startMission",
//     async (robotId: string) => {
//         const command = robotApi.RobotCommands.startMission();
//         const response = await robotApi.controlRobot(robotId, command);
//         return {
//             command,
//             response: response.data,
//             robotId,
//         };
//     }
// );

// export const stopRobotMissionAsync = createAsyncThunk(
//     "robot/stopMission",
//     async (robotId: string) => {
//         const command = robotApi.RobotCommands.stopMission();
//         const response = await robotApi.controlRobot(robotId, command);
//         return {
//             command,
//             response: response.data || response,
//             robotId,
//         };
//     }
// );

// export const chargeRobotAsync = createAsyncThunk(
//     "robot/charge",
//     async (robotId: string) => {
//         const command = robotApi.RobotCommands.charge();
//         const response = await robotApi.controlRobot(robotId, command);
//         return {
//             command,
//             response: response.data || response,
//             robotId,
//         };
//     }
// );

// export const moveRobotToAsync = createAsyncThunk(
//     "robot/moveTo",
//     async ({ robotId, lat, lon }: { robotId: string; lat: number; lon: number }) => {
//         const command = robotApi.RobotCommands.moveTo(lat, lon);
//         const response = await robotApi.controlRobot(robotId, command);
//         return {
//             command,
//             response: response.data || response,
//             robotId,
//             destination: { lat, lon },
//         };
//     }
// );

// export const returnRobotToBaseAsync = createAsyncThunk(
//     "robot/returnToBase",
//     async (robotId: string) => {
//         const command = robotApi.RobotCommands.returnToBase();
//         const response = await robotApi.controlRobot(robotId, command);
//         return {
//             command,
//             response: response.data || response,
//             robotId,
//         };
//     }
// );

// // ==================== SLICE ====================

// export const robotSlice = createSlice({
//     name: "robot",
//     initialState,
//     reducers: {
//         // Initialiser le statut des actions
//         initializeActionStatus: (state) => {
//             state.status = "";
//         },

//         // Initialiser le statut des commandes
//         initializeCommandStatus: (state) => {
//             state.commandStatus = "";
//         },

//         // Sélectionner un robot
//         setSelectedRobot: (state, action: PayloadAction<IRobot | null>) => {
//             state.selectedRobot = action.payload;
//         },

//         // Définir les filtres
//         setFilters: (state, action: PayloadAction<IRobotFilters>) => {
//             state.filters = action.payload;
//         },

//         // Réinitialiser les filtres
//         clearFilters: (state) => {
//             state.filters = {};
//         },

//         // Basculer la sélection d'un robot
//         toggleRobotSelection: (state, action: PayloadAction<string>) => {
//             const robotId = action.payload;
//             if (state.selectedRobotIds.includes(robotId)) {
//                 state.selectedRobotIds = state.selectedRobotIds.filter(id => id !== robotId);
//             } else {
//                 state.selectedRobotIds.push(robotId);
//             }
//         },

//         // Effacer la sélection des robots
//         clearRobotSelection: (state) => {
//             state.selectedRobotIds = [];
//         },

//         // Effacer les erreurs
//         clearError: (state) => {
//             state.error = null;
//             state.commandError = null;
//         },

//         // Mettre à jour un robot dans la liste
//         updateRobotInList: (state, action: PayloadAction<IRobot>) => {
//             const index = state.robotList.findIndex(r => r.id === action.payload.id);
//             if (index !== -1) {
//                 state.robotList[index] = action.payload;
//             }
//             if (state.selectedRobot?.id === action.payload.id) {
//                 state.selectedRobot = action.payload;
//             }
//         },

//         // Ajouter une commande à l'historique
//         addCommandToHistory: (state, action: PayloadAction<any>) => {
//             state.commandHistory.unshift({
//                 ...action.payload,
//                 timestamp: new Date().toISOString(),
//             });
//         },

//         // Effacer l'historique des commandes
//         clearCommandHistory: (state) => {
//             state.commandHistory = [];
//         },

//         // Réinitialiser l'état
//         resetRobotState: (state) => {
//             return initialState;
//         },
//     },
//     extraReducers: (builder) => {
//         builder
//             // ============ FETCH ALL ROBOTS ============
//             .addCase(fetchRobotsAsync.pending, (state) => {
//                 state.status = "pending";
//                 state.error = null;
//             })
//             .addCase(fetchRobotsAsync.fulfilled, (state, action) => {
//                 state.status = "success";
//                 state.robotList = sortedArray(action.payload) as IRobot[];
//                 state.lastUpdated = new Date().toISOString();
//             })
//             .addCase(fetchRobotsAsync.rejected, (state, action) => {
//                 state.status = "failed";
//                 state.error = action.error.message || "Erreur lors du chargement des robots";
//             })

//             // ============ FETCH SINGLE ROBOT ============
//             .addCase(fetchRobotAsync.pending, (state) => {
//                 state.status = "pending";
//             })
//             .addCase(fetchRobotAsync.fulfilled, (state, action) => {
//                 state.status = "success";
//                 const index = state.robotList.findIndex(r => r.id === action.payload.id);
//                 if (index !== -1) {
//                     state.robotList[index] = action.payload;
//                 } else {
//                     state.robotList.push(action.payload);
//                 }
//             })
//             .addCase(fetchRobotAsync.rejected, (state, action) => {
//                 state.status = "failed";
//                 state.error = action.error.message || "Erreur lors du chargement du robot";
//             })

//             // ============ CREATE ROBOT ============
//             .addCase(createRobotAsync.pending, (state) => {
//                 state.status = "pending";
//             })
//             .addCase(createRobotAsync.fulfilled, (state, action) => {
//                 state.status = "success";
//                 state.robotList.unshift(action.payload);
//                 state.selectedRobot = action.payload;
//             })
//             .addCase(createRobotAsync.rejected, (state, action) => {
//                 state.status = "failed";
//                 state.error = action.error.message || "Erreur lors de la création du robot";
//             })

//             // ============ UPDATE ROBOT ============
//             .addCase(updateRobotAsync.pending, (state) => {
//                 state.status = "pending";
//             })
//             .addCase(updateRobotAsync.fulfilled, (state, action) => {
//                 state.status = "success";
//                 const index = state.robotList.findIndex(r => r.id === action.payload.id);
//                 if (index !== -1) {
//                     state.robotList[index] = action.payload;
//                 }
//                 if (state.selectedRobot?.id === action.payload.id) {
//                     state.selectedRobot = action.payload;
//                 }
//             })
//             .addCase(updateRobotAsync.rejected, (state, action) => {
//                 state.status = "failed";
//                 state.error = action.error.message || "Erreur lors de la mise à jour du robot";
//             })


//             // ============ DELETE ROBOT ============
//             .addCase(deleteRobotAsync.pending, (state) => {
//                 state.status = "pending";
//             })
//             .addCase(deleteRobotAsync.fulfilled, (state, action) => {
//                 state.status = "success";
//                 const robotId = action.meta.arg; // Get robotId from the thunk argument
//                 state.robotList = state.robotList.filter(r => r.id !== robotId);
//                 state.selectedRobotIds = state.selectedRobotIds.filter(id => id !== robotId);

//                 if (state.selectedRobot?.id === robotId) {
//                     state.selectedRobot = null;
//                 }
//             })
//             .addCase(deleteRobotAsync.rejected, (state, action) => {
//                 state.status = "failed";
//                 state.error = action.error.message || "Erreur lors de la suppression du robot";
//             })


//             // ============ SEND COMMAND ============
//             .addCase(sendRobotCommandAsync.pending, (state) => {
//                 state.commandStatus = "pending";
//                 state.commandError = null;
//             })
//             .addCase(sendRobotCommandAsync.fulfilled, (state, action) => {
//                 state.commandStatus = "success";

//                 // Ajouter à l'historique
//                 state.commandHistory.unshift({
//                     ...action.payload,
//                     timestamp: new Date().toISOString(),
//                     success: true,
//                 });

//                 // Mettre à jour le robot dans la liste
//                 if (action.payload.response) {
//                     const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
//                     if (index !== -1) {
//                         state.robotList[index] = { ...state.robotList[index], ...action.payload.response };
//                     }
//                     if (state.selectedRobot?.id === action.payload.robotId) {
//                         state.selectedRobot = { ...state.selectedRobot, ...action.payload.response };
//                     }
//                 }
//             })
//             .addCase(sendRobotCommandAsync.rejected, (state, action) => {
//                 state.commandStatus = "failed";
//                 state.commandError = action.error.message || "Erreur lors de l'envoi de la commande";

//                 // Ajouter à l'historique même en cas d'erreur
//                 state.commandHistory.unshift({
//                     robotId: action.meta.arg.robotId,
//                     command: action.meta.arg.command,
//                     timestamp: new Date().toISOString(),
//                     success: false,
//                     error: action.error.message,
//                 });
//             })

//             // ============ START MISSION ============
//             .addCase(startRobotMissionAsync.fulfilled, (state, action) => {
//                 const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
//                 if (index !== -1) {
//                     state.robotList[index].status = 'on_mission';
//                 }
//                 if (state.selectedRobot?.id === action.payload.robotId) {
//                     state.selectedRobot.status = 'on_mission';
//                 }
//             })

//             // ============ STOP MISSION ============
//             .addCase(stopRobotMissionAsync.fulfilled, (state, action) => {
//                 const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
//                 if (index !== -1) {
//                     state.robotList[index].status = 'idle';
//                 }
//                 if (state.selectedRobot?.id === action.payload.robotId) {
//                     state.selectedRobot.status = 'idle';
//                 }
//             })

//             // ============ CHARGE ROBOT ============
//             .addCase(chargeRobotAsync.fulfilled, (state, action) => {
//                 const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
//                 if (index !== -1) {
//                     state.robotList[index].status = 'charging';
//                 }
//                 if (state.selectedRobot?.id === action.payload.robotId) {
//                     state.selectedRobot.status = 'charging';
//                 }
//             })

//             // ============ MOVE ROBOT TO ============
//             .addCase(moveRobotToAsync.fulfilled, (state, action) => {
//                 const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
//                 if (index !== -1 && action.payload.destination) {
//                     const robot = state.robotList[index];
//                     robot.latitude = action.payload.destination.lat;
//                     robot.longitude = action.payload.destination.lon;
//                 }
//                 if (state.selectedRobot?.id === action.payload.robotId && action.payload.destination) {
//                     state.selectedRobot.latitude = action.payload.destination.lat;
//                     state.selectedRobot.longitude = action.payload.destination.lon;
//                 }
//             })

//             // ============ RETURN TO BASE ============
//             .addCase(returnRobotToBaseAsync.fulfilled, (state, action) => {
//                 const index = state.robotList.findIndex(r => r.id === action.payload.robotId);
//                 if (index !== -1) {
//                     const robot = state.robotList[index];
//                     robot.status = 'idle';
//                     robot.latitude = 12.65;
//                     robot.longitude = -8.0;
//                 }
//                 if (state.selectedRobot?.id === action.payload.robotId) {
//                     state.selectedRobot.status = 'idle';
//                     state.selectedRobot.latitude = 12.65;
//                     state.selectedRobot.longitude = -8.0;
//                 }
//             });
//     },
// });

// // ==================== EXPORT DES ACTIONS ====================

// export const {
//     initializeActionStatus,
//     initializeCommandStatus,
//     setSelectedRobot,
//     setFilters,
//     clearFilters,
//     toggleRobotSelection,
//     clearRobotSelection,
//     clearError,
//     updateRobotInList,
//     addCommandToHistory,
//     clearCommandHistory,
//     resetRobotState,
// } = robotSlice.actions;

// // ==================== SELECTEURS ====================

// export const selectRobotList = (state: RootState) => state.robots.robotList;
// export const selectSelectedRobot = (state: RootState) => state.robots.selectedRobot;
// export const selectRobotMetrics = (state: RootState) => state.robots.robotMetrics;
// export const selectCommandHistory = (state: RootState) => state.robots.commandHistory;

// export const selectRobotStatus = (state: RootState) => state.robots.status;
// export const selectCommandStatus = (state: RootState) => state.robots.commandStatus;

// export const selectFilters = (state: RootState) => state.robots.filters;
// export const selectSelectedRobotIds = (state: RootState) => state.robots.selectedRobotIds;

// export const selectError = (state: RootState) => state.robots.error;
// export const selectCommandError = (state: RootState) => state.robots.commandError;

// export const selectLastUpdated = (state: RootState) => state.robots.lastUpdated;

// // Sélecteur pour les robots filtrés
// export const selectFilteredRobots = (state: RootState) => {
//     const { robotList, filters } = state.robots;

//     return robotList.filter((robot: any) => {
//         if (filters.status && robot.status !== filters.status) return false;
//         if (filters.minBattery && robot.battery_level < filters.minBattery) return false;
//         if (filters.search) {
//             const searchLower = filters.search.toLowerCase();
//             return (
//                 robot.name.toLowerCase().includes(searchLower) ||
//                 robot.id.toLowerCase().includes(searchLower) ||
//                 (robot.model && robot.model.toLowerCase().includes(searchLower))
//             );
//         }
//         return true;
//     });
// };

// // Sélecteurs utilitaires
// export const selectRobotsByStatus = (status: string) => (state: RootState) =>
//     state.robots.robotList.filter(robot => robot.status === status);

// export const selectRobotsWithLowBattery = (threshold: number = 20) => (state: RootState) =>
//     state.robots.robotList.filter(robot => robot.battery_level < threshold);

// export const selectAvailableRobots = (state: RootState) =>
//     state.robots.robotList.filter(robot => robot.status === 'idle' || robot.status === 'charging');

// // ==================== EXPORT DU REDUCER ====================

// export default robotSlice.reducer;

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../../app/store";
import * as robotApi from './robotApi';
import { IRobot, IRobotFilters, IRobotCommand, IRobotCreate, IRobotUpdate, IApiResponse } from '../../type';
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
                const robotData = action.payload; // Now it's IRobot, not IApiResponse
                const index = state.robotList.findIndex(r => r.id === robotData.id);
                if (index !== -1) {
                    state.robotList[index] = robotData;
                } else {
                    state.robotList.push(robotData);
                }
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