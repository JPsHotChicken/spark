// src/device/activationStorage.ts
import * as SecureStore from "expo-secure-store";

const KEYS = {
    locationId: "spark.locationId",
    fingerprint: "spark.fingerprint",
    deviceName: "spark.deviceName",
    activatedAt: "spark.activatedAt",
};

export type ActivationState = {
    locationId: string;
    fingerprint: string;
    deviceName: string | null;
    activatedAt: number;
};

export async function getActivationState(): Promise<ActivationState | null> {
    const locationId = await SecureStore.getItemAsync(KEYS.locationId);
    const fingerprint = await SecureStore.getItemAsync(KEYS.fingerprint);
    if (!locationId || !fingerprint) return null;

    const deviceName = (await SecureStore.getItemAsync(KEYS.deviceName)) ?? null;
    const activatedAtRaw = await SecureStore.getItemAsync(KEYS.activatedAt);
    const activatedAt = activatedAtRaw ? Number(activatedAtRaw) : Date.now();

    return { locationId, fingerprint, deviceName, activatedAt };
}

export async function setActivationState(state: ActivationState) {
    await SecureStore.setItemAsync(KEYS.locationId, state.locationId);
    await SecureStore.setItemAsync(KEYS.fingerprint, state.fingerprint);
    if (state.deviceName) await SecureStore.setItemAsync(KEYS.deviceName, state.deviceName);
    await SecureStore.setItemAsync(KEYS.activatedAt, String(state.activatedAt));
}

export async function clearActivationState() {
    await SecureStore.deleteItemAsync(KEYS.locationId);
    await SecureStore.deleteItemAsync(KEYS.fingerprint);
    await SecureStore.deleteItemAsync(KEYS.deviceName);
    await SecureStore.deleteItemAsync(KEYS.activatedAt);
}