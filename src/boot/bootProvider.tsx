console.log("[boot] begin");

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { boot } from "./boot";
import type { BootState } from "./bootState";

// This context holds the boot state for the whole app.
const BootContext = createContext<BootState>({
    ready: false,
    data: null,
    error: null,
});

// Provider that runs boot() one time and exposes the results.
export function BootProvider({ children }: { children: React.ReactNode }) {
    // State is minimal: ready/data/error.
    const [state, setState] = useState<BootState>({
        ready: false,
        data: null,
        error: null,
    });

    // Run boot on first mount only.
    useEffect(() => {
        let mounted = true;

        (async () => {
            try {
                const data = await boot();

                // Only set state if the component is still mounted.
                if (!mounted) return;

                setState({
                    ready: true,
                    data,
                    error: null,
                });
            } catch (e: any) {
                if (!mounted) return;

                setState({
                    ready: true,
                    data: null,
                    error: e?.message ?? "Boot failed",
                });
            }
        })();

        // Cleanup to avoid setting state after unmount.
        return () => {
            mounted = false;
        };
    }, []);

    // Memoize context value so rerenders are stable.
    const value = useMemo(() => state, [state.ready, state.data, state.error]);

    return <BootContext.Provider value={value}>{children}</BootContext.Provider>;
}

// Hook used by screens to read boot state.
export function useBoot() {
    return useContext(BootContext);
}