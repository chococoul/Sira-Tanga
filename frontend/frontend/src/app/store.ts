// src/store.ts
import { configureStore, ThunkAction, Action } from '@reduxjs/toolkit';
import robotReducer from '../features/robots/robotSlice';
// Importer d'autres reducers au fur et à mesure
import missionReducer from '../features/missions/missionSlice';
import LocationReducer from '../features/locations/locationSlice';
import Alertreducer from "../features/alertes/alertSlice";
import roleReducer from "../features/Roles/roleslice";
import UserReducer from "../features/User/userSlice";
import { authSlice } from '../features/auth/authSlice';

export const store = configureStore({
    reducer: {
        robots: robotReducer,
        missions: missionReducer,
        location: LocationReducer,
        alerts: Alertreducer,
        role: roleReducer,
        permission: roleReducer,
        user: UserReducer,
        auth: authSlice.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['robots/sendCommand/fulfilled', 'robots/sendCommand/rejected'],
                ignoredPaths: ['robots.commandHistory'],
            },
        }),
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
export type AppThunk<ReturnType = void> = ThunkAction<
    ReturnType,
    RootState,
    unknown,
    Action<string>
>;
