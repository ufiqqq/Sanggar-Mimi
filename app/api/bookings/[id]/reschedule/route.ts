import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id: bookingId } = await params;
        const body = await request.json();
        const { date, startTime } = body;

        if (!date || !startTime) {
            return NextResponse.json(
                { error: "Tanggal dan jam mulai wajib diisi" },
                { status: 400 }
            );
        }

        // Get the booking
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { user: true, studio: true },
        });

        if (!booking) {
            return NextResponse.json(
                { error: "Booking tidak ditemukan" },
                { status: 404 }
            );
        }

        // Check ownership
        if (booking.userId !== session.user.id) {
            return NextResponse.json(
                { error: "Anda tidak memiliki akses untuk mengubah booking ini" },
                { status: 403 }
            );
        }

        // Check reschedule limit
        if (booking.rescheduleCount >= 1) {
            return NextResponse.json(
                { error: "Batas reschedule adalah maksimal 1 kali" },
                { status: 400 }
            );
        }

        // Validate reschedule conditions
        if (booking.paymentStatus !== "paid") {
            return NextResponse.json(
                { error: "Hanya booking yang sudah dibayar yang dapat di-reschedule" },
                { status: 400 }
            );
        }

        if (booking.status === "cancelled" || booking.status === "completed") {
            return NextResponse.json(
                { error: `Booking yang sudah ${booking.status === "cancelled" ? "dibatalkan" : "selesai"} tidak dapat di-reschedule` },
                { status: 400 }
            );
        }

        const now = new Date();

        // Ensure original booking time is in the future
        const originalBookingTime = new Date(booking.date);
        const originalStartHour = parseInt(booking.startTime.split(":")[0]);
        originalBookingTime.setHours(originalStartHour, 0, 0, 0);

        if (originalBookingTime < now) {
            return NextResponse.json(
                { error: "Jadwal sewa asal sudah terlewati. Reschedule tidak diperbolehkan." },
                { status: 400 }
            );
        }

        // Calculate new end time based on original duration
        const startHour = parseInt(startTime.split(":")[0]);
        const endHour = startHour + booking.duration;
        const endTime = `${endHour.toString().padStart(2, "0")}:00`;

        // Check if new end time exceeds operational hours (e.g. max is 22:00)
        if (endHour > 22) {
            return NextResponse.json(
                { error: "Jam selesai melebihi jam operasional studio (maksimal 22:00)" },
                { status: 400 }
            );
        }

        // Validate new slot is at least 3 hours from now
        const newBookingDate = new Date(date);
        newBookingDate.setHours(startHour, 0, 0, 0);

        const currentHourDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);
        const minAllowedDate = new Date(currentHourDate.getTime() + 3 * 60 * 60 * 1000);

        if (newBookingDate < minAllowedDate) {
            return NextResponse.json(
                { error: "Jadwal reschedule minimal 3 jam dari sekarang" },
                { status: 400 }
            );
        }

        // Check for conflicts excluding this booking itself
        const conflictingBooking = await prisma.booking.findFirst({
            where: {
                studioId: booking.studioId,
                date: new Date(date),
                id: { not: booking.id }, // exclude this booking!
                status: { in: ["pending", "confirmed"] },
                OR: [
                    {
                        AND: [
                            { startTime: { lte: startTime } },
                            { endTime: { gt: startTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { lt: endTime } },
                            { endTime: { gte: endTime } },
                        ],
                    },
                    {
                        AND: [
                            { startTime: { gte: startTime } },
                            { endTime: { lte: endTime } },
                        ],
                    },
                ],
            },
        });

        if (conflictingBooking) {
            return NextResponse.json(
                { error: "Slot waktu yang dipilih sudah dibooking oleh penyewa lain" },
                { status: 400 }
            );
        }

        // Update the booking and create admin notification inside a transaction
        const [updatedBooking] = await prisma.$transaction([
            prisma.booking.update({
                where: { id: booking.id },
                data: {
                    date: new Date(date),
                    startTime,
                    endTime,
                    status: "confirmed", // keep/set status to confirmed
                    rescheduleCount: {
                        increment: 1
                    }
                },
            }),
            prisma.adminNotification.create({
                data: {
                    type: "reschedule",
                    title: "Penyewa Melakukan Reschedule",
                    message: `${booking.user.name || booking.user.email} melakukan reschedule booking ${booking.studio.name} dari tanggal ${new Date(booking.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} (${booking.startTime}-${booking.endTime}) menjadi ${new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} (${startTime}-${endTime}).`,
                    bookingId: booking.id,
                }
            })
        ]);

        return NextResponse.json({
            message: "Reschedule berhasil dilakukan",
            booking: updatedBooking,
        });
    } catch (error) {
        console.error("Error rescheduling booking:", error);
        return NextResponse.json(
            { error: "Gagal memproses reschedule" },
            { status: 500 }
        );
    }
}
