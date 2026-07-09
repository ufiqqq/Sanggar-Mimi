import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

// GET - List all promos
export async function GET() {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const promos = await prisma.promo.findMany({
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(promos);
    } catch (error) {
        console.error("Error fetching promos:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data promo" },
            { status: 500 }
        );
    }
}

// POST - Create new promo
export async function POST(request: NextRequest) {
    try {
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

        // Check if code already exists
        const existingPromo = await prisma.promo.findUnique({
            where: { code: code.toUpperCase() },
        });

        if (existingPromo) {
            return NextResponse.json(
                { error: "Kode promo sudah digunakan" },
                { status: 400 }
            );
        }

        const promo = await prisma.promo.create({
            data: {
                code: code.toUpperCase(),
                discountType,
                discountValue: parseFloat(discountValue),
                maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
                validFrom: validFrom ? new Date(validFrom) : null,
                validUntil: validUntil ? new Date(validUntil) : null,
                maxUses: maxUses ? parseInt(maxUses) : null,
                isActive: isActive ?? true,
            },
        });

        return NextResponse.json(promo, { status: 201 });
    } catch (error) {
        console.error("Error creating promo:", error);
        return NextResponse.json(
            { error: "Gagal membuat promo" },
            { status: 500 }
        );
    }
}
