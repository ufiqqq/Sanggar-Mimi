import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const notifications = await prisma.adminNotification.findMany({
            include: {
                booking: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true,
                                phone: true
                            }
                        },
                        studio: {
                            select: {
                                name: true,
                                image: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return NextResponse.json(notifications);
    } catch (error) {
        console.error("Error fetching admin notifications:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data notifikasi" },
            { status: 500 }
        );
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { id, all } = body;

        if (all) {
            await prisma.adminNotification.updateMany({
                where: { isRead: false },
                data: { isRead: true }
            });
            return NextResponse.json({ message: "Semua notifikasi ditandai dibaca" });
        }

        if (!id) {
            return NextResponse.json({ error: "ID notifikasi wajib diisi" }, { status: 400 });
        }

        const updated = await prisma.adminNotification.update({
            where: { id },
            data: { isRead: true }
        });

        return NextResponse.json({ message: "Notifikasi ditandai dibaca", notification: updated });
    } catch (error) {
        console.error("Error updating admin notification:", error);
        return NextResponse.json(
            { error: "Gagal memperbarui status notifikasi" },
            { status: 500 }
        );
    }
}
