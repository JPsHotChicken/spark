// app/_layout.tsx
import React from "react";
import { Stack } from "expo-router";

// BootProvider runs the boot sequence once for the whole app.
import { BootProvider } from "../src/boot/bootProvider";




export default function RootLayout() {
    return (

        // Wrap the entire router so every screen can access boot state.
        <BootProvider>
            <Stack screenOptions={{ headerShown: false }}>
                {/* Entry route: decides where to go first */}
                <Stack.Screen name="index" />

                {/* Auth route group: /auth/* */}
                <Stack.Screen name="auth" />

                {/* POS route group: /pos/* */}
                <Stack.Screen name="pos" />
            </Stack>
        </BootProvider>
    );
}