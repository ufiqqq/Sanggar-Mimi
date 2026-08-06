import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { coreApi } from "@/lib/midtrans";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        // Verify session and role
        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        // Fetch the booking
        const booking = await prisma.booking.findUnique({
            where: { id },
        });

        if (!booking) {
            return NextResponse.json(
                { error: "Booking tidak ditemukan" },
                { status: 404 }
            );
        }

        // Validate refund eligibility
        if (booking.paymentStatus !== "paid" && booking.paymentStatus !== "refund_pending") {
            return NextResponse.json(
                { error: "Hanya booking yang berstatus 'Paid' atau 'Refund Pending' yang dapat direfund" },
                { status: 400 }
            );
        }

        let isManual = false;
        try {
            const body = await request.json();
            isManual = body?.manual === true;
        } catch (e) {
            // Request body might be empty or invalid JSON
        }

        const refundKey = `ref-admin-${booking.id}-${Date.now()}`;

        if (!isManual) {
            // Attempt Midtrans refund
            try {
                if (booking.midtransOrderId) {
                    const refundResponse = await coreApi.transaction.refund(booking.midtransOrderId, {
                        refund_key: refundKey,
                        amount: booking.totalPrice,
                        reason: "Refund oleh Admin",
                    });
                    console.log("Midtrans admin refund response:", refundResponse);
                }
            } catch (midtransError: any) {
                console.error("Midtrans refund error in Admin route:", midtransError);
                
                // Return error response back to Admin client so they can see why it failed
                return NextResponse.json(
                    { 
                        error: midtransError.message || "Gagal memproses refund ke Midtrans. Silakan periksa dashboard Midtrans.",
                        code: "MIDTRANS_REFUND_FAILED" 
                    },
                    { status: 500 }
                );
            }
        }

        // Update database if Midtrans refund call was successful or completed
        const updatedBooking = await prisma.booking.update({
            where: { id: booking.id },
            data: {
                status: "cancelled",
                paymentStatus: "refunded",
            },
        });

        return NextResponse.json({
            message: "Refund berhasil diproses dan status booking diperbarui.",
            booking: updatedBooking,
        });
    } catch (error) {
        console.error("Error in admin refund:", error);
        return NextResponse.json(
            { error: "Gagal memproses refund booking" },
            { status: 500 }
        );
    }
}
