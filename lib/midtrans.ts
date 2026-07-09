import midtransClient from "midtrans-client";

// Midtrans Snap untuk frontend payment
export const snap = new midtransClient.Snap({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
    serverKey: process.env.MIDTRANS_SERVER_KEY || "",
    clientKey: process.env.MIDTRANS_CLIENT_KEY || "",
});

// Midtrans Core API untuk backend
export const coreApi = new midtransClient.CoreApi({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
    serverKey: process.env.MIDTRANS_SERVER_KEY || "",
    clientKey: process.env.MIDTRANS_CLIENT_KEY || "",
});

// Helper function untuk generate order ID
export function generateOrderId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `SANGGARMIMI-${timestamp}-${random}`;
}

// Type untuk Midtrans transaction
export interface MidtransTransaction {
    order_id: string;
    gross_amount: number;
    customer_details: {
        first_name: string;
        email: string;
        phone?: string;
    };
    item_details: Array<{
        id: string;
        price: number;
        quantity: number;
        name: string;
    }>;
    custom_expiry?: {
        expiry_duration: number;
        unit: string;
    };
}
