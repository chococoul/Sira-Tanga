import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
    signin,
    getMe,
    forgotPassword,
    changePasswordByCode,
} from "./authApi";
import { RootState } from "../../app/store";


const mapUserFromApi = (user: any): IUser => ({
    ...user,
    firstName: user.first_name,
    lastName: user.last_name,
});
interface AuthState {
    user: IUser | null;
    permissions: string[];
    logged: boolean;
    status: "pending" | "success" | "failed" | "";
}

const storedUser = localStorage.getItem("user");

const initialState: AuthState = {
    user: storedUser ? JSON.parse(storedUser) : null,
    permissions: [],
    logged: !!storedUser,
    status: "",
};

/* =========================
   THUNKS
   ========================= */

export const signinAsync = createAsyncThunk(
    "auth/signin",
    async (data: { email: string; password: string }) => {
        const res = await signin(data);

        const mappedUser = mapUserFromApi(res.data.user);

        localStorage.setItem("user", JSON.stringify(mappedUser));

        return {
            ...res.data,
            user: mappedUser,
        };
    }
);

export const loadMeAsync = createAsyncThunk(
    "auth/loadMe",
    async () => {
        const res = await getMe();

        const mappedUser = mapUserFromApi(res.data.user);

        return {
            ...res.data,
            user: mappedUser,
        };
    }
);

export const sendForgotPasswordCodeAsync = createAsyncThunk(
    "auth/forgotPassword",
    async (email: string) => {
        await forgotPassword(email);
    }
);

export const changePasswordByCodeAsync = createAsyncThunk(
    "auth/changePassword",
    async (data: {
        email: string;
        code: string;
        newPassword: string;
    }) => {
        await changePasswordByCode(data);
    }
);

/* =========================
   SLICE
   ========================= */

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.permissions = [];
            state.logged = false;
            localStorage.removeItem("user");
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(signinAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(signinAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.user = action.payload.user;
                state.permissions = action.payload.permissions;
                state.logged = true;
            })
            .addCase(signinAsync.rejected, (state) => {
                state.status = "failed";
            })
            .addCase(loadMeAsync.fulfilled, (state, action) => {
                state.user = action.payload.user;
                state.permissions = action.payload.permissions;
                state.logged = true;
            });
    },
});

export const { logout } = authSlice.actions;

export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectIsLogged = (state: RootState) => state.auth.logged;
export const selectAuthStatus = (state: RootState) => state.auth.status;

export default authSlice.reducer;