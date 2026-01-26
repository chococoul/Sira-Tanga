// src/store.ts
import { configureStore, ThunkAction, Action } from '@reduxjs/toolkit';
import robotReducer from '../features/robots/robotSlice';
// Importer d'autres reducers au fur et à mesure
// import { missionReducer } from './features/missions';
// import { alertReducer } from './features/alerts';

export const store = configureStore({
    reducer: {
        robots: robotReducer,
        // missions: missionReducer,
        // alerts: alertReducer,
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
