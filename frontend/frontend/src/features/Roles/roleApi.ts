import { api } from "../../services/api";

// ROLES
export function getRoles() {
    return api.get<IRole[]>("/roles/");
}

export function createRole(data: ICreateRole) {
    return api.post<IRole>("/roles/", data);
}

export function deleteRole(roleId: string) {
    return api.delete<boolean>(`/roles/${roleId}`);
}

// ROLE ↔ PERMISSION
export function addPermission(data: any) {
    return api.post("/roles/add-permissions", data);
}

export function removePermission(data: any) {
    return api.post("/roles/remove-permissions", data);
}

// PERMISSIONS
export function getPermissions() {
    return api.get<IPermission[]>("/permissions/");
}

export function createPermission(data: IPermission) {
    return api.post("/permissions/", data);
}