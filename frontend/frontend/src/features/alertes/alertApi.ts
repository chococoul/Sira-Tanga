import { api } from "../../services/api";

// LIST
export async function listAlerts(): Promise<IAlert[]> {
    const res = await api.get<IAlert[]>("/alerts/");
    return res.data;
}

// GET ONE
export async function getAlert(id: string): Promise<IAlert> {
    const res = await api.get<IAlert>(`/alerts/${id}`);
    return res.data;
}

// CREATE
export async function createAlert(data: IAlertCreateAndUpdate): Promise<IAlert> {
    const res = await api.post<IAlert>("/alerts/", data);
    return res.data;
}

// UPDATE
export async function updateAlert(id: string, data: Partial<IAlertCreateAndUpdate>): Promise<IAlert> {
    const res = await api.patch<IAlert>(`/alerts/${id}`, data);
    return res.data;
}

// DELETE
export async function deleteAlert(id: string): Promise<void> {
    await api.delete(`/alerts/${id}`);
}