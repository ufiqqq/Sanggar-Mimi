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

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id: bookingId } = await params;

        // Get the booking
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { user: true, studio: true },
        });

        if (!booking) {
            return NextResponse.json(
                { error: "Booking tidak ditemukan" },
                { status: 404 }
            );
        }

        // Check ownership
        if (booking.userId !== session.user.id) {
            return NextResponse.json(
                { error: "Anda tidak memiliki akses untuk membatalkan booking ini" },
                { status: 403 }
            );
        }

        // Check status
        if (booking.status === "cancelled" || booking.status === "completed") {
            return NextResponse.json(
                { error: `Booking yang sudah ${booking.status === "cancelled" ? "dibatalkan" : "selesai"} tidak dapat dibatalkan lagi` },
                { status: 400 }
            );
        }

        // If unpaid or pending payment status, cancel immediately
        if (booking.paymentStatus === "unpaid" || booking.paymentStatus === "pending") {
            // Update the booking status to cancelled, paymentStatus to failed
            const updatedBooking = await prisma.booking.update({
                where: { id: booking.id },
                data: {
                    status: "cancelled",
                    paymentStatus: "failed",
                },
            });

            // If there's a Midtrans order, we can also try to cancel it on Midtrans so it doesn't stay open
            if (booking.midtransOrderId) {
                try {
                    await coreApi.transaction.cancel(booking.midtransOrderId);
                } catch (midtransErr) {
                    console.warn("Failed to cancel unpaid transaction in Midtrans:", midtransErr);
                }
            }

            return NextResponse.json({
                message: "Booking berhasil dibatalkan",
                booking: updatedBooking,
            });
        }

        // If already paid, apply the 24 hours rule and refund logic
        if (booking.paymentStatus === "paid") {
            const now = new Date();

            // Ensure booking time is at least 24 hours in the future
            const bookingTime = new Date(booking.date);
            const startHour = parseInt(booking.startTime.split(":")[0]);
            bookingTime.setHours(startHour, 0, 0, 0);

            const timeDiff = bookingTime.getTime() - now.getTime();
            const hoursDiff = timeDiff / (1000 * 60 * 60);

            if (hoursDiff < 24) {
                return NextResponse.json(
                    { error: "Pembatalan & refund hanya dapat dilakukan maksimal 24 jam sebelum jadwal sewa dimulai" },
                    { status: 400 }
                );
            }

            let refundBankName = "";
            let refundAccountNumber = "";
            let refundAccountName = "";

            try {
                const body = await request.json();
                refundBankName = body?.refundBankName || "";
                refundAccountNumber = body?.refundAccountNumber || "";
                refundAccountName = body?.refundAccountName || "";
            } catch (e) {
                // Request body might be empty or invalid
            }

            if (!refundBankName || !refundAccountNumber || !refundAccountName) {
                return NextResponse.json(
                    { error: "Informasi rekening bank untuk refund wajib diisi lengkap." },
                    { status: 400 }
                );
            }

            const refundKey = `ref-${booking.id}-${Date.now()}`;
            
            try {
                if (booking.midtransOrderId) {
                    // Call Midtrans refund API
                    const refundResponse = await coreApi.transaction.refund(booking.midtransOrderId, {
                        refund_key: refundKey,
                        amount: booking.totalPrice,
                        reason: "Dibatalkan oleh pelanggan (Refund Otomatis)",
                    });
                    console.log("Midtrans refund response:", refundResponse);
                }

                // If refund API call succeeds, update db to refunded and notify admin
                const [updatedBooking] = await prisma.$transaction([
                    prisma.booking.update({
                        where: { id: booking.id },
                        data: {
                            status: "cancelled",
                            paymentStatus: "refunded",
                            refundBankName,
                            refundAccountNumber,
                            refundAccountName,
                        },
                    }),
                    prisma.adminNotification.create({
                        data: {
                            type: "refund",
                            title: "Refund Otomatis Berhasil",
                            message: `${booking.user.name || booking.user.email} membatalkan booking ${booking.studio.name} (ID: ${booking.id}) senilai Rp ${booking.totalPrice.toLocaleString("id-ID")}. Refund otomatis berhasil diproses melalui Midtrans. Rekening: ${refundBankName} - ${refundAccountNumber} a.n. ${refundAccountName}.`,
                            bookingId: booking.id,
                        }
                    })
                ]);

                return NextResponse.json({
                    message: "Booking berhasil dibatalkan dan pengembalian dana (refund) berhasil diproses otomatis.",
                    booking: updatedBooking,
                });
            } catch (midtransError: any) {
                console.error("Midtrans automatic refund failed, falling back to manual refund:", midtransError);

                // If refund API call fails, fall back to manual refund pending and notify admin
                const [updatedBooking] = await prisma.$transaction([
                    prisma.booking.update({
                        where: { id: booking.id },
                        data: {
                            status: "cancelled",
                            paymentStatus: "refund_pending",
                            refundBankName,
                            refundAccountNumber,
                            refundAccountName,
                        },
                    }),
                    prisma.adminNotification.create({
                        data: {
                            type: "refund",
                            title: "Permintaan Refund Manual",
                            message: `${booking.user.name || booking.user.email} membatalkan booking ${booking.studio.name} (ID: ${booking.id}) senilai Rp ${booking.totalPrice.toLocaleString("id-ID")}. Refund otomatis gagal/tidak didukung dan memerlukan proses manual oleh Admin. Rekening: ${refundBankName} - ${refundAccountNumber} a.n. ${refundAccountName}.`,
                            bookingId: booking.id,
                        }
                    })
                ]);

                return NextResponse.json({
                    message: "Booking dibatalkan. Refund otomatis gagal/tidak didukung metode pembayaran ini. Refund Anda akan diproses manual oleh Admin.",
                    booking: updatedBooking,
                    fallback: true,
                });
            }
        }

        // If it's in any other payment status (like refund_pending, refunded)
        return NextResponse.json(
            { error: "Status pembayaran tidak valid untuk dibatalkan" },
            { status: 400 }
        );
    } catch (error) {
        console.error("Error cancelling booking:", error);
        return NextResponse.json(
            { error: "Gagal memproses pembatalan booking" },
            { status: 500 }
        );
    }
}
