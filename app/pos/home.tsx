import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useEffect, useState } from "react";

// ============================================
// IMPORTANT: These imports replace the dummy menu source with WatermelonDB
// ============================================
import { getActivationState } from "../../src/device/activationStorage";
import { menuCategoriesRepo } from "../../src/data/repositories/menuCategoriesRepo";
import { menuItemsRepo } from "../../src/data/repositories/menuItemsRepo";
import { PosHomeScreen } from "../../src/ui/screens/PosHomeScreen";

// ============================================
// Types used by the UI (simple and local)
// ============================================
type MenuCategoryUI = {
    id: string; // category remote_id
    name: string;
};

type MenuItemUI = {
    id: string; // item remote_id
    categoryId: string;
    name: string;
    price: number;
    image: string | null;
};

// Quantity options for the quantity bar
const QUANTITY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function PosHome() {

    return <PosHomeScreen />;
    // // ============================================
    // // STATE MANAGEMENT
    // // ============================================

    // // Track which category is currently selected (remote_id string)
    // const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    // // Track the selected quantity
    // const [selectedQuantity, setSelectedQuantity] = useState<number>(1);

    // // Store local menu loaded from WatermelonDB (UI shaped)
    // const [categories, setCategories] = useState<MenuCategoryUI[]>([]);
    // const [items, setItems] = useState<MenuItemUI[]>([]);

    // // Store the activated location id (so we pull the correct store menu)
    // const [locationId, setLocationId] = useState<string | null>(null);

    // // ============================================
    // // BOOTSTRAP MENU FROM LOCAL DB (WatermelonDB)
    // // - No Supabase sync here yet
    // // - This is purely: read what’s already cached locally
    // // ============================================
    // useEffect(() => {
    //     (async () => {
    //         // 1) Read activation state to get the bound location
    //         const activation = await getActivationState();
    //         if (!activation) {
    //             // If not activated, we can't know which location menu to load
    //             setLocationId(null);
    //             return;
    //         }

    //         // 2) Save location id for later use
    //         setLocationId(activation.locationId);

    //         // 3) Read categories from local WatermelonDB
    //         const dbCategories = await menuCategoriesRepo.listByLocation(activation.locationId);

    //         // 4) Convert Watermelon models -> simple UI objects, deduplicated by remoteId
    //         const seenCatIds = new Set<string>();
    //         const mappedCategories: MenuCategoryUI[] = [];
    //         for (const c of dbCategories) {
    //             const rid = (c as any).remoteId;
    //             if (!rid || seenCatIds.has(rid)) continue;
    //             seenCatIds.add(rid);
    //             mappedCategories.push({ id: rid, name: c.name });
    //         }

    //         // 5) Save categories to state
    //         setCategories(mappedCategories);

    //         // 6) If we have categories, default-select the first one
    //         if (mappedCategories.length) {
    //             setSelectedCategory(mappedCategories[0].id);
    //         } else {
    //             setSelectedCategory(null);
    //         }

    //         // 7) Read all items for this location from local WatermelonDB
    //         const dbItems = await menuItemsRepo.listByLocation(activation.locationId);

    //         // 8) Convert Watermelon models -> UI objects, deduplicated by remoteId
    //         const seenItemIds = new Set<string>();
    //         const mappedItems: MenuItemUI[] = [];
    //         for (const m of dbItems) {
    //             const rid = (m as any).remoteId;
    //             if (!rid || seenItemIds.has(rid)) continue;
    //             seenItemIds.add(rid);
    //             mappedItems.push({
    //                 id: rid,
    //                 categoryId: (m as any).categoryId ?? "",
    //                 name: m.name,
    //                 price: Number((m as any).price ?? 0),
    //                 image: (m as any).posImage ?? null,
    //             });
    //         }

    //         // 9) Save items to state
    //         setItems(mappedItems);


    //     })();
    //     // NOTE: We intentionally do not add selectedCategory as a dependency here
    //     // because this effect is just "initial local load".
    //     // When you add sync later, you'll trigger refresh after sync completes.
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, []);

    // // ============================================
    // // HELPER FUNCTIONS
    // // ============================================

    // // Filter menu items to only show items from the selected category
    // const getItemsForCategory = (categoryId: string | null): MenuItemUI[] => {
    //     if (!categoryId) return [];
    //     return items.filter((item) => item.categoryId === categoryId);
    // };

    // // Handle when a menu item is tapped (will add to order later)
    // const handleMenuItemPress = (item: MenuItemUI) => {
    //     // TODO: Add item to order with selectedQuantity
    //     console.log(`Add ${selectedQuantity}x ${item.name} to order`);
    // };

    // // ============================================
    // // RENDER FUNCTIONS
    // // ============================================

    // // Renders a single menu item tile
    // const renderMenuItem = (item: MenuItemUI) => {
    //     return (
    //         <TouchableOpacity key={item.id} style={styles.menuItem} onPress={() => handleMenuItemPress(item)}>
    //             {/* IMAGE PLACEHOLDER - You can swap to <Image /> later */}
    //             <View style={styles.menuItemImage}>
    //                 <View style={styles.menuItemImagePlaceholder}>
    //                     <Text style={styles.menuItemImagePlaceholderText}>IMG</Text>
    //                 </View>
    //             </View>

    //             {/* ITEM NAME */}
    //             <Text style={styles.menuItemName} numberOfLines={2}>
    //                 {item.name}
    //             </Text>
    //         </TouchableOpacity>
    //     );
    // };

    // // Renders a single category button
    // const renderCategoryButton = (category: { id: string; name: string }) => {
    //     const isSelected = selectedCategory === category.id;
    //     return (
    //         <TouchableOpacity
    //             key={category.id}
    //             style={[styles.categoryButton, isSelected && styles.categoryButtonSelected]}
    //             onPress={() => setSelectedCategory(category.id)}
    //         >
    //             <Text style={[styles.categoryButtonText, isSelected && styles.categoryButtonTextSelected]}>{category.name}</Text>
    //         </TouchableOpacity>
    //     );
    // };

    // // Renders a single quantity button
    // const renderQuantityButton = (quantity: number) => {
    //     const isSelected = selectedQuantity === quantity;
    //     return (
    //         <TouchableOpacity
    //             key={quantity}
    //             style={[styles.quantityButton, isSelected && styles.quantityButtonSelected]}
    //             onPress={() => setSelectedQuantity(quantity)}
    //         >
    //             <Text style={[styles.quantityButtonText, isSelected && styles.quantityButtonTextSelected]}>+{quantity}</Text>
    //         </TouchableOpacity>
    //     );
    // };

    // return (
    //     <SafeAreaView style={styles.container}>
    //         <View style={styles.contentContainer}>
    //             {/* ============================================ */}
    //             {/* LEFT SECTION: Menu Area */}
    //             {/* ============================================ */}
    //             <View style={styles.menuSection}>
    //                 {/* CATEGORIES BAR */}
    //                 <View style={styles.categoriesBar}>
    //                     <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScrollContent}>
    //                         {categories.map(renderCategoryButton)}
    //                     </ScrollView>
    //                 </View>

    //                 {/* If no menu is loaded yet, show a simple message */}
    //                 {categories.length === 0 ? (
    //                     <View style={{ padding: 12 }}>
    //                         <Text style={{ fontSize: 12, color: "#666" }}>No menu loaded.</Text>
    //                     </View>
    //                 ) : null}

    //                 {/* MENU CONTENT AREA */}
    //                 <View style={styles.menuContentArea}>
    //                     {/* MENU ITEMS GRID */}
    //                     <ScrollView style={styles.menuItemsGridScroll} contentContainerStyle={styles.menuItemsGrid} showsVerticalScrollIndicator>
    //                         {getItemsForCategory(selectedCategory).map(renderMenuItem)}
    //                     </ScrollView>

    //                     {/* QUANTITY BAR */}
    //                     <View style={styles.quantityBar}>
    //                         <Text style={styles.quantityBarTitle}>QTY</Text>
    //                         {QUANTITY_OPTIONS.map(renderQuantityButton)}
    //                     </View>
    //                 </View>
    //             </View>

    //             {/* ============================================ */}
    //             {/* RIGHT SECTION: Order Summary */}
    //             {/* ============================================ */}
    //             <View style={styles.checkoutSection}>
    //                 <Text style={styles.placeholderText}>Order summary will appear here</Text>
    //             </View>
    //         </View>
    //     </SafeAreaView>
    // );
}

// ============================================
// STYLES (unchanged)
// ============================================
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#ffffff" },
    contentContainer: { flex: 1, flexDirection: "row" },
    menuSection: { flex: 2, backgroundColor: "#ffffff", borderRightWidth: 1, borderColor: "#e0e0e0" },
    categoriesBar: { backgroundColor: "#333333", paddingVertical: 10, paddingHorizontal: 8 },
    categoriesScrollContent: { alignItems: "center", gap: 8 },
    categoryButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 4, backgroundColor: "#555555" },
    categoryButtonSelected: { backgroundColor: "#ffffff" },
    categoryButtonText: { color: "#ffffff", fontSize: 14, fontWeight: "500" },
    categoryButtonTextSelected: { color: "#333333" },
    menuContentArea: { flex: 1, flexDirection: "row" },
    menuItemsGridScroll: { flex: 1 },
    menuItemsGrid: { flexDirection: "row", flexWrap: "wrap", padding: 12, gap: 12 },
    menuItem: { width: 100, alignItems: "center" },
    menuItemImage: { width: 100, height: 100, borderRadius: 8, overflow: "hidden", backgroundColor: "#f0f0f0" },
    menuItemImagePlaceholder: { width: "100%", height: "100%", backgroundColor: "#e0e0e0", justifyContent: "center", alignItems: "center" },
    menuItemImagePlaceholderText: { color: "#999999", fontSize: 12, fontWeight: "500" },
    menuItemName: { marginTop: 6, fontSize: 12, textAlign: "center", color: "#333333" },
    quantityBar: { width: 60, backgroundColor: "#f0f0f0", paddingVertical: 8, alignItems: "center", borderLeftWidth: 1, borderColor: "#e0e0e0" },
    quantityBarTitle: { fontSize: 12, fontWeight: "bold", color: "#666666", marginBottom: 8 },
    quantityButton: { width: 44, height: 44, justifyContent: "center", alignItems: "center", marginVertical: 2, borderRadius: 4, backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#dddddd" },
    quantityButtonSelected: { backgroundColor: "#333333", borderColor: "#333333" },
    quantityButtonText: { fontSize: 14, fontWeight: "500", color: "#333333" },
    quantityButtonTextSelected: { color: "#ffffff" },
    checkoutSection: { flex: 1, backgroundColor: "#f5f5f5", padding: 16, justifyContent: "center", alignItems: "center" },
    placeholderText: { color: "#999999", fontSize: 14, textAlign: "center" },
});