import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { snap, generateOrderId, MidtransTransaction } from "@/lib/midtrans";

// POST - Create Midtrans transaction for a booking
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        // Get booking with studio details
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

        if (booking.paymentStatus === "paid") {
            return NextResponse.json(
                { error: "Booking sudah dibayar" },
                { status: 400 }
            );
        }

        // Cek jika sudah kedaluwarsa (lebih dari 15 menit)
        const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
        if (booking.createdAt < fifteenMinsAgo && booking.status === "pending") {
            // Update status ke expired
            await prisma.booking.update({
                where: { id: booking.id },
                data: { status: "expired", paymentStatus: "expired" },
            });
            return NextResponse.json(
                { error: "Waktu pembayaran telah habis (15 menit). Silakan buat booking baru." },
                { status: 400 }
            );
        }

        // Generate order ID if not exists
        const orderId = booking.midtransOrderId || generateOrderId();

        // Prepare item details
        const item_details = [
            {
                id: booking.studioId,
                price: booking.studio.price,
                quantity: booking.duration,
                name: `${booking.studio.name} - ${booking.duration} jam`,
            },
        ];

        if (booking.discount && booking.discount > 0) {
            item_details.push({
                id: "DISCOUNT",
                price: -booking.discount,
                quantity: 1,
                name: "Discount Promo",
            });
        }

        // Prepare Midtrans transaction
        const transaction: MidtransTransaction = {
            order_id: orderId,
            gross_amount: booking.totalPrice,
            customer_details: {
                first_name: booking.user.name || "Customer",
                email: booking.user.email,
                phone: booking.user.phone || undefined,
            },
            item_details: item_details,
            custom_expiry: {
                expiry_duration: 15,
                unit: "minute"
            }
        };

        // Get base URL for callbacks
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

        // Create Snap transaction with callbacks
        const snapTransaction = await snap.createTransaction({
            transaction_details: {
                order_id: transaction.order_id,
                gross_amount: transaction.gross_amount,
            },
            customer_details: transaction.customer_details,
            item_details: transaction.item_details,
            callbacks: {
                finish: `${baseUrl}/dashboard/bookings/${id}?payment=success`,
                unfinish: `${baseUrl}/dashboard/bookings/${id}?payment=pending`,
                error: `${baseUrl}/dashboard/bookings/${id}?payment=error`,
            },
        });

        // Update booking with Midtrans data
        await prisma.booking.update({
            where: { id },
            data: {
                midtransOrderId: orderId,
                midtransToken: snapTransaction.token,
                paymentStatus: "pending",
            },
        });

        return NextResponse.json({
            token: snapTransaction.token,
            redirect_url: snapTransaction.redirect_url,
            order_id: orderId,
        });
    } catch (error) {
        console.error("Error creating payment:", error);
        return NextResponse.json(
            { error: "Gagal membuat pembayaran" },
            { status: 500 }
        );
    }
}
