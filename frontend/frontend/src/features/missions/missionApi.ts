import { api } from "../../services/api";
// import { IMission, IMissionCreate, IMissionUpdate } from "../../type";

// LIST
export async function listMissions(): Promise<IMission[]> {
    const res = await api.get<IMission[]>("/missions/");
    return res.data;
}

// GET ONE
export async function getMission(id: string): Promise<IMission> {
    const res = await api.get<IMission>(`/missions/${id}`);
    return res.data;
}

// CREATE
export async function createMission(data: IMissionCreate): Promise<IMission> {
    const res = await api.post<IMission>("/missions/", data);
    return res.data;
}

// UPDATE
export async function updateMission(id: string, data: IMissionUpdate): Promise<IMission> {
    const res = await api.patch<IMission>(`/missions/${id}`, data);
    return res.data;
}

// DELETE
export async function deleteMission(id: string): Promise<void> {
    await api.delete(`/missions/${id}`);
}


export async function startMission(id: string): Promise<{ message: string; mission: IMission } | IMission> {
    const res = await api.post<{ message?: string; mission?: IMission }>(`/missions/${id}/start`);
    // Certains back renvoient { message, mission }, d’autres directement la mission
    return (res.data?.mission as IMission) ?? (res.data as any);
}

/** Terminer une mission */
export async function completeMission(id: string): Promise<{ message: string; mission: IMission } | IMission> {
    const res = await api.post<{ message?: string; mission?: IMission }>(`/missions/${id}/complete`);
    return (res.data?.mission as IMission) ?? (res.data as any);
}

/** Annuler une mission */
export async function cancelMission(id: string): Promise<{ message: string; mission: IMission } | IMission> {
    const res = await api.post<{ message?: string; mission?: IMission }>(`/missions/${id}/cancel`);
    return (res.data?.mission as IMission) ?? (res.data as any);
}
