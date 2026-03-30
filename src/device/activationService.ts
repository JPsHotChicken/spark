// src/device/activationService.ts
import { supabase } from "../clients/supabase/client";
import { setActivationState } from "./activationStorage";
import { randomUUID } from "expo-crypto";

export async function activateDevice(params: { activationKey: string; deviceName?: string }) {
    const activationKeyNum = Number(params.activationKey);
    if (!Number.isFinite(activationKeyNum)) throw new Error("Activation key must be a number.");

    // 1) Validate key -> location
    const { data: location, error } = await supabase
        .from("locations")
        .select("id, active")
        .eq("activation_key", activationKeyNum)
        .eq("active", true)
        .single();

    if (error || !location) throw new Error("Invalid activation key.");

    const locationId = String(location.id);
    const fingerprint = randomUUID();

    // 2) Register device in Supabase
    const { error: upsertErr } = await supabase.from("devices").upsert(
        {
            location_id: Number(location.id),
            name: params.deviceName ?? null,
            fingerprint,
            created_at: new Date().toISOString(),
        },
        { onConflict: "fingerprint" }
    );

    if (upsertErr) throw new Error("Device registration failed.");

    // 3) Persist locally so we never ask again
    await setActivationState({
        locationId,
        fingerprint,
        deviceName: params.deviceName ?? null,
        activatedAt: Date.now(),
    });

    return { locationId, fingerprint };
}