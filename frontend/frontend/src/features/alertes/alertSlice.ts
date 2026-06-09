import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../../app/store";
// import { IAlert, IAlertCreate, IAlertUpdate } from "../../type";
import * as alertApi from "./alertApi";
import { sortedArray } from "../../helpers/objectMapper";

interface AlertState {
    alertList: IAlert[];
    selectedAlert: IAlert | null;
    alertMetrics: any | null;
    commandHistory: any[];

    status: "pending" | "success" | "failed" | "";
    commandStatus: "pending" | "success" | "failed" | "";

    selectedAlertIds: string[];

    error: string | null;
    commandError: string | null;

    lastUpdated: string | null;
}

const initialState: AlertState = {
    alertList: [],
    selectedAlert: null,
    alertMetrics: null,
    commandHistory: [],

    status: "",
    commandStatus: "",
    selectedAlertIds: [],

    error: null,
    commandError: null,

    lastUpdated: null,
};

/* ============================
   🚀 ASYNC THUNKS (alertApi)
================================ */

export const initAlertWebSocket = () => (dispatch: any) => {
    const ws = new WebSocket("wss://ton-serveur/ws/dashboard");

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);

        if (msg.type === "alert_created" || msg.type === "robot_alert") {
            dispatch(updateAlertInList(msg.alert));
            dispatch(fetchAlertsAsync());
        }

        if (msg.type === "alert_resolved") {
            dispatch(updateAlertInList(msg.alert));
        }
    };

    ws.onclose = () => {
        setTimeout(() => dispatch(initAlertWebSocket()), 3000);
    };
};
// Fetch all alerts
export const fetchAlertsAsync = createAsyncThunk<IAlert[]>(
    "alert/fetchAll",
    async (_, thunkAPI) => {
        try {
            return await alertApi.listAlerts(); // returns IAlert[]
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Fetch one alert
export const fetchAlertAsync = createAsyncThunk<IAlert, string>(
    "alert/getOne",
    async (id, thunkAPI) => {
        try {
            return await alertApi.getAlert(id); // returns IAlert
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Create a alert
export const createAlertAsync = createAsyncThunk<IAlert, IAlertCreateAndUpdate>(
    "alert/create",
    async (alertData, thunkAPI) => {
        try {
            return await alertApi.createAlert(alertData);
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Update a alert
export const updateAlertAsync = createAsyncThunk<
    IAlert,
    { id: string; data: Partial<IAlertCreateAndUpdate> }
>(
    "alert/update",
    async ({ id, data }, thunkAPI) => {
        try {
            return await alertApi.updateAlert(id, data);
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

// Delete a alert
export const deleteAlertAsync = createAsyncThunk<string, string>(
    "alert/delete",
    async (alertId, thunkAPI) => {
        try {
            await alertApi.deleteAlert(alertId);
            return alertId;
        } catch (err: any) {
            return thunkAPI.rejectWithValue(err.message);
        }
    }
);

/* ============================
   🚀 SLICE
================================ */

export const alertSlice = createSlice({
    name: "alert",
    initialState,
    reducers: {
        initializeActionStatus: (state) => {
            state.status = "";
        },
        initializeCommandStatus: (state) => {
            state.commandStatus = "";
        },
        setSelectedAlert: (state, action: PayloadAction<IAlert | null>) => {
            state.selectedAlert = action.payload;
        },
        toggleAlertSelection: (state, action: PayloadAction<string>) => {
            const id = action.payload;
            if (state.selectedAlertIds.includes(id)) {
                state.selectedAlertIds = state.selectedAlertIds.filter(x => x !== id);
            } else {
                state.selectedAlertIds.push(id);
            }
        },
        clearAlertSelection: (state) => {
            state.selectedAlertIds = [];
        },
        clearError: (state) => {
            state.error = null;
            state.commandError = null;
        },
        updateAlertInList: (state, action: PayloadAction<IAlert>) => {
            const alert = action.payload;
            const idx = state.alertList.findIndex(m => m.id === alert.id);
            if (idx !== -1) state.alertList[idx] = alert;
            if (state.selectedAlert?.id === alert.id) {
                state.selectedAlert = alert;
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
        resetAlertState: () => initialState,
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchAlertsAsync.pending, (state) => {
                state.status = "pending";
                state.error = null;
            })
            .addCase(fetchAlertsAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.alertList = sortedArray(action.payload) as IAlert[];
                state.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchAlertsAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload as string;
            })
            .addCase(fetchAlertAsync.pending, (state) => {
                state.status = "pending";
                state.selectedAlert = null;
            })
            .addCase(fetchAlertAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.selectedAlert = action.payload; // ✅ IMPORTANT !!!
            })
            .addCase(fetchAlertAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload as string;
                state.selectedAlert = null;
            })
            .addCase(createAlertAsync.fulfilled, (state, action) => {
                state.alertList.unshift(action.payload);
            })

            .addCase(updateAlertAsync.fulfilled, (state, action) => {
                const idx = state.alertList.findIndex(r => r.id === action.payload.id);
                if (idx !== -1) state.alertList[idx] = action.payload;
            })

            .addCase(deleteAlertAsync.fulfilled, (state, action) => {
                state.alertList = state.alertList.filter(m => m.id !== action.payload);
            })




    }
});

/* ============================
   🚀 EXPORT ACTIONS
================================ */

export const {
    initializeActionStatus,
    initializeCommandStatus,
    setSelectedAlert,
    toggleAlertSelection,
    clearAlertSelection,
    clearError,
    updateAlertInList,
    addCommandToHistory,
    clearCommandHistory,
    resetAlertState,
} = alertSlice.actions;

/* ============================
   🚀 SELECTORS
================================ */

export const selectAlertList = (state: RootState) => state.alerts.alertList;
export const selectSelectedAlert = (state: RootState) => state.alerts.selectedAlert;
export const selectAlertStatus = (state: RootState) => state.alerts.status;
export const selectError = (state: RootState) => state.alerts.error;

export default alertSlice.reducer;