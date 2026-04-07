import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BaselineRun {
    taskName: string;
    score: number;
    modelName: string;
    timestamp: Time;
}
export interface LeaderboardEntry {
    agentName: string;
    taskName: string;
    score: number;
    timestamp: Time;
    sessionId: string;
}
export interface Session {
    created: Time;
    done: boolean;
    user: Principal;
    taskId: string;
    updated: Time;
    cumReward: number;
    stepCount: bigint;
}
export type Time = bigint;
export interface EnvironmentMeta {
    tasks: Array<string>;
    name: string;
    description: string;
    version: string;
}
export type TaskName = string;
export type SessionId = string;
export interface backendInterface {
    createSession(user: Principal, taskId: string): Promise<SessionId>;
    endSession(sessionId: SessionId): Promise<void>;
    getAllBaselines(): Promise<Array<BaselineRun>>;
    getBaseline(taskName: TaskName): Promise<BaselineRun>;
    getEnvironmentMeta(): Promise<EnvironmentMeta>;
    getSession(sessionId: SessionId): Promise<Session>;
    getTopScores(taskName: string): Promise<Array<LeaderboardEntry>>;
    isSessionActive(sessionId: SessionId): Promise<boolean>;
    storeBaseline(taskName: string, score: number, modelName: string): Promise<void>;
    submitScore(sessionId: SessionId, agentName: string, taskName: string, score: number): Promise<void>;
    updateSession(sessionId: SessionId, stepCount: bigint, cumReward: number): Promise<void>;
}
