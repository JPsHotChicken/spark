// turns “UI selections” into a valid order.// src/domain/orders/orderBuilder.ts

/**
 * orderBuilder
 *
 * Turns UI selections into a valid domain-level order draft.
 *
 * This file:
 * - Enforces business rules
 * - Calculates totals deterministically
 * - Generates client IDs
 * - Produces a transaction + items + initial event
 *
 * This file does NOT:
 * - Write to DB
 * - Call Supabase
 * - Know about React
 */

import { v4 as uuidv4 } from "uuid";

/* -------------------------------------------------------------------------- */
/*                                  TYPES                                     */
/* -------------------------------------------------------------------------- */

export type ModifierSelection = {
    modifierSetId: string;
    selectedModifierIds: string[];
};

export type UIItemSelection = {
    menuItemId: string;
    basePrice: number;
    quantity: number;
    modifiers?: ModifierSelection[];
    note?: string;
};

export type BuildOrderInput = {
    locationId: string;
    employeeId: string;
    orderType: string; // order_type_enum
    taxRate: number;   // ex: 0.085
    items: UIItemSelection[];
};

/* -------------------------------------------------------------------------- */
/*                            DOMAIN RETURN TYPES                             */
/* -------------------------------------------------------------------------- */

export type BuiltTransaction = {
    clientId: string;
    locationId: string;
    orderType: string;
    subtotal: number;
    tax: number;
    total: number;
    tip: number;
    createdAt: number;
};

export type BuiltTransactionItem = {
    clientId: string;
    transactionClientId: string;
    menuItemId: string;
    quantity: number;
    basePrice: number;
    modifiers: string | null;
    note: string | null;
    itemTotal: number;
};

export type BuiltTransactionEvent = {
    clientId: string;
    transactionClientId: string;
    employeeId: string;
    transactionType: string; // transaction_status_enum
    orderStatus: string;     // order_status_enum
    payload: string | null;
    createdAt: number;
};

export type BuiltOrder = {
    transaction: BuiltTransaction;
    items: BuiltTransactionItem[];
    initialEvent: BuiltTransactionEvent;
};

/* -------------------------------------------------------------------------- */
/*                              HELPER FUNCTIONS                              */
/* -------------------------------------------------------------------------- */

/**
 * Rounds currency safely to 2 decimals.
 */
function roundCurrency(value: number): number {
    return Math.round(value * 100) / 100;
}

/**
 * Calculates total for a single item.
 */
function calculateItemTotal(
    basePrice: number,
    quantity: number
): number {
    return roundCurrency(basePrice * quantity);
}

/* -------------------------------------------------------------------------- */
/*                              MAIN BUILDER                                  */
/* -------------------------------------------------------------------------- */

export function buildOrder(input: BuildOrderInput): BuiltOrder {
    if (!input.items.length) {
        throw new Error("Cannot build order with zero items.");
    }

    const transactionClientId = uuidv4();
    const now = Date.now();

    let subtotal = 0;

    const builtItems: BuiltTransactionItem[] = input.items.map((item) => {
        if (item.quantity <= 0) {
            throw new Error("Item quantity must be greater than zero.");
        }

        const itemTotal = calculateItemTotal(
            item.basePrice,
            item.quantity
        );

        subtotal += itemTotal;

        return {
            clientId: uuidv4(),
            transactionClientId,
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            basePrice: item.basePrice,
            modifiers: item.modifiers
                ? JSON.stringify(item.modifiers)
                : null,
            note: item.note ?? null,
            itemTotal
        };
    });

    subtotal = roundCurrency(subtotal);

    const tax = roundCurrency(subtotal * input.taxRate);
    const total = roundCurrency(subtotal + tax);

    const transaction: BuiltTransaction = {
        clientId: transactionClientId,
        locationId: input.locationId,
        orderType: input.orderType,
        subtotal,
        tax,
        total,
        tip: 0,
        createdAt: now
    };

    const initialEvent: BuiltTransactionEvent = {
        clientId: uuidv4(),
        transactionClientId,
        employeeId: input.employeeId,
        transactionType: "CREATED",
        orderStatus: "OPEN",
        payload: null,
        createdAt: now
    };

    return {
        transaction,
        items: builtItems,
        initialEvent
    };
}