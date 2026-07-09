import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

// GET - Get user's bookings
export async function GET() {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Clean up expired pending bookings (older than 15 minutes)
        const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
        await prisma.booking.updateMany({
            where: {
                status: "pending",
                createdAt: { lt: fifteenMinsAgo },
            },
            data: {
                status: "expired",
                paymentStatus: "expired",
            },
        });

        const bookings = await prisma.booking.findMany({
            where: { userId: session.user.id },
            include: { studio: true },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(bookings);
    } catch (error) {
        console.error("Error fetching bookings:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data booking" },
            { status: 500 }
        );
    }
}

// POST - Create new booking
export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { studioId, date, startTime, endTime, duration, notes, promoCode } = body;
        let providedTotalPrice = body.totalPrice;

        if (!studioId || !date || !startTime || !endTime || !duration || providedTotalPrice === undefined) {
            return NextResponse.json(
                { error: "Semua field wajib diisi" },
                { status: 400 }
            );
        }

        // Validation for past time and 3 hours rule
        const now = new Date();
        const currentHourDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);
        const minAllowedDate = new Date(currentHourDate.getTime() + 3 * 60 * 60 * 1000);
        
        const bookingDate = new Date(date);
        bookingDate.setHours(parseInt(startTime.split(":")[0]), 0, 0, 0);
        
        if (bookingDate < minAllowedDate) {
            return NextResponse.json(
                { error: "Waktu booking minimal 3 jam dari sekarang" },
                { status: 400 }
            );
        }

        // Check if user exists
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
        });

        if (!user) {
            return NextResponse.json(
                { error: "Session tidak valid, silakan login ulang" },
                { status: 401 }
            );
        }

        // Check if studio exists and is active
        const studio = await prisma.studio.findUnique({
            where: { id: studioId, isActive: true },
        });

        if (!studio) {
            return NextResponse.json(
                { error: "Studio tidak ditemukan" },
                { status: 404 }
            );
        }

        // Clean up expired pending bookings (older than 15 minutes)
        const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
        await prisma.booking.updateMany({
            where: {
                status: "pending",
                createdAt: { lt: fifteenMinsAgo },
            },
            data: {
                status: "expired",
                paymentStatus: "expired",
            },
        });

        // Check for conflicting bookings
        const conflictingBooking = await prisma.booking.findFirst({
            where: {
                studioId,
                date: new Date(date),
                status: { in: ["pending", "confirmed"] },
                OR: [
                    {
                        AND: [
                            { startTime: { lte: startTime } },
                            { endTime: { gt: startTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { lt: endTime } },
                            { endTime: { gte: endTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { gte: startTime } },
                            { endTime: { lte: endTime } },
                        ],
                    },
                ],
            },
        });

        if (conflictingBooking) {
            return NextResponse.json(
                { error: "Waktu yang dipilih sudah dibooking" },
                { status: 400 }
            );
        }

        // Automatically find active and valid promo
        const activePromos = await prisma.promo.findMany({
            where: { isActive: true },
        });

        const validPromos = activePromos.filter(promo => {
            if (promo.validFrom && new Date(promo.validFrom) > now) return false;
            let validUntilEnd = null;
            if (promo.validUntil) {
                validUntilEnd = new Date(promo.validUntil);
                validUntilEnd.setHours(23, 59, 59, 999);
            }
            if (validUntilEnd && validUntilEnd < now) return false;
            if (promo.maxUses !== null && promo.currentUses >= promo.maxUses) return false;
            return true;
        });

        let appliedPromoId = null;
        let calculatedDiscount = 0;
        let calculatedTotalPrice = studio.price * parseInt(duration);

        if (validPromos.length > 0) {
            // Find the promo that yields the highest discount
            let bestPromo = null;
            let maxDiscount = -1;

            for (const promo of validPromos) {
                let disc = 0;
                if (promo.discountType === "percentage") {
                    disc = calculatedTotalPrice * (promo.discountValue / 100);
                    if (promo.maxDiscount && disc > promo.maxDiscount) {
                        disc = promo.maxDiscount;
                    }
                } else if (promo.discountType === "fixed") {
                    disc = promo.discountValue;
                }
                disc = Math.min(disc, calculatedTotalPrice);

                if (disc > maxDiscount) {
                    maxDiscount = disc;
                    bestPromo = promo;
                }
            }

            if (bestPromo && maxDiscount > 0) {
                calculatedDiscount = maxDiscount;
                calculatedTotalPrice -= calculatedDiscount;
                appliedPromoId = bestPromo.id;
            }
        }

        // Create booking inside a transaction if promo is applied
        const booking = await prisma.$transaction(async (tx) => {
            const newBooking = await tx.booking.create({
                data: {
                    userId: session.user.id,
                    studioId,
                    date: new Date(date),
                    startTime,
                    endTime,
                    duration: parseInt(duration),
                    totalPrice: calculatedTotalPrice,
                    discount: calculatedDiscount,
                    promoId: appliedPromoId,
                    notes,
                    status: "pending",
                },
                include: { studio: true },
            });

            if (appliedPromoId) {
                await tx.promo.update({
                    where: { id: appliedPromoId },
                    data: { currentUses: { increment: 1 } },
                });
            }

            return newBooking;
        });

        return NextResponse.json(booking, { status: 201 });
    } catch (error) {
        console.error("Error creating booking:", error);
        return NextResponse.json(
            { error: "Gagal membuat booking" },
            { status: 500 }
        );
    }
}
