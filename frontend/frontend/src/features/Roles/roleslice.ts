import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { RootState } from "../../app/store";
import {
    addPermission,
    createPermission,
    createRole,
    deleteRole,
    getPermissions,
    getRoles,
    removePermission,
} from "./roleApi";

export interface RoleState {
    roleList: IRole[];
    permissionList: IPermission[];
    status: "pending" | "success" | "failed" | "";
}

const initialState: RoleState = {
    roleList: [],
    permissionList: [],
    status: "",
};

/* =========================
   ASYNC THUNKS
   ========================= */

export const getRolesAsync = createAsyncThunk(
    "role/getRoles",
    async () => {
        const response = await getRoles();
        return response.data;
    }
);

export const getPermissionsAsync = createAsyncThunk(
    "role/getPermissions",
    async () => {
        const response = await getPermissions();
        return response.data;
    }
);

export const createRoleAsync = createAsyncThunk(
    "role/createRole",
    async (data: ICreateRole) => {
        const response = await createRole(data);
        return response.data;
    }
);

export const deleteRoleAsync = createAsyncThunk(
    "role/deleteRole",
    async (roleId: string) => {
        const response = await deleteRole(roleId);
        return response.data;
    }
);

export const addPermissionAsync = createAsyncThunk(
    "role/addPermission",
    async (data: any) => {
        const response = await addPermission(data);
        return response.data;
    }
);

export const removePermissionAsync = createAsyncThunk(
    "role/removePermission",
    async (data: any) => {
        const response = await removePermission(data);
        return response.data;
    }
);

export const createPermissionAsync = createAsyncThunk(
    "role/createPermission",
    async (data: IPermission) => {
        const response = await createPermission(data);
        return response.data;
    }
);

/* =========================
   SLICE
   ========================= */

export const roleSlice = createSlice({
    name: "role",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder

            // ROLES
            .addCase(getRolesAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(getRolesAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.roleList = action.payload;
            })
            .addCase(getRolesAsync.rejected, (state) => {
                state.status = "failed";
            })

            // PERMISSIONS
            .addCase(getPermissionsAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(getPermissionsAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.permissionList = action.payload;
            })
            .addCase(getPermissionsAsync.rejected, (state) => {
                state.status = "failed";
            })

            // CREATE ROLE
            .addCase(createRoleAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(createRoleAsync.fulfilled, (state) => {
                state.status = "success";
            })
            .addCase(createRoleAsync.rejected, (state) => {
                state.status = "failed";
            })

            // DELETE ROLE
            .addCase(deleteRoleAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(deleteRoleAsync.fulfilled, (state) => {
                state.status = "success";
            })
            .addCase(deleteRoleAsync.rejected, (state) => {
                state.status = "failed";
            })

            // ROLE ↔ PERMISSION
            .addCase(addPermissionAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(addPermissionAsync.fulfilled, (state) => {
                state.status = "success";
            })
            .addCase(addPermissionAsync.rejected, (state) => {
                state.status = "failed";
            })

            .addCase(removePermissionAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(removePermissionAsync.fulfilled, (state) => {
                state.status = "success";
            })
            .addCase(removePermissionAsync.rejected, (state) => {
                state.status = "failed";
            })

            // CREATE PERMISSION
            .addCase(createPermissionAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(createPermissionAsync.fulfilled, (state) => {
                state.status = "success";
            })
            .addCase(createPermissionAsync.rejected, (state) => {
                state.status = "failed";
            });
    },
});

/* =========================
   SELECTORS
   ========================= */

export const selectRoleList = (state: RootState) =>
    state.role.roleList;

export const selectPermissionList = (state: RootState) =>
    state.role.permissionList;

export const selectRoleStatus = (state: RootState) =>
    state.role.status;

export default roleSlice.reducer;