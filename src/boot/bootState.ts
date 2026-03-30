// src/boot/bootState.ts

// This type describes what "boot" produces for the rest of the app.
export type BootData = {
    // Whether this device has been activated (activation key was entered previously).
    activated: boolean;

    // Only set if activated.
    locationId: string | null;

    // Only set if activated.
    fingerprint: string | null;
};

// This type describes the boot status that screens can use.
export type BootState = {
    // Boot finished running (success or failure).
    ready: boolean;

    // Boot succeeded and produced data.
    data: BootData | null;

    // Boot failed with an error message.
    error: string | null;
};