// app/auth/activate.tsx
import React, { useState } from "react";
import { Alert, Button, KeyboardAvoidingView, Platform, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";

// Calls Supabase to validate the key, registers the device, then saves activation locally
import { activateDevice } from "../../src/device/activationService";

// Form shape for this screen
type FormValues = {
    activationKey: string;
    deviceName: string;
};

export default function ActivateScreen() {
    // Router for navigation
    const router = useRouter();

    // Simple loading flag so users can’t spam activate
    const [submitting, setSubmitting] = useState(false);

    // React Hook Form for input handling + validation
    const { control, handleSubmit } = useForm<FormValues>({
        defaultValues: { activationKey: "", deviceName: "" },
        mode: "onChange",
    });

    // Submit handler:
    // 1) Validate inputs
    // 2) Call activation service
    // 3) Redirect to authenticate screen if successful
    const onSubmit = handleSubmit(async (values) => {
        try {
            setSubmitting(true);

            const activationKey = values.activationKey.trim();
            const deviceName = values.deviceName.trim();

            // Basic guard before network call
            if (!activationKey) {
                Alert.alert("Activation key required", "Enter the activation key you were given.");
                return;
            }

            // Perform activation:
            // - validate key against Supabase locations.activation_key
            // - register device in Supabase devices table
            // - persist activation state locally so we never ask again
            await activateDevice({
                activationKey,
                deviceName: deviceName.length ? deviceName : undefined,
            });

            // Activation complete → proceed to employee auth flow
            router.replace("/auth/authenticate");
        } catch (e: any) {
            Alert.alert("Activation failed", e?.message ?? "Could not activate this device.");
        } finally {
            setSubmitting(false);
        }
    });

    return (
        // Keyboard avoidance so inputs stay visible when keyboard is open
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ flex: 1, padding: 16, justifyContent: "center" }}
        >
            <View>
                {/* Title */}
                <Text style={{ fontSize: 18, fontWeight: "600" }}>Activate device</Text>

                {/* Description */}
                <Text style={{ marginTop: 8 }}>
                    Enter the physical activation key for this location. This is required only once.
                </Text>

                {/* Activation Key Input */}
                <Text style={{ marginTop: 16 }}>Activation key</Text>
                <Controller
                    control={control}
                    name="activationKey"
                    rules={{ required: true }}
                    render={({ field: { value, onChange, onBlur } }) => (
                        <TextInput
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            placeholder="123456"
                            keyboardType="number-pad"
                            editable={!submitting}
                            autoCapitalize="none"
                            autoCorrect={false}
                            style={{
                                borderWidth: 1,
                                padding: 10,
                                marginTop: 6,
                            }}
                        />
                    )}
                />

                {/* Optional Device Name Input */}
                <Text style={{ marginTop: 16 }}>Device name (optional)</Text>
                <Controller
                    control={control}
                    name="deviceName"
                    render={({ field: { value, onChange, onBlur } }) => (
                        <TextInput
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            placeholder="Front POS 1"
                            editable={!submitting}
                            autoCapitalize="words"
                            autoCorrect={false}
                            maxLength={40}
                            style={{
                                borderWidth: 1,
                                padding: 10,
                                marginTop: 6,
                            }}
                        />
                    )}
                />

                {/* Submit Button */}
                <View style={{ marginTop: 20 }}>
                    <Button title={submitting ? "Activating..." : "Activate"} onPress={onSubmit} disabled={submitting} />
                </View>

                {/* Small note */}
                <Text style={{ marginTop: 12 }}>
                    To move this device to another store later, use the Reset option.
                </Text>
            </View>
        </KeyboardAvoidingView>
    );
}