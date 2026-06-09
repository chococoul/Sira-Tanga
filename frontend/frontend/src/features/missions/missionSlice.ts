import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../../app/store";
// import { IMission, IMissionCreate, IMissionUpdate } from "../../type";
import * as missionApi from "./missionApi";
import { sortedArray } from "../../helpers/objectMapper";

interface MissionState {
    missionList: IMission[];
    selectedMission: IMission | null;
    missionMetrics: any | null;
    commandHistory: any[];

    status: "pending" | "success" | "failed" | "";
    commandStatus: "pending" | "success" | "failed" | "";

    selectedMissionIds: string[];

    error: string | null;
    commandError: string | null;

    lastUpdated: string | null;
}

const initialState: MissionState = {
    missionList: [],
    selectedMission: null,
    missionMetrics: null,
    commandHistory: [],

    status: "",
    commandStatus: "",
    selectedMissionIds: [],

    error: null,
    commandError: null,

    lastUpdated: null,
};

/* ============================
   🚀 ASYNC THUNKS (missionApi)
================================ */

// Fetch all missions
export const fetchMissionsAsync = createAsyncThunk<IMission[]>(
    "mission/fetchAll",
    async (_, thunkAPI) => {
        try {
            return await missionApi.listMissions(); // returns IMission[]
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Fetch one mission
export const fetchMissionAsync = createAsyncThunk<IMission, string>(
    "mission/getOne",
    async (id, thunkAPI) => {
        try {
            return await missionApi.getMission(id); // returns IMission
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Create a mission
export const createMissionAsync = createAsyncThunk<IMission, IMissionCreate>(
    "mission/create",
    async (missionData, thunkAPI) => {
        try {
            return await missionApi.createMission(missionData);
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Update a mission
export const updateMissionAsync = createAsyncThunk<
    IMission,
    { id: string; data: IMissionUpdate }
>(
    "mission/update", async ({ id, data }, thunkAPI) => {
        try {
            return await missionApi.updateMission(id, data);
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Delete a mission
export const deleteMissionAsync = createAsyncThunk<string, string>(
    "mission/delete",
    async (missionId, thunkAPI) => {
        try {
            await missionApi.deleteMission(missionId);
            return missionId;
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Thunks d’action (start / complete / cancel)
export const startMissionAsync = createAsyncThunk<
    IMission,          // ce que tu veux conserver dans le state à la fin
    string,            // payload: l'id de la mission
    { rejectValue: string }
>(
    "mission/start",
    async (id, thunkAPI) => {
        try {
            // Le back peut renvoyer { message, mission } ou directement la mission
            const res = await missionApi.startMission(id) as any;
            return (res?.mission as IMission) ?? (res as IMission);
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err?.response?.data?.detail || err.message || "Start failed");
        }
    }
);

export const completeMissionAsync = createAsyncThunk<
    IMission,
    string,
    { rejectValue: string }
>(
    "mission/complete",
    async (id, thunkAPI) => {
        try {
            const res = await missionApi.completeMission(id) as any;
            return (res?.mission as IMission) ?? (res as IMission);
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err?.response?.data?.detail || err.message || "Complete failed");
        }
    }
);

export const cancelMissionAsync = createAsyncThunk<
    IMission,
    string,
    { rejectValue: string }
>(
    "mission/cancel",
    async (id, thunkAPI) => {
        try {
            const res = await missionApi.cancelMission(id) as any;
            return (res?.mission as IMission) ?? (res as IMission);
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err?.response?.data?.detail || err.message || "Cancel failed");
        }
    }
);

/* ============================
   🚀 SLICE
================================ */

export const missionSlice = createSlice({
    name: "mission",
    initialState,
    reducers: {
        initializeActionStatus: (state) => {
            state.status = "";
        },
        initializeCommandStatus: (state) => {
            state.commandStatus = "";
        },
        setSelectedMission: (state, action: PayloadAction<IMission | null>) => {
            state.selectedMission = action.payload;
        },
        toggleMissionSelection: (state, action: PayloadAction<string>) => {
            const id = action.payload;
            if (state.selectedMissionIds.includes(id)) {
                state.selectedMissionIds = state.selectedMissionIds.filter(x => x !== id);
            } else {
                state.selectedMissionIds.push(id);
            }
        },
        clearMissionSelection: (state) => {
            state.selectedMissionIds = [];
        },
        clearError: (state) => {
            state.error = null;
            state.commandError = null;
        },
        updateMissionInList: (state, action: PayloadAction<IMission>) => {
            const mission = action.payload;
            const idx = state.missionList.findIndex(m => m.id === mission.id);
            if (idx !== -1) state.missionList[idx] = mission;
            if (state.selectedMission?.id === mission.id) {
                state.selectedMission = mission;
            }
        },
        addCommandToHistory: (state, action: PayloadAction<any>) => {
            state.commandHistory.unshift({
                ...action.payload,
                timestamp: new Date().toISOString(),
            });
        },
        clearCommandHistory: (state) => {
            state.commandHistory = [];
        },
        resetMissionState: () => initialState,
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchMissionsAsync.pending, (state) => {
                state.status = "pending";
                state.error = null;
            })
            .addCase(fetchMissionsAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.missionList = sortedArray(action.payload) as IMission[];
                state.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchMissionsAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload as string;
            })
            // ============ FETCH SINGLE MISSION ============
            .addCase(fetchMissionAsync.pending, (state) => {
                state.status = "pending";
                state.selectedMission = null;
            })
            .addCase(fetchMissionAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.selectedMission = action.payload; // ✅ IMPORTANT !!!
            })
            .addCase(fetchMissionAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload as string;
                state.selectedMission = null;
            })
            .addCase(createMissionAsync.fulfilled, (state, action) => {
                state.missionList.unshift(action.payload);
            })

            .addCase(updateMissionAsync.fulfilled, (state, action) => {
                const idx = state.missionList.findIndex(r => r.id === action.payload.id);
                if (idx !== -1) state.missionList[idx] = action.payload;
            })

            .addCase(deleteMissionAsync.fulfilled, (state, action) => {
                state.missionList = state.missionList.filter(m => m.id !== action.payload);
            })

            .addCase(startMissionAsync.pending, (state, action) => {
                state.commandStatus = "pending";
                state.commandError = null;
            })

            .addCase(startMissionAsync.fulfilled, (state, action) => {
                state.commandStatus = "success";
                const updated = action.payload;
                // remplace dans la liste
                const idx = state.missionList.findIndex(m => m.id === updated.id);
                if (idx !== -1) state.missionList[idx] = updated;
                // remplace si sélectionnée
                if (state.selectedMission?.id === updated.id) {
                    state.selectedMission = updated;
                }
                // historique
                state.commandHistory.unshift({
                    type: "start",
                    missionId: updated.id,
                    status: "success",
                    at: new Date().toISOString()
                });
                state.lastUpdated = new Date().toISOString();
            })
            .addCase(startMissionAsync.rejected, (state, action) => {
                state.commandStatus = "failed";
                state.commandError = action.payload as string;
                state.commandHistory.unshift({
                    type: "start",
                    status: "failed",
                    reason: action.payload,
                    at: new Date().toISOString()
                });
            })

            .addCase(completeMissionAsync.pending, (state) => {
                state.commandStatus = "pending";
                state.commandError = null;
            })
            .addCase(completeMissionAsync.fulfilled, (state, action) => {
                state.commandStatus = "success";
                const updated = action.payload;
                const idx = state.missionList.findIndex(m => m.id === updated.id);
                if (idx !== -1) state.missionList[idx] = updated;
                if (state.selectedMission?.id === updated.id) {
                    state.selectedMission = updated;
                }
                state.commandHistory.unshift({
                    type: "complete",
                    missionId: updated.id,
                    status: "success",
                    at: new Date().toISOString()
                });
                state.lastUpdated = new Date().toISOString();
            })

            .addCase(completeMissionAsync.rejected, (state, action) => {
                state.commandStatus = "failed";
                state.commandError = action.payload as string;
                state.commandHistory.unshift({
                    type: "complete",
                    status: "failed",
                    reason: action.payload,
                    at: new Date().toISOString()
                });
            })

            // --- CANCEL ---
            .addCase(cancelMissionAsync.pending, (state) => {
                state.commandStatus = "pending";
                state.commandError = null;
            })
            .addCase(cancelMissionAsync.fulfilled, (state, action) => {
                state.commandStatus = "success";
                const updated = action.payload;
                const idx = state.missionList.findIndex(m => m.id === updated.id);
                if (idx !== -1) state.missionList[idx] = updated;
                if (state.selectedMission?.id === updated.id) {
                    state.selectedMission = updated;
                }
                state.commandHistory.unshift({
                    type: "cancel",
                    missionId: updated.id,
                    status: "success",
                    at: new Date().toISOString()
                });
                state.lastUpdated = new Date().toISOString();
            })

            .addCase(cancelMissionAsync.rejected, (state, action) => {
                state.commandStatus = "failed";
                state.commandError = action.payload as string;
                state.commandHistory.unshift({
                    type: "cancel",
                    status: "failed",
                    reason: action.payload,
                    at: new Date().toISOString()
                });
            });


    }
});

/* ============================
   🚀 EXPORT ACTIONS
================================ */

export const {
    initializeActionStatus,
    initializeCommandStatus,
    setSelectedMission,
    toggleMissionSelection,
    clearMissionSelection,
    clearError,
    updateMissionInList,
    addCommandToHistory,
    clearCommandHistory,
    resetMissionState,
} = missionSlice.actions;

/* ============================
   🚀 SELECTORS
================================ */

export const selectMissionList = (state: RootState) => state.missions.missionList;
export const selectSelectedMission = (state: RootState) => state.missions.selectedMission;
export const selectMissionStatus = (state: RootState) => state.missions.status;
export const selectError = (state: RootState) => state.missions.error;

export default missionSlice.reducer;