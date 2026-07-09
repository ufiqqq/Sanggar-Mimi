import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

// PUT - Update promo
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { code, discountType, discountValue, maxDiscount, validFrom, validUntil, maxUses, isActive } = body;

        if (!code || !discountType || discountValue === undefined) {
            return NextResponse.json(
                { error: "Kode, tipe diskon, dan nilai diskon wajib diisi" },
                { status: 400 }
            );
        }

        // Check if code is used by another promo
        const existingPromo = await prisma.promo.findUnique({
            where: { code: code.toUpperCase() },
        });

        if (existingPromo && existingPromo.id !== id) {
            return NextResponse.json(
                { error: "Kode promo sudah digunakan oleh promo lain" },
                { status: 400 }
            );
        }

        const promo = await prisma.promo.update({
            where: { id },
            data: {
                code: code.toUpperCase(),
                discountType,
                discountValue: parseFloat(discountValue),
                maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
                validFrom: validFrom ? new Date(validFrom) : null,
                validUntil: validUntil ? new Date(validUntil) : null,
                maxUses: maxUses ? parseInt(maxUses) : null,
                isActive: isActive,
            },
        });

        return NextResponse.json(promo);
    } catch (error) {
        console.error("Error updating promo:", error);
        return NextResponse.json(
            { error: "Gagal memperbarui promo" },
            { status: 500 }
        );
    }
}

// DELETE - Delete promo
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await prisma.promo.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting promo:", error);
        return NextResponse.json(
            { error: "Gagal menghapus promo" },
            { status: 500 }
        );
    }
}
