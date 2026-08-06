import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// GET - Get booked time slots for a studio on a specific date
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: studioId } = await params;
        const searchParams = request.nextUrl.searchParams;
        const dateStr = searchParams.get("date");
        const excludeBookingId = searchParams.get("excludeBookingId");

        if (!dateStr) {
            return NextResponse.json(
                { error: "Date parameter is required" },
                { status: 400 }
            );
        }

        // Parse the date
        const date = new Date(dateStr);
        date.setHours(0, 0, 0, 0);

        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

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

        const whereClause: any = {
            studioId,
            date: {
                gte: date,
                lt: nextDay,
            },
            status: { in: ["pending", "confirmed"] },
        };

        if (excludeBookingId) {
            whereClause.id = { not: excludeBookingId };
        }

        // Get all bookings for this studio on this date
        const bookings = await prisma.booking.findMany({
            where: whereClause,
            select: {
                startTime: true,
                endTime: true,
            },
        });

        // Extract booked time slots
        const bookedSlots: string[] = [];

        bookings.forEach((booking) => {
            const startHour = parseInt(booking.startTime.split(":")[0]);
            const endHour = parseInt(booking.endTime.split(":")[0]);

            // Add all hours between start and end (exclusive of end)
            for (let hour = startHour; hour < endHour; hour++) {
                const timeSlot = `${hour.toString().padStart(2, "0")}:00`;
                if (!bookedSlots.includes(timeSlot)) {
                    bookedSlots.push(timeSlot);
                }
            }
        });

        return NextResponse.json({
            date: dateStr,
            studioId,
            bookedSlots,
            bookings: bookings.map(b => ({
                startTime: b.startTime,
                endTime: b.endTime,
            })),
        });
    } catch (error) {
        console.error("Error fetching booked slots:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data slot" },
            { status: 500 }
        );
    }
}
