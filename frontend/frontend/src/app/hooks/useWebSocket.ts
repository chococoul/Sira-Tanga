import { useEffect } from "react";
import { useAppDispatch } from "../hooks"; // ✅ ton fichier hooks.ts
import { fetchAlertsAsync } from "../../features/alertes/alertSlice";
import { fetchMissionsAsync } from "../../features/missions/missionSlice";
import { fetchRobotsAsync } from "../../features/robots/robotSlice";

export const useWebSocket = (userId: string) => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        if (!userId) return;

        const socket = new WebSocket(`ws://localhost:8000/ws/${userId}`);

        socket.onopen = () => {
            console.log("✅ WebSocket connecté");
        };

        socket.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data);
                console.log("📡 WebSocket event:", msg);

                switch (msg.event) {
                    case "alert.created":
                        dispatch(fetchAlertsAsync());
                        break;

                    case "alert.updated":
                        dispatch(fetchAlertsAsync());
                        break;

                    case "alert.resolved":
                        dispatch(fetchAlertsAsync());
                        break;

                    case "robot.updated":
                        dispatch(fetchRobotsAsync());
                        break;

                    case "mission.updated":
                        dispatch(fetchMissionsAsync());
                        break;

                    default:
                        console.log("⚠️ Event inconnu :", msg.event);
                }
            } catch (error) {
                console.error("❌ Erreur WebSocket:", error);
            }
        };

        socket.onclose = () =>
            console.log("❌ WebSocket fermé");

        socket.onerror = (err) =>
            console.error("❌ WebSocket error:", err);

        return () => socket.close();
    }, [userId]);
};