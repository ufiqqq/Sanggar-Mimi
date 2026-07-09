import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import crypto from "crypto";

// Midtrans Notification Handler (Webhook)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const {
            order_id,
            status_code,
            gross_amount,
            signature_key,
            transaction_status,
            fraud_status,
            payment_type,
        } = body;

        // Verify signature
        const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
        const expectedSignature = crypto
            .createHash("sha512")
            .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
            .digest("hex");

        if (signature_key !== expectedSignature) {
            console.error("Invalid signature");
            return NextResponse.json(
                { error: "Invalid signature" },
                { status: 403 }
            );
        }

        // Find booking by Midtrans order ID
        const booking = await prisma.booking.findUnique({
            where: { midtransOrderId: order_id },
        });

        if (!booking) {
            console.error("Booking not found for order:", order_id);
            return NextResponse.json(
                { error: "Booking not found" },
                { status: 404 }
            );
        }

        // Determine payment status based on transaction status
        let paymentStatus = booking.paymentStatus;
        let bookingStatus = booking.status;
        let paidAt: Date | null = null;

        if (transaction_status === "capture") {
            if (fraud_status === "accept") {
                paymentStatus = "paid";
                bookingStatus = "confirmed";
                paidAt = new Date();
            } else if (fraud_status === "challenge") {
                paymentStatus = "pending";
            }
        } else if (transaction_status === "settlement") {
            paymentStatus = "paid";
            bookingStatus = "confirmed";
            paidAt = new Date();
        } else if (transaction_status === "pending") {
            paymentStatus = "pending";
        } else if (
            transaction_status === "deny" ||
            transaction_status === "cancel" ||
            transaction_status === "failure"
        ) {
            paymentStatus = "failed";
        } else if (transaction_status === "expire") {
            paymentStatus = "expired";
        }

        // Update booking
        await prisma.booking.update({
            where: { id: booking.id },
            data: {
                paymentStatus,
                status: bookingStatus,
                paymentMethod: payment_type,
                paidAt,
            },
        });

        console.log(`Payment notification processed: ${order_id} - ${transaction_status}`);

        return NextResponse.json({ status: "OK" });
    } catch (error) {
        console.error("Error processing notification:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
