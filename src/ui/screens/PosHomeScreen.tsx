

// src/ui/screens/PosHomeScreen.tsx
//
// POS Home Screen (UI-only)
//
// Layout goal (iPad POS):
// - Left 2/3: Menu browser
//   - Top: Category bar
//   - Below: Grid of menu items for selected category
// - Right 1/3: Cart
//   - Lines, quick qty edits, remove, clear
//   - Totals summary
//
// IMPORTANT ARCHITECTURE RULES (franchise-grade POS):
// - This file is UI only.
// - Do NOT talk to Supabase, WatermelonDB, printers, Stripe, etc from here.
// - Use hooks for data/state/actions.
// - Keep styling minimal while you iterate on functionality.

import React, { useMemo, useState } from "react";
import {
    View,
    Text,
    Pressable,
    ScrollView,
    FlatList,
    TextInput,
} from "react-native";

// UI hooks (you should implement these in src/ui/hooks/*)
// NOTE: These imports are intentionally UI-facing.
//       They hide DB/sync complexity behind a stable interface.
import { useMenu } from "../hooks/useMenu";
import { useCart } from "../hooks/useCart";
import { useTotals } from "../hooks/useTotals";

// Core logging (safe + consistent). UI should rarely call telemetry directly.
import { logger } from "../../core/logging/logger";

// Simple sizing constants for the split layout.
const LEFT_FLEX = 2;
const RIGHT_FLEX = 1;

// How many columns to show in the menu grid.
// You can tune this per device later.
const MENU_COLUMNS = 3;

export default function PosHomeScreen() {
    // ------------------------------------------------------------
    // DATA (via hooks)
    // ------------------------------------------------------------

    // Menu hook provides categories + items + helpers.
    // - categories: array of menu categories
    // - itemsByCategory: function to fetch items for a category (already filtered)
    // - status: loading/ready/error so UI can show skeletons/errors
    const menu = useMenu();

    // Cart hook owns the cart state + actions.
    // It should be fast, local, and UI friendly.
    const cart = useCart();

    // Totals hook computes derived values from the cart.
    // Keep totals PURE (no network/DB) so it always works offline.
    const totals = useTotals(cart);

    // ------------------------------------------------------------
    // UI STATE (screen-only)
    // ------------------------------------------------------------

    // Selected category (UI state). Default to first category once loaded.
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

    // Simple search (UI state). Keep it optional/minimal.
    const [searchQuery, setSearchQuery] = useState<string>("");

    // When categories load, choose the first category if none selected.
    // We do this with useMemo to avoid extra effects.
    const effectiveCategoryId = useMemo(() => {
        // If already selected, keep it.
        if (selectedCategoryId) return selectedCategoryId;

        // Otherwise pick the first category once we have them.
        const first = menu.categories?.[0];
        return first?.id ?? null;
    }, [selectedCategoryId, menu.categories]);

    // Grab items for the selected category.
    // The menu hook should make this efficient (cached / memoized / query-backed).
    const categoryItems = useMemo(() => {
        if (!effectiveCategoryId) return [];

        // Menu hook should filter by search query if you expose it.
        // For now we do a small UI filter to keep this screen self-contained.
        const items = menu.itemsByCategory(effectiveCategoryId);

        if (!searchQuery.trim()) return items;

        const q = searchQuery.trim().toLowerCase();
        return items.filter((it: any) => {
            const name = String(it?.name ?? "").toLowerCase();
            return name.includes(q);
        });
    }, [effectiveCategoryId, menu, searchQuery]);

    // ------------------------------------------------------------
    // UI HANDLERS
    // ------------------------------------------------------------

    function onSelectCategory(categoryId: string) {
        setSelectedCategoryId(categoryId);

        // Debug trace (dev-only). This helps you verify UI flows while building.
        logger.debug("category selected", { categoryId });
    }

    function onAddItemToCart(item: any) {
        // UI calls cart actions. Cart hook handles the business details.
        // The hook decides whether to open modifiers modal, etc.
        cart.addItem(item);

        logger.debug("item added to cart", { menuItemId: item?.id });
    }

    // ------------------------------------------------------------
    // RENDER HELPERS
    // ------------------------------------------------------------

    function renderCategoryBar() {
        // Basic: horizontal scroll of category buttons.
        return (
            <View style={{ borderBottomWidth: 1, paddingVertical: 8 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 8 }}>
                    {(menu.categories ?? []).map((cat: any) => {
                        const active = cat.id === effectiveCategoryId;

                        return (
                            <Pressable
                                key={cat.id}
                                onPress={() => onSelectCategory(cat.id)}
                                style={{
                                    paddingVertical: 8,
                                    paddingHorizontal: 12,
                                    borderWidth: 1,
                                    borderRadius: 6,
                                    // Keep styling minimal: active state uses subtle background.
                                    backgroundColor: active ? "#eee" : "transparent",
                                }}
                            >
                                <Text>{cat.name}</Text>
                            </Pressable>
                        );
                    })}
                </ScrollView>

                {/* Optional search bar (UI only). You can remove if you want it later. */}
                <View style={{ paddingHorizontal: 8, paddingTop: 8 }}>
                    <TextInput
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Search items"
                        autoCorrect={false}
                        style={{
                            borderWidth: 1,
                            borderRadius: 6,
                            paddingHorizontal: 10,
                            paddingVertical: 8,
                        }}
                    />
                </View>
            </View>
        );
    }

    function renderMenuGrid() {
        // Loading/error states are driven by the hook.
        if (menu.status === "loading") {
            return (
                <View style={{ padding: 12 }}>
                    <Text>Loading menu…</Text>
                </View>
            );
        }

        if (menu.status === "error") {
            return (
                <View style={{ padding: 12 }}>
                    <Text style={{ marginBottom: 8 }}>Menu unavailable.</Text>
                    <Pressable
                        onPress={menu.refresh}
                        style={{ paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1, alignSelf: "flex-start" }}
                    >
                        <Text>Retry</Text>
                    </Pressable>
                </View>
            );
        }

        // Basic grid using FlatList.
        // If you prefer performance, swap to FlashList later.
        return (
            <FlatList
                data={categoryItems}
                keyExtractor={(it: any) => String(it.id)}
                numColumns={MENU_COLUMNS}
                contentContainerStyle={{ padding: 8 }}
                columnWrapperStyle={{ gap: 8 }}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                renderItem={({ item }: { item: any }) => {
                    return (
                        <Pressable
                            onPress={() => onAddItemToCart(item)}
                            style={{
                                flex: 1,
                                borderWidth: 1,
                                borderRadius: 8,
                                padding: 10,
                                minHeight: 70,
                                justifyContent: "space-between",
                            }}
                        >
                            <Text numberOfLines={2} style={{ marginBottom: 8 }}>
                                {item.name}
                            </Text>

                            {/* Price display (keep simple). */}
                            <Text>${Number(item.price ?? 0).toFixed(2)}</Text>
                        </Pressable>
                    );
                }}
            />
        );
    }

    function renderCart() {
        return (
            <View style={{ flex: 1 }}>
                {/* Cart header */}
                <View style={{ borderBottomWidth: 1, padding: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontSize: 18 }}>Cart</Text>

                    <Pressable
                        onPress={cart.clear}
                        style={{ paddingVertical: 8, paddingHorizontal: 10, borderWidth: 1, borderRadius: 6 }}
                    >
                        <Text>Clear</Text>
                    </Pressable>
                </View>

                {/* Cart lines */}
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12, gap: 10 }}>
                    {(cart.lines ?? []).length === 0 ? (
                        <Text>Cart is empty.</Text>
                    ) : (
                        (cart.lines ?? []).map((line: any) => {
                            return (
                                <View key={line.id} style={{ borderWidth: 1, borderRadius: 8, padding: 10 }}>
                                    <Text numberOfLines={2} style={{ marginBottom: 8 }}>
                                        {line.name}
                                    </Text>

                                    {/* Qty controls (minimal). */}
                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
                                        <Pressable
                                            onPress={() => cart.decrement(line.id)}
                                            style={{ paddingVertical: 6, paddingHorizontal: 10, borderWidth: 1, borderRadius: 6 }}
                                        >
                                            <Text>-</Text>
                                        </Pressable>

                                        <Text>Qty: {line.qty}</Text>

                                        <Pressable
                                            onPress={() => cart.increment(line.id)}
                                            style={{ paddingVertical: 6, paddingHorizontal: 10, borderWidth: 1, borderRadius: 6 }}
                                        >
                                            <Text>+</Text>
                                        </Pressable>

                                        <View style={{ flex: 1 }} />

                                        <Pressable
                                            onPress={() => cart.remove(line.id)}
                                            style={{ paddingVertical: 6, paddingHorizontal: 10, borderWidth: 1, borderRadius: 6 }}
                                        >
                                            <Text>Remove</Text>
                                        </Pressable>
                                    </View>

                                    {/* Line total */}
                                    <Text style={{ textAlign: "right" }}>
                                        ${Number(line.lineTotal ?? 0).toFixed(2)}
                                    </Text>
                                </View>
                            );
                        })
                    )}
                </ScrollView>

                {/* Totals + checkout CTA */}
                <View style={{ borderTopWidth: 1, padding: 12, gap: 8 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text>Subtotal</Text>
                        <Text>${Number(totals.subtotal ?? 0).toFixed(2)}</Text>
                    </View>

                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text>Tax</Text>
                        <Text>${Number(totals.tax ?? 0).toFixed(2)}</Text>
                    </View>

                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontSize: 16 }}>Total</Text>
                        <Text style={{ fontSize: 16 }}>${Number(totals.total ?? 0).toFixed(2)}</Text>
                    </View>

                    {/* Checkout button: UI-only action should navigate via router in the route wrapper.
                        If you want navigation here, expose `onCheckout()` prop or a hook like useCheckoutNavigation(). */}
                    <Pressable
                        onPress={cart.beginCheckout}
                        disabled={(cart.lines ?? []).length === 0}
                        style={{
                            paddingVertical: 12,
                            borderWidth: 1,
                            borderRadius: 8,
                            alignItems: "center",
                            opacity: (cart.lines ?? []).length === 0 ? 0.5 : 1,
                        }}
                    >
                        <Text>Checkout</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    // ------------------------------------------------------------
    // MAIN RENDER
    // ------------------------------------------------------------

    return (
        <View style={{ flex: 1, flexDirection: "row" }}>
            {/* LEFT: menu (2/3) */}
            <View style={{ flex: LEFT_FLEX, borderRightWidth: 1 }}>
                {renderCategoryBar()}
                {renderMenuGrid()}
            </View>

            {/* RIGHT: cart (1/3) */}
            <View style={{ flex: RIGHT_FLEX }}>
                {renderCart()}
            </View>
        </View>
    );
}