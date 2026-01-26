// src/services/websocket.ts
import { io, Socket } from 'socket.io-client';
import { IWebSocketMessage } from '../type';

class WebSocketService {
    private socket: Socket | null = null;
    private listeners: Map<string, Function[]> = new Map();

    connect() {
        this.socket = io('http://localhost:8000', {
            transports: ['websocket'],
            reconnection: true,
            extraHeaders: {
                "Access-Control-Allow-Origin": "http://localhost:3001"
            },
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        this.socket.on('connect', () => {
            console.log('🚀 WebSocket Sira Tanga connecté');
            this.emit('connected', { connected: true });
        });

        this.socket.on('message', (data: IWebSocketMessage) => {
            console.log('📡 Données temps réel:', data);
            this.emit('message', data);
        });

        this.socket.on('disconnect', () => {
            console.log('❌ WebSocket déconnecté');
            this.emit('disconnected', { connected: false });
        });

        return this.socket;
    }

    disconnect() {
        this.socket?.disconnect();
        this.socket = null;
    }

    on(event: string, callback: Function) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event)!.push(callback);
    }

    off(event: string, callback: Function) {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    private emit(event: string, data: any) {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.forEach(callback => callback(data));
        }
    }

    sendRobotCommand(robotId: string, action: string, data?: any) {
        this.socket?.emit('robot_command', { robotId, action, data });
    }
}

export const webSocketService = new WebSocketService();



// src/services/websocket.ts
// import { io, Socket } from 'socket.io-client';
// import { store } from '../store'; // Import du store Redux
// import {
//     addAlert,
//     updateRobot,
//     updateMission,
//     setConnectionStatus
// } from '../store/slices'; // Vos slices Redux

// // Types pour les événements WebSocket
// type WebSocketEvent =
//     | 'connect'
//     | 'disconnect'
//     | 'robot_update'
//     | 'mission_update'
//     | 'alert'
//     | 'energy_update'
//     | 'anomaly_detected'
//     | 'command_response'
//     | 'system_status'
//     | 'error';

// interface WebSocketConfig {
//     url: string;
//     options?: {
//         transports?: string[];
//         reconnection?: boolean;
//         reconnectionAttempts?: number;
//         reconnectionDelay?: number;
//         auth?: {
//             token?: string;
//         };
//         query?: Record<string, string>;
//     };
// }

// class WebSocketService {
//     private socket: Socket | null = null;
//     private config: WebSocketConfig;
//     private isConnected: boolean = false;
//     private reconnectAttempts: number = 0;
//     private maxReconnectAttempts: number = 5;
//     private eventListeners: Map<WebSocketEvent, Function[]> = new Map();
//     private messageQueue: any[] = []; // Pour les messages en attente de connexion

//     constructor(config?: Partial<WebSocketConfig>) {
//         this.config = {
//             url: process.env.REACT_APP_WS_URL || 'http://localhost:8000',
//             options: {
//                 transports: ['websocket', 'polling'],
//                 reconnection: true,
//                 reconnectionAttempts: 5,
//                 reconnectionDelay: 1000,
//                 auth: {
//                     token: localStorage.getItem('token') || undefined,
//                 },
//                 query: {
//                     client: 'dashboard',
//                     version: '1.0',
//                 },
//                 ...config?.options,
//             },
//             ...config,
//         };
//     }

//     /**
//      * Initialise la connexion WebSocket
//      */
//     public connect(): Promise<boolean> {
//         return new Promise((resolve, reject) => {
//             if (this.socket?.connected) {
//                 console.log('✅ WebSocket déjà connecté');
//                 resolve(true);
//                 return;
//             }

//             console.log('🔌 Connexion WebSocket Sira Tanga...');

//             this.socket = io(this.config.url, this.config.options);

//             // Événements système
//             this.socket.on('connect', () => {
//                 console.log('🚀 WebSocket Sira Tanga connecté');
//                 this.isConnected = true;
//                 this.reconnectAttempts = 0;

//                 // Mettre à jour le store Redux
//                 store.dispatch(setConnectionStatus({
//                     status: 'connected',
//                     timestamp: new Date().toISOString()
//                 }));

//                 // Traiter les messages en attente
//                 this.processMessageQueue();

//                 this.emitEvent('connect', { connected: true });
//                 resolve(true);
//             });

//             this.socket.on('disconnect', (reason) => {
//                 console.log('❌ WebSocket déconnecté:', reason);
//                 this.isConnected = false;

//                 store.dispatch(setConnectionStatus({
//                     status: 'disconnected',
//                     timestamp: new Date().toISOString(),
//                     reason
//                 }));

//                 this.emitEvent('disconnect', { connected: false, reason });
//             });

//             this.socket.on('connect_error', (error) => {
//                 console.error('💥 Erreur de connexion WebSocket:', error.message);
//                 this.handleConnectionError(error);
//                 reject(error);
//             });

//             // Événements métier Sira Tanga
//             this.setupBusinessEvents();
//         });
//     }

//     /**
//      * Configure les événements métier
//      */
//     private setupBusinessEvents(): void {
//         if (!this.socket) return;

//         // 1. Mise à jour des robots (EF-004)
//         this.socket.on('robot:update', (data: IRobot | IRobot[]) => {
//             console.log('🤖 Mise à jour robot:', data);
//             this.handleRobotUpdate(data);
//         });

//         // 2. Mise à jour des missions (EF-001)
//         this.socket.on('mission:update', (data: IMission | IMission[]) => {
//             console.log('🎯 Mise à jour mission:', data);
//             this.handleMissionUpdate(data);
//         });

//         // 3. Alertes en temps réel (EF-008)
//         this.socket.on('alert:new', (alert: IAlert) => {
//             console.log('🚨 Nouvelle alerte:', alert);
//             this.handleNewAlert(alert);
//         });

//         // 4. Mise à jour énergétique (EF-012)
//         this.socket.on('energy:update', (data: IEnergyStatus) => {
//             console.log('🔋 Mise à jour énergie:', data);
//             this.handleEnergyUpdate(data);
//         });

//         // 5. Détection d'anomalies (EF-007)
//         this.socket.on('anomaly:detected', (anomaly: IAnomalyDetection) => {
//             console.log('⚠️ Anomalie détectée:', anomaly);
//             this.handleAnomalyDetection(anomaly);
//         });

//         // 6. Réponse aux commandes
//         this.socket.on('command:response', (response: {
//             commandId: string;
//             success: boolean;
//             message: string;
//             data?: any;
//         }) => {
//             console.log('📨 Réponse commande:', response);
//             this.handleCommandResponse(response);
//         });

//         // 7. Statut système
//         this.socket.on('system:status', (status: {
//             timestamp: string;
//             components: Array<{
//                 name: string;
//                 status: 'healthy' | 'degraded' | 'failed';
//                 message?: string;
//             }>;
//         }) => {
//             console.log('🖥️ Statut système:', status);
//             this.emitEvent('system_status', status);
//         });
//     }

//     /**
//      * Gestion des mises à jour robot
//      */
//     private handleRobotUpdate(data: IRobot | IRobot[]): void {
//         const robots = Array.isArray(data) ? data : [data];

//         // Mettre à jour le store Redux
//         robots.forEach(robot => {
//             store.dispatch(updateRobot(robot));
//         });

//         // Émettre l'événement
//         this.emitEvent('robot_update', robots);
//     }

//     /**
//      * Gestion des mises à jour mission
//      */
//     private handleMissionUpdate(data: IMission | IMission[]): void {
//         const missions = Array.isArray(data) ? data : [data];

//         missions.forEach(mission => {
//             store.dispatch(updateMission(mission));
//         });

//         this.emitEvent('mission_update', missions);
//     }

//     /**
//      * Gestion des nouvelles alertes
//      */
//     private handleNewAlert(alert: IAlert): void {
//         // Ajouter au store Redux
//         store.dispatch(addAlert(alert));

//         // Émettre l'événement
//         this.emitEvent('alert', alert);

//         // Notification utilisateur (si sévérité élevée)
//         if (['error', 'critical'].includes(alert.severity)) {
//             this.showNotification(alert);
//         }
//     }

//     /**
//      * Gestion des mises à jour énergétiques
//      */
//     private handleEnergyUpdate(data: IEnergyStatus): void {
//         // Mettre à jour le robot correspondant
//         store.dispatch(updateRobot({
//             id: data.robot_id,
//             battery_level: data.battery_level,
//             status: data.charging ? 'charging' : undefined
//         } as Partial<IRobot>));

//         this.emitEvent('energy_update', data);
//     }

//     /**
//      * Gestion des détections d'anomalies
//      */
//     private handleAnomalyDetection(anomaly: IAnomalyDetection): void {
//         // Convertir en alerte si nécessaire
//         if (anomaly.severity === 'high' || anomaly.confidence > 0.7) {
//             const alert: IAlert = {
//                 id: `anomaly_${anomaly.id}`,
//                 type: this.mapAnomalyToAlertType(anomaly.type),
//                 severity: anomaly.severity === 'high' ? 'warning' : 'info',
//                 location: {
//                     latitude: anomaly.location.lat,
//                     longitude: anomaly.location.lon
//                 },
//                 title: `Anomalie détectée: ${anomaly.type}`,
//                 message: `Confiance: ${Math.round(anomaly.confidence * 100)}%`,
//                 source: 'robot',
//                 confidence: anomaly.confidence,
//                 status: 'active',
//                 detected_at: anomaly.detected_at,
//                 updated_at: new Date().toISOString()
//             };

//             this.handleNewAlert(alert);
//         }

//         this.emitEvent('anomaly_detected', anomaly);
//     }

//     /**
//      * Gestion des réponses aux commandes
//      */
//     private handleCommandResponse(response: {
//         commandId: string;
//         success: boolean;
//         message: string;
//         data?: any;
//     }): void {
//         this.emitEvent('command_response', response);

//         // Stocker la réponse pour référence future
//         if (response.success) {
//             console.log(`✅ Commande ${response.commandId} exécutée avec succès`);
//         } else {
//             console.error(`❌ Commande ${response.commandId} a échoué:`, response.message);
//         }
//     }

//     /**
//      * Gestion des erreurs de connexion
//      */
//     private handleConnectionError(error: Error): void {
//         this.isConnected = false;

//         store.dispatch(setConnectionStatus({
//             status: 'error',
//             timestamp: new Date().toISOString(),
//             error: error.message
//         }));

//         // Tentative de reconnexion
//         if (this.reconnectAttempts < this.maxReconnectAttempts) {
//             this.reconnectAttempts++;
//             console.log(`🔄 Tentative de reconnexion ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);

//             setTimeout(() => {
//                 this.connect();
//             }, this.config.options?.reconnectionDelay || 1000);
//         }
//     }

//     /**
//      * Traitement des messages en attente
//      */
//     private processMessageQueue(): void {
//         while (this.messageQueue.length > 0) {
//             const message = this.messageQueue.shift();
//             this.send(message.event, message.data);
//         }
//     }

//     /**
//      * Envoi de commande robot
//      */
//     public sendRobotCommand(command: IRobotCommand): Promise<any> {
//         return new Promise((resolve, reject) => {
//             if (!this.isConnected) {
//                 this.messageQueue.push({
//                     event: 'robot:command',
//                     data: command
//                 });
//                 reject(new Error('WebSocket non connecté, commande mise en file d\'attente'));
//                 return;
//             }

//             const timeout = setTimeout(() => {
//                 reject(new Error('Timeout de commande robot'));
//             }, 10000); // 10 secondes timeout

//             // Écouter la réponse
//             const responseHandler = (response: any) => {
//                 if (response.commandId === command.id) {
//                     clearTimeout(timeout);
//                     this.off('command:response', responseHandler);
//                     response.success ? resolve(response) : reject(new Error(response.message));
//                 }
//             };

//             this.on('command:response', responseHandler);
//             this.send('robot:command', command);
//         });
//     }

//     /**
//      * Envoi de commande de mission
//      */
//     public sendMissionCommand(missionId: string, action: 'start' | 'pause' | 'stop' | 'cancel'): Promise<any> {
//         const command: IRobotCommand = {
//             id: `mission_${missionId}_${action}_${Date.now()}`,
//             robot_id: '', // Sera rempli par le backend
//             action: `${action}_mission` as any,
//             parameters: { mission_id: missionId },
//             created_at: new Date().toISOString(),
//             created_by: 'dashboard',
//             status: 'pending'
//         };

//         return this.sendRobotCommand(command);
//     }

//     /**
//      * Méthodes publiques
//      */
//     public send(event: string, data?: any): void {
//         if (this.isConnected && this.socket) {
//             this.socket.emit(event, data);
//         } else {
//             console.warn('⚠️ WebSocket non connecté, message non envoyé:', event);
//             this.messageQueue.push({ event, data });
//         }
//     }

//     public on(event: WebSocketEvent, callback: Function): void {
//         if (!this.eventListeners.has(event)) {
//             this.eventListeners.set(event, []);
//         }
//         this.eventListeners.get(event)!.push(callback);
//     }

//     public off(event: WebSocketEvent, callback: Function): void {
//         const callbacks = this.eventListeners.get(event);
//         if (callbacks) {
//             const index = callbacks.indexOf(callback);
//             if (index > -1) {
//                 callbacks.splice(index, 1);
//             }
//         }
//     }

//     public disconnect(): void {
//         if (this.socket) {
//             this.socket.disconnect();
//             this.socket = null;
//             this.isConnected = false;

//             store.dispatch(setConnectionStatus({
//                 status: 'disconnected',
//                 timestamp: new Date().toISOString(),
//                 reason: 'manual'
//             }));

//             console.log('👋 WebSocket déconnecté manuellement');
//         }
//     }

//     public getConnectionStatus(): boolean {
//         return this.isConnected;
//     }

//     /**
//      * Méthodes utilitaires
//      */
//     private emitEvent(event: WebSocketEvent, data: any): void {
//         const callbacks = this.eventListeners.get(event);
//         if (callbacks) {
//             callbacks.forEach(callback => {
//                 try {
//                     callback(data);
//                 } catch (error) {
//                     console.error(`Erreur dans le callback ${event}:`, error);
//                 }
//             });
//         }
//     }

//     private showNotification(alert: IAlert): void {
//         if ('Notification' in window && Notification.permission === 'granted') {
//             new Notification(`🚨 Sira Tanga - ${alert.title}`, {
//                 body: alert.message,
//                 icon: '/logo.png'
//             });
//         }
//     }

//     private mapAnomalyToAlertType(anomalyType: string): IAlert['type'] {
//         const mapping: Record<string, IAlert['type']> = {
//             'waste_pile': 'dechets',
//             'flood_risk': 'inondation',
//             'suspicious_activity': 'securite',
//             'road_damage': 'infrastructure',
//             'obstacle': 'infrastructure'
//         };

//         return mapping[anomalyType] || 'system';
//     }
// }

// // Instance singleton exportée
// export const webSocketService = new WebSocketService();

// // Hook React pour utiliser le service
// export const useWebSocket = () => {
//     const connect = () => webSocketService.connect();
//     const disconnect = () => webSocketService.disconnect();
//     const sendRobotCommand = (command: IRobotCommand) =>
//         webSocketService.sendRobotCommand(command);
//     const sendMissionCommand = (missionId: string, action: 'start' | 'pause' | 'stop' | 'cancel') =>
//         webSocketService.sendMissionCommand(missionId, action);
//     const getConnectionStatus = () => webSocketService.getConnectionStatus();

//     return {
//         connect,
//         disconnect,
//         sendRobotCommand,
//         sendMissionCommand,
//         getConnectionStatus,
//         on: webSocketService.on.bind(webSocketService),
//         off: webSocketService.off.bind(webSocketService),
//     };
// };