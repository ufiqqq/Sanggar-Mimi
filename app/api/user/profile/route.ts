import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function PUT(request: NextRequest) {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name, phone } = body;

        const user = await prisma.user.update({
            where: { id: session.user.id },
            data: {
                name,
                phone,
            },
        });

        return NextResponse.json({
            message: "Profil berhasil diupdate",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
            }
        });
    } catch (error) {
        console.error("Error updating profile:", error);
        return NextResponse.json(
            { error: "Gagal mengupdate profil" },
            { status: 500 }
        );
    }
}
