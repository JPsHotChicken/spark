// src/domain/orders/taxes.ts

/**
 * Tax calculation rules for Spark POS.
 *
 * This file:
 * - Handles tax rate logic per location
 * - Supports future exemptions
 * - Contains NO database logic
 * - Contains NO UI logic
 */

export type TaxContext = {
    locationId: string;
    taxRate: number; // ex: 0.085
    taxExempt?: boolean;
};

/**
 * Round safely to 2 decimal currency precision.
 */
function roundCurrency(value: number): number {
    return Math.round(value * 100) / 100;
}

/**
 * Calculates tax for a given subtotal.
 */
export function calculateTax(
    subtotal: number,
    context: TaxContext
): number {
    if (context.taxExempt) {
        return 0;
    }

    const tax = subtotal * context.taxRate;
    return roundCurrency(tax);
}

/**
 * Calculates final total including tax and tip.
 */
export function calculateFinalTotal(
    subtotal: number,
    tax: number,
    tip: number = 0
): number {
    return roundCurrency(subtotal + tax + tip);
}