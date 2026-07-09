import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import crypto from "crypto";

// Type for Midtrans notification
interface MidtransNotification {
    order_id: string;
    transaction_status: string;
    fraud_status?: string;
    payment_type?: string;
    signature_key: string;
    status_code: string;
    gross_amount: string;
}

// Verify Midtrans signature
function verifySignature(notification: MidtransNotification): boolean {
    const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
    const signatureInput = `${notification.order_id}${notification.status_code}${notification.gross_amount}${serverKey}`;
    const expectedSignature = crypto.createHash("sha512").update(signatureInput).digest("hex");
    return expectedSignature === notification.signature_key;
}

// POST - Handle Midtrans webhook notification
export async function POST(request: NextRequest) {
    try {
        const notification: MidtransNotification = await request.json();

        console.log("Received Midtrans notification:", notification);

        // Verify signature (optional in sandbox, required in production)
        const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
        if (isProduction && !verifySignature(notification)) {
            console.error("Invalid signature");
            return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
        }

        const { order_id, transaction_status, fraud_status, payment_type } = notification;

        // Find booking by midtransOrderId
        const booking = await prisma.booking.findUnique({
            where: { midtransOrderId: order_id },
        });

        if (!booking) {
            console.error("Booking not found for order:", order_id);
            return NextResponse.json({ error: "Booking not found" }, { status: 404 });
        }

        // Determine payment status based on transaction_status
        let paymentStatus = booking.paymentStatus;
        let bookingStatus = booking.status;
        let paidAt: Date | null = null;

        if (transaction_status === "capture" || transaction_status === "settlement") {
            // Check fraud status for credit card capture
            if (transaction_status === "capture" && fraud_status === "challenge") {
                paymentStatus = "pending";
            } else {
                paymentStatus = "paid";
                bookingStatus = "confirmed";
                paidAt = new Date();
            }
        } else if (transaction_status === "pending") {
            paymentStatus = "pending";
        } else if (transaction_status === "deny") {
            paymentStatus = "failed";
        } else if (transaction_status === "cancel") {
            paymentStatus = "failed";
            bookingStatus = "cancelled";
        } else if (transaction_status === "expire") {
            paymentStatus = "expired";
        } else if (transaction_status === "refund") {
            paymentStatus = "refunded";
        }

        // Update booking
        await prisma.booking.update({
            where: { id: booking.id },
            data: {
                paymentStatus,
                status: bookingStatus,
                paymentMethod: payment_type || booking.paymentMethod,
                ...(paidAt && { paidAt }),
            },
        });

        console.log(`Booking ${booking.id} updated: paymentStatus=${paymentStatus}, status=${bookingStatus}`);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error processing Midtrans notification:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
