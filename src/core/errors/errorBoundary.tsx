
// src/core/errors/errorBoundary.tsx
//
// A React Error Boundary catches render-time crashes.
// (This won't catch every async error, but it catches the "white screen" crashes.)
//
// Franchise-grade POS reasons:
// - A crash on the register is catastrophic.
// - We capture the crash with device/location context so you can diagnose quickly.
// - We show a minimal fallback UI so staff aren't stuck staring at a blank screen.

import React from "react";
import { View, Text, Pressable } from "react-native";
import { captureError } from "../telemetry/telemetry";

type Props = {
    children: React.ReactNode;

    // Optional custom fallback.
    // If you omit, we render a minimal built-in fallback.
    fallback?: (p: { reset: () => void }) => React.ReactNode;
};

type State = {
    hasError: boolean;
    errorId: number; // used to reset boundary by changing key-ish state
};

export class ErrorBoundary extends React.Component<Props, State> {
    state: State = { hasError: false, errorId: 0 };

    static getDerivedStateFromError() {
        // Trigger fallback UI.
        return { hasError: true };
    }

    componentDidCatch(error: unknown, info: unknown) {
        // Report crash to telemetry with a stable code.
        // Keep meta small and safe.
        captureError(
            error,
            { code: "ui.render_crash", message: "Render crash" },
            {
                step: "react.error_boundary",
                meta: {
                    // React provides component stack here; it’s useful.
                    info,
                },
            }
        );
    }

    private reset = () => {
        // Reset boundary so app can attempt to render again.
        this.setState((s) => ({ hasError: false, errorId: s.errorId + 1 }));
    };

    render() {
        if (!this.state.hasError) return this.props.children;

        if (this.props.fallback) {
            return this.props.fallback({ reset: this.reset });
        }

        // Minimal fallback UI (no fancy styling).
        return (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 16 }}>
                <Text style={{ fontSize: 18, marginBottom: 12 }}>Something went wrong.</Text>
                <Text style={{ marginBottom: 16, textAlign: "center" }}>
                    Please restart the app. If this keeps happening, tell your manager.
                </Text>

                <Pressable onPress={this.reset} style={{ paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1 }}>
                    <Text>Try again</Text>
                </Pressable>
            </View>
        );
    }
}