// totals, discounts, tax inclusive/exclusive logic.
// src/domain/orders/totals.ts

/**
 * Totals engine for Spark POS.
 *
 * Responsible for:
 * - Calculating item totals
 * - Calculating subtotal
 * - Applying discounts
 * - Preparing totals before tax
 *
 * No DB logic. No UI logic.
 */

export type ItemTotalInput = {
    basePrice: number;
    quantity: number;
    modifierTotal?: number;
};

export type DiscountInput = {
    type: "PERCENT" | "FLAT";
    value: number;
};

/**
 * Round safely to 2 decimal currency precision.
 */
function roundCurrency(value: number): number {
    return Math.round(value * 100) / 100;
}

/**
 * Calculates total for a single item (including modifiers).
 */
export function calculateItemTotal(input: ItemTotalInput): number {
    const modifierTotal = input.modifierTotal ?? 0;

    const total = (input.basePrice + modifierTotal) * input.quantity;

    return roundCurrency(total);
}

/**
 * Calculates subtotal from all item totals.
 */
export function calculateSubtotal(itemTotals: number[]): number {
    const subtotal = itemTotals.reduce((acc, val) => acc + val, 0);
    return roundCurrency(subtotal);
}

/**
 * Applies discount to subtotal.
 */
export function applyDiscount(
    subtotal: number,
    discount?: DiscountInput
): {
    discountedSubtotal: number;
    discountAmount: number;
} {
    if (!discount) {
        return {
            discountedSubtotal: subtotal,
            discountAmount: 0
        };
    }

    let discountAmount = 0;

    if (discount.type === "PERCENT") {
        discountAmount = subtotal * (discount.value / 100);
    }

    if (discount.type === "FLAT") {
        discountAmount = discount.value;
    }

    discountAmount = roundCurrency(discountAmount);

    const discountedSubtotal = roundCurrency(
        Math.max(0, subtotal - discountAmount)
    );

    return {
        discountedSubtotal,
        discountAmount
    };
}