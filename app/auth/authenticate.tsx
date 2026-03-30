// app/auth/authenticate.tsx
import React, { useEffect, useState } from "react";
import { View, Text, Button, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";

// Device activation storage
import { getActivationState, clearActivationState, type ActivationState } from "../../src/device/activationStorage";

export default function AuthenticateScreen() {
    // Router for navigation
    const router = useRouter();

    // Loading while we check activation state
    const [loading, setLoading] = useState(true);

    // Stored activation info (location binding)
    const [activation, setActivation] = useState<ActivationState | null>(null);

    // On mount: confirm the device is activated
    useEffect(() => {
        (async () => {
            try {
                const state = await getActivationState();

                // If not activated, force activation flow
                if (!state) {
                    router.replace("/auth/activate");
                    return;
                }

                // Save activation state for display
                setActivation(state);
            } catch (e: any) {
                Alert.alert("Error", e?.message ?? "Failed to read activation state.");
            } finally {
                setLoading(false);
            }
        })();
    }, [router]);

    // Go straight to POS home (temporary until you wire employee login)
    const goToPos = () => {
        router.replace("/pos/home");
    };

    // Reset activation (so it will ask for the key again)
    const resetDevice = async () => {
        Alert.alert(
            "Reset device?",
            "This removes activation and requires the activation key again.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Reset",
                    style: "destructive",
                    onPress: async () => {
                        await clearActivationState();
                        router.replace("/auth/activate");
                    },
                },
            ]
        );
    };

    // Loading UI
    if (loading) {
        return (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                <ActivityIndicator />
                <Text style={{ marginTop: 8 }}>Checking device...</Text>
            </View>
        );
    }

    // If something is off, provide a basic fallback
    if (!activation) {
        return (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                <Text>Device not activated.</Text>
                <View style={{ height: 12 }} />
                <Button title="Activate" onPress={() => router.replace("/auth/activate")} />
            </View>
        );
    }

    // Activated screen (minimal)
    return (
        <View style={{ flex: 1, padding: 16, justifyContent: "center" }}>
            <Text style={{ fontSize: 18, fontWeight: "600" }}>Ready</Text>

            <View style={{ height: 12 }} />

            <Text>Location: {activation.locationId}</Text>
            <Text>Device: {activation.deviceName ?? "(unnamed)"}</Text>

            <View style={{ height: 20 }} />

            <Button title="Enter POS" onPress={goToPos} />

            <View style={{ height: 12 }} />

            <Button title="Reset Device" onPress={resetDevice} />
        </View>
    );
}