import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = request.nextUrl;
        const studioId = searchParams.get("studioId");
        const dateStr = searchParams.get("date");

        if (!studioId || !dateStr) {
            return NextResponse.json(
                { error: "Parameter studioId dan date wajib diisi" },
                { status: 400 }
            );
        }

        const date = new Date(dateStr);
        date.setHours(0, 0, 0, 0);

        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

        // Get all bookings for this studio on this date
        const bookings = await prisma.booking.findMany({
            where: {
                studioId,
                date: {
                    gte: date,
                    lt: nextDay,
                },
                // Include pending, confirmed, completed, but exclude cancelled/failed/expired
                status: { in: ["pending", "confirmed", "completed"] },
            },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
            },
            orderBy: {
                startTime: "asc",
            },
        });

        return NextResponse.json(bookings);
    } catch (error) {
        console.error("Error fetching schedule:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data jadwal" },
            { status: 500 }
        );
    }
}
