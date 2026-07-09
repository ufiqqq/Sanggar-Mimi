import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

// GET - List all studios
export async function GET() {
    try {
        const studios = await prisma.studio.findMany({
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(studios);
    } catch (error) {
        console.error("Error fetching studios:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data studio" },
            { status: 500 }
        );
    }
}

// POST - Create new studio
export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { name, location, description, image, price, capacity, facilities } = body;

        if (!name || !location || !image || !price || !capacity) {
            return NextResponse.json(
                { error: "Semua field wajib diisi" },
                { status: 400 }
            );
        }

        const studio = await prisma.studio.create({
            data: {
                name,
                location,
                description,
                image,
                price: parseFloat(price),
                capacity: parseInt(capacity),
                facilities,
            },
        });

        return NextResponse.json(studio, { status: 201 });
    } catch (error) {
        console.error("Error creating studio:", error);
        return NextResponse.json(
            { error: "Gagal membuat studio" },
            { status: 500 }
        );
    }
}
