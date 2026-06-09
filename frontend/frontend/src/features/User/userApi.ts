import { api } from "../../services/api";

// USERS

export function getUsers() {
    return api.get<IUser[]>("/users/users/");
}

export function getUser(userId: string) {
    return api.get<IUser>(`/users/users/${userId}`);
}

export function createUser(data: IUserCreateEditData) {
    return api.post<IUser>("/users/users/", data);
}

export function updateUser(userId: string, data: IUserCreateEditData) {
    return api.patch<boolean>(`/users/users/${userId}`, data);
}

export function deleteUser(userId: string) {
    return api.delete<boolean>(`/users/users/${userId}`);
}