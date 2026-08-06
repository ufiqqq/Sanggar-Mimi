import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const count = await prisma.adminNotification.count({
            where: {
                isRead: false
            }
        });

        return NextResponse.json({ count });
    } catch (error) {
        console.error("Error fetching unread notification count:", error);
        return NextResponse.json(
            { error: "Gagal mengambil jumlah notifikasi" },
            { status: 500 }
        );
    }
}
