import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

// GET - Get studio by ID
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const studio = await prisma.studio.findUnique({
            where: { id },
        });

        if (!studio) {
            return NextResponse.json(
                { error: "Studio tidak ditemukan" },
                { status: 404 }
            );
        }

        return NextResponse.json(studio);
    } catch (error) {
        console.error("Error fetching studio:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data studio" },
            { status: 500 }
        );
    }
}

// PUT - Update studio
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();
        const { name, location, description, image, price, capacity, isActive, facilities } = body;

        const studio = await prisma.studio.update({
            where: { id },
            data: {
                name,
                location,
                description,
                image,
                price: price ? parseFloat(price) : undefined,
                capacity: capacity ? parseInt(capacity) : undefined,
                isActive,
                facilities,
            },
        });

        return NextResponse.json(studio);
    } catch (error) {
        console.error("Error updating studio:", error);
        return NextResponse.json(
            { error: "Gagal mengupdate studio" },
            { status: 500 }
        );
    }
}

// DELETE - Delete studio
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
        await prisma.studio.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Studio berhasil dihapus" });
    } catch (error) {
        console.error("Error deleting studio:", error);
        return NextResponse.json(
            { error: "Gagal menghapus studio" },
            { status: 500 }
        );
    }
}
