import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { coreApi } from "@/lib/midtrans";

// GET - Check payment status from Midtrans
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        // Get booking
        const booking = await prisma.booking.findUnique({
            where: { id, userId: session.user.id },
            include: { studio: true, user: true },
        });

        if (!booking) {
            return NextResponse.json(
                { error: "Booking tidak ditemukan" },
                { status: 404 }
            );
        }

        // If no Midtrans order ID, return current status
        if (!booking.midtransOrderId) {
            return NextResponse.json({
                paymentStatus: booking.paymentStatus,
                status: booking.status,
                message: "Belum ada transaksi pembayaran",
            });
        }

        // Check status from Midtrans
        let midtransStatus;
        try {
            midtransStatus = await coreApi.transaction.status(booking.midtransOrderId);
        } catch (error: any) {
            // If transaction not found on Midtrans, return current status
            if (error.httpStatusCode === 404) {
                return NextResponse.json({
                    paymentStatus: booking.paymentStatus,
                    status: booking.status,
                    message: "Transaksi tidak ditemukan di Midtrans",
                });
            }
            throw error;
        }

        console.log("Midtrans status response:", midtransStatus);

        // Determine payment status based on transaction_status
        let paymentStatus = booking.paymentStatus;
        let bookingStatus = booking.status;
        let paidAt: Date | null = null;
        const transactionStatus = midtransStatus.transaction_status;
        const fraudStatus = midtransStatus.fraud_status;

        if (transactionStatus === "capture" || transactionStatus === "settlement") {
            if (transactionStatus === "capture" && fraudStatus === "challenge") {
                paymentStatus = "pending";
            } else {
                paymentStatus = "paid";
                bookingStatus = "confirmed";
                paidAt = new Date(midtransStatus.settlement_time || midtransStatus.transaction_time);
            }
        } else if (transactionStatus === "pending") {
            paymentStatus = "pending";
        } else if (transactionStatus === "deny") {
            paymentStatus = "failed";
        } else if (transactionStatus === "cancel") {
            paymentStatus = "failed";
            bookingStatus = "cancelled";
        } else if (transactionStatus === "expire") {
            paymentStatus = "expired";
        } else if (transactionStatus === "refund" || transactionStatus === "partial_refund") {
            paymentStatus = "refunded";
        }

        // Update booking if status changed
        if (paymentStatus !== booking.paymentStatus || bookingStatus !== booking.status) {
            await prisma.booking.update({
                where: { id: booking.id },
                data: {
                    paymentStatus,
                    status: bookingStatus,
                    paymentMethod: midtransStatus.payment_type || booking.paymentMethod,
                    ...(paidAt && { paidAt }),
                },
            });
        }

        return NextResponse.json({
            paymentStatus,
            status: bookingStatus,
            paymentMethod: midtransStatus.payment_type,
            transactionTime: midtransStatus.transaction_time,
            settlementTime: midtransStatus.settlement_time,
            updated: paymentStatus !== booking.paymentStatus || bookingStatus !== booking.status,
        });
    } catch (error) {
        console.error("Error checking payment status:", error);
        return NextResponse.json(
            { error: "Gagal mengecek status pembayaran" },
            { status: 500 }
        );
    }
}
