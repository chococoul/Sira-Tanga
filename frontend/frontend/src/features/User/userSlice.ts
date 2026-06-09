import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../../app/store";
import {
    createUser,
    deleteUser,
    getUsers,
    // signin,
    updateUser,
} from "./userApi";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { sortedArray } from "../../helpers/objectMapper";

/* =========================
   HELPERS
   ========================= */

const getStoredUser = (): IUser | null => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
};

const isLogged = (): boolean => {
    const user = getStoredUser();
    if (!user?.accessToken) return false;

    const decoded = jwtDecode<JwtPayload>(user.accessToken);
    if (!decoded?.exp) return false;

    return decoded.exp * 1000 > Date.now();
};

const getAuthUserPermissions = (): string[] => {
    const user = getStoredUser();
    if (!user?.accessToken) return [];

    const decoded: any = jwtDecode(user.accessToken);
    return decoded?.permissions?.split("|") ?? [];
};

/* =========================
   STATE
   ========================= */

export interface UserState {
    userList: IUser[];
    logged: boolean;
    authUser: IUser | null;
    authUserPermissions: string[];
    selectedUser: IUser | null;
    status: "pending" | "success" | "failed" | "";
}

const initialState: UserState = {
    userList: [],
    logged: isLogged(),
    authUser: getStoredUser(),
    authUserPermissions: getAuthUserPermissions(),
    selectedUser: null,
    status: "",
};

/* =========================
   ASYNC THUNKS
   ========================= */

export const getUsersAsync = createAsyncThunk(
    "user/getUsers",
    async () => {
        const response = await getUsers();
        return response.data;
    }
);

// export const signinAsync = createAsyncThunk(
//     "user/signin",
//     async (data: ISigninData) => {
//         const response = await signin(data);
//         localStorage.setItem("user", JSON.stringify(response.data));
//         return response.data;
//     }
// );

export const createUserAsync = createAsyncThunk(
    "user/create",
    async (data: IUserCreateEditData) => {
        const response = await createUser(data);
        return response.data;
    }
);

export const updateUserAsync = createAsyncThunk(
    "user/update",
    async ({ userId, data }: { userId: string; data: IUserCreateEditData }) => {
        const response = await updateUser(userId, data);
        return response.data;
    }
);

export const deleteUserAsync = createAsyncThunk(
    "user/delete",
    async (userId: string) => {
        const response = await deleteUser(userId);
        return response.data;
    }
);

/* =========================
   SLICE
   ========================= */

export const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        signout: (state) => {
            state.logged = false;
            state.authUser = null;
            state.authUserPermissions = [];
            localStorage.removeItem("user");
        },
        setSelectedUser: (state, action: PayloadAction<IUser | null>) => {
            state.selectedUser = action.payload;
        },
        resetStatus: (state) => {
            state.status = "";
        },
    },
    extraReducers: (builder) => {
        builder
            // GET USERS
            .addCase(getUsersAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(getUsersAsync.fulfilled, (state, action) => {
                state.status = "success";

                state.userList = action.payload.map((u: any) => ({
                    id: u.id,
                    firstName: u.first_name,
                    lastName: u.last_name,
                    email: u.email,
                    phoneNumber1: u.phone_number1,
                    phoneNumber2: u.phone_number2,
                    address: u.address,
                    roles: u.roles.map((r: any) => ({
                        id: r.id,
                        name: r.name,
                        permissions: r.permissions
                    })),
                    permissions: u.permissions,
                    // ✅ password intentionally discarded
                }));
            })

            .addCase(getUsersAsync.rejected, (state) => {
                state.status = "failed";
            })

            // SIGN IN
            // .addCase(signinAsync.pending, (state) => {
            //     state.status = "pending";
            // })
            // .addCase(signinAsync.fulfilled, (state, action) => {
            //     state.status = "success";
            //     state.authUser = action.payload;
            //     state.logged = true;
            //     state.authUserPermissions = getAuthUserPermissions();
            // })
            // .addCase(signinAsync.rejected, (state) => {
            //     state.status = "failed";
            // })

            // CREATE / UPDATE / DELETE
            .addCase(createUserAsync.fulfilled, (state) => {
                state.status = "success";
            })
            .addCase(updateUserAsync.fulfilled, (state) => {
                state.status = "success";
            })
            .addCase(deleteUserAsync.fulfilled, (state) => {
                state.status = "success";
            });
    },
});

/* =========================
   SELECTORS
   ========================= */

export const {
    signout,
    setSelectedUser,
    resetStatus,
} = userSlice.actions;

export const selectUserList = (state: RootState) => state.user.userList;
export const selectIsLogged = (state: RootState) => state.user.logged;
export const selectAuthUser = (state: RootState) => state.user.authUser;
// export const selectAuthUserPermissions = (state: RootState) =>
//     state.user.authUserPermissions;
export const selectAuthUserPermissions = (state: RootState) =>
    state.auth.user?.permissions?.map((p: any) => p.name) ?? [];
export const selectSelectedUser = (state: RootState) =>
    state.user.selectedUser;
export const selectUserStatus = (state: RootState) => state.user.status;

export default userSlice.reducer;
