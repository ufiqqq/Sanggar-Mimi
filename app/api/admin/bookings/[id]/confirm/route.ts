import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const booking = await prisma.booking.update({
            where: { id },
            data: { status: "confirmed" },
        });

        // Redirect back to bookings page
        return NextResponse.redirect(new URL("/admin/bookings", request.url));
    } catch (error) {
        console.error("Error confirming booking:", error);
        return NextResponse.json(
            { error: "Gagal mengkonfirmasi booking" },
            { status: 500 }
        );
    }
}
