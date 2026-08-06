import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

// GET - Get finance statistics
export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const year = parseInt(searchParams.get("year") || new Date().getFullYear().toString());
        const studioId = searchParams.get("studioId");

        const whereClause: any = {
            paymentStatus: "paid",
        };

        if (studioId) {
            whereClause.studioId = studioId;
        }

        // Get all paid bookings
        const paidBookings = await prisma.booking.findMany({
            where: whereClause,
            include: {
                studio: true,
                user: true,
            },
            orderBy: { paidAt: "desc" },
        });

        // Calculate total revenue
        const totalRevenue = paidBookings.reduce((sum, b) => sum + b.totalPrice, 0);

        // Calculate monthly revenue for the selected year
        const monthlyRevenue: { month: string; revenue: number; bookings: number }[] = [];

        for (let month = 0; month < 12; month++) {
            const monthStart = new Date(year, month, 1);
            const monthEnd = new Date(year, month + 1, 0, 23, 59, 59);

            const monthBookings = paidBookings.filter((b) => {
                if (!b.paidAt) return false;
                const paidDate = new Date(b.paidAt);
                return paidDate >= monthStart && paidDate <= monthEnd;
            });

            const monthRevenue = monthBookings.reduce((sum, b) => sum + b.totalPrice, 0);

            monthlyRevenue.push({
                month: monthStart.toLocaleDateString("id-ID", { month: "short" }),
                revenue: monthRevenue,
                bookings: monthBookings.length,
            });
        }

        // Calculate revenue by studio
        const studioRevenue: { studioName: string; revenue: number; bookings: number }[] = [];
        const studioMap = new Map<string, { revenue: number; bookings: number; name: string }>();

        paidBookings.forEach((b) => {
            const current = studioMap.get(b.studioId) || { revenue: 0, bookings: 0, name: b.studio.name };
            studioMap.set(b.studioId, {
                revenue: current.revenue + b.totalPrice,
                bookings: current.bookings + 1,
                name: b.studio.name,
            });
        });

        studioMap.forEach((value) => {
            studioRevenue.push({
                studioName: value.name,
                revenue: value.revenue,
                bookings: value.bookings,
            });
        });

        // Recent transactions
        const recentTransactions = paidBookings.slice(0, 10).map((b) => ({
            id: b.id,
            studioName: b.studio.name,
            customerName: b.user.name || b.user.email,
            amount: b.totalPrice,
            date: b.paidAt,
            paymentMethod: b.paymentMethod,
        }));

        // Calculate this month's revenue
        const now = new Date();
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthBookings = paidBookings.filter((b) => {
            if (!b.paidAt) return false;
            return new Date(b.paidAt) >= thisMonthStart;
        });
        const thisMonthRevenue = thisMonthBookings.reduce((sum, b) => sum + b.totalPrice, 0);

        // Last month's revenue for comparison
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
        const lastMonthBookings = paidBookings.filter((b) => {
            if (!b.paidAt) return false;
            const paidDate = new Date(b.paidAt);
            return paidDate >= lastMonthStart && paidDate <= lastMonthEnd;
        });
        const lastMonthRevenue = lastMonthBookings.reduce((sum, b) => sum + b.totalPrice, 0);

        // Calculate growth percentage
        const growthPercentage = lastMonthRevenue > 0
            ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
            : 0;

        // Calculate day of the week statistics for the selected year
        const dayStats = Array.from({ length: 7 }, (_, i) => {
            const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
            return {
                dayIndex: i,
                dayName: dayNames[i],
                bookingsCount: 0,
                revenue: 0,
            };
        });

        const yearStart = new Date(year, 0, 1);
        const yearEnd = new Date(year, 11, 31, 23, 59, 59);

        // Filter bookings by year
        const bookingsInYear = paidBookings.filter((b) => {
            if (!b.date) return false;
            const bookingDate = new Date(b.date);
            return bookingDate >= yearStart && bookingDate <= yearEnd;
        });

        bookingsInYear.forEach((b) => {
            const dayIndex = new Date(b.date).getDay();
            dayStats[dayIndex].bookingsCount += 1;
            dayStats[dayIndex].revenue += b.totalPrice;
        });

        return NextResponse.json({
            totalRevenue,
            thisMonthRevenue,
            lastMonthRevenue,
            growthPercentage,
            totalTransactions: paidBookings.length,
            monthlyRevenue,
            studioRevenue,
            dayAnalysis: dayStats,
            recentTransactions,
            year,
        });
    } catch (error) {
        console.error("Error fetching finance stats:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data keuangan" },
            { status: 500 }
        );
    }
}


