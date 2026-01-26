// src/store/slices/websocketSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ConnectionStatus {
    status: 'connected' | 'disconnected' | 'error' | 'connecting';
    timestamp: string;
    reason?: string;
    error?: string;
}

interface WebSocketState {
    connection: ConnectionStatus;
    lastMessageAt?: string;
    messageCount: number;
    errorCount: number;
}

const initialState: WebSocketState = {
    connection: {
        status: 'disconnected',
        timestamp: new Date().toISOString(),
    },
    messageCount: 0,
    errorCount: 0,
};

const websocketSlice = createSlice({
    name: 'websocket',
    initialState,
    reducers: {
        setConnectionStatus: (state, action: PayloadAction<{
            status: ConnectionStatus['status'];
            timestamp: string;
            reason?: string;
            error?: string;
        }>) => {
            state.connection = {
                ...state.connection,
                ...action.payload,
            };
        },

        incrementMessageCount: (state) => {
            state.messageCount += 1;
            state.lastMessageAt = new Date().toISOString();
        },

        incrementErrorCount: (state) => {
            state.errorCount += 1;
        },

        resetStats: (state) => {
            state.messageCount = 0;
            state.errorCount = 0;
        },
    },
});

export const {
    setConnectionStatus,
    incrementMessageCount,
    incrementErrorCount,
    resetStats,
} = websocketSlice.actions;

export default websocketSlice.reducer;