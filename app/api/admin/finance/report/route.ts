import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

// GET - Generate monthly report as CSV
export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || (session.user.role !== "admin" && session.user.role !== "owner")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const year = parseInt(searchParams.get("year") || new Date().getFullYear().toString());
        const month = parseInt(searchParams.get("month") || (new Date().getMonth() + 1).toString());
        const studioId = searchParams.get("studioId");

        // Get date range
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        const whereClause: any = {
            paymentStatus: "paid",
            paidAt: {
                gte: startDate,
                lte: endDate,
            },
        };

        if (studioId) {
            whereClause.studioId = studioId;
        }

        // Get all paid bookings for the month
        const bookings = await prisma.booking.findMany({
            where: whereClause,
            include: {
                studio: true,
                user: true,
            },
            orderBy: { paidAt: "asc" },
        });

        // Generate CSV content
        const headers = [
            "No",
            "Tanggal Bayar",
            "ID Order",
            "Nama Customer",
            "Email",
            "Studio",
            "Tanggal Booking",
            "Waktu",
            "Durasi (jam)",
            "Metode Pembayaran",
            "Total (Rp)",
        ];

        const rows = bookings.map((b, index) => [
            index + 1,
            b.paidAt ? new Date(b.paidAt).toLocaleDateString("id-ID") : "-",
            b.midtransOrderId || b.id,
            b.user.name || "-",
            b.user.email,
            b.studio.name,
            new Date(b.date).toLocaleDateString("id-ID"),
            `${b.startTime} - ${b.endTime}`,
            b.duration,
            b.paymentMethod || "-",
            b.totalPrice,
        ]);

        // Calculate totals
        const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
        const totalDuration = bookings.reduce((sum, b) => sum + b.duration, 0);

        // Add summary rows
        rows.push([]);
        rows.push(["", "", "", "", "", "", "", "", "", "Total Transaksi:", bookings.length]);
        rows.push(["", "", "", "", "", "", "", "", "", "Total Durasi:", `${totalDuration} jam`]);
        rows.push(["", "", "", "", "", "", "", "", "", "Total Pendapatan:", totalRevenue]);

        // Convert to CSV
        const csvContent = [
            `Laporan Keuangan - ${startDate.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}`,
            `Dicetak pada: ${new Date().toLocaleString("id-ID")}`,
            "",
            headers.join(","),
            ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
        ].join("\n");

        // Return as downloadable CSV
        const monthName = startDate.toLocaleDateString("id-ID", { month: "long" });
        const filename = `Laporan-Keuangan-${monthName}-${year}.csv`;

        return new NextResponse(csvContent, {
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="${filename}"`,
            },
        });
    } catch (error) {
        console.error("Error generating report:", error);
        return NextResponse.json(
            { error: "Gagal membuat laporan" },
            { status: 500 }
        );
    }
}
