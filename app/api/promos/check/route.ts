import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { originalPrice } = body;

        if (originalPrice === undefined) {
            return NextResponse.json(
                { error: "Harga awal wajib diisi" },
                { status: 400 }
            );
        }

        // Fetch all active promos
        const activePromos = await prisma.promo.findMany({
            where: { isActive: true },
        });

        const now = new Date();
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

        if (validPromos.length === 0) {
            return NextResponse.json({
                id: null,
                code: null,
                discount: 0,
                finalPrice: originalPrice,
                originalPrice,
                discountType: null,
                discountValue: 0,
            });
        }

        // Find the best promo (yields highest discount)
        let bestPromo = null;
        let maxDiscount = -1;

        for (const promo of validPromos) {
            let disc = 0;
            if (promo.discountType === "percentage") {
                disc = originalPrice * (promo.discountValue / 100);
                if (promo.maxDiscount && disc > promo.maxDiscount) {
                    disc = promo.maxDiscount;
                }
            } else if (promo.discountType === "fixed") {
                disc = promo.discountValue;
            }
            disc = Math.min(disc, originalPrice);

            if (disc > maxDiscount) {
                maxDiscount = disc;
                bestPromo = promo;
            }
        }

        if (!bestPromo || maxDiscount <= 0) {
            return NextResponse.json({
                id: null,
                code: null,
                discount: 0,
                finalPrice: originalPrice,
                originalPrice,
                discountType: null,
                discountValue: 0,
            });
        }

        const finalPrice = originalPrice - maxDiscount;

        return NextResponse.json({
            id: bestPromo.id,
            code: bestPromo.code,
            discount: maxDiscount,
            finalPrice,
            originalPrice,
            discountType: bestPromo.discountType,
            discountValue: bestPromo.discountValue,
        });

    } catch (error) {
        console.error("Error checking promo:", error);
        return NextResponse.json(
            { error: "Gagal memvalidasi promo" },
            { status: 500 }
        );
    }
}
