// app/index.tsx
import React from "react";
import { View, ActivityIndicator, Text, Button } from "react-native";
import { Redirect } from "expo-router";
import { useBoot } from "../src/boot/bootProvider";


export default function Index() {
    // Read boot state (activation status, etc.)
    const { ready, data, error } = useBoot();
    // While boot is running, show minimal loading.
    if (!ready) {
        return (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                <ActivityIndicator />
            </View>
        );
    }

    // If boot failed, show minimal error.
    if (error) {
        return (
            <View style={{ flex: 1, padding: 16, justifyContent: "center" }}>
                <Text style={{ fontWeight: "600" }}>Boot failed</Text>
                <Text style={{ marginTop: 8 }}>{error}</Text>
                <View style={{ height: 12 }} />
                {/* Simple retry is just reload in dev; in production you might restart app */}
                <Button title="Retry" onPress={() => { }} />
            </View>
        );
    }

    // If device is not activated, go to activation screen.
    if (!data?.activated) {
        return <Redirect href="/auth/activate" />;
    }

    // If activated, go to authenticate screen (employee auth flow).
    return <Redirect href="/auth/authenticate" />;
}