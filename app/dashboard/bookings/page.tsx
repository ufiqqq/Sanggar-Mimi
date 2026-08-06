import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { Calendar, Clock, MapPin } from "lucide-react";
import Link from "next/link";

async function getUserBookings(userId: string) {
    return prisma.booking.findMany({
        where: { userId },
        include: { studio: true },
        orderBy: { date: "desc" },
    });
}

export default async function BookingsPage() {
    const session = await auth();
    const bookings = await getUserBookings(session!.user.id);

    const statusColors: Record<string, string> = {
        pending: "bg-amber-500/10 text-amber-400 border-amber-500/20 light:bg-amber-50 light:text-amber-600 light:border-amber-200",
        confirmed: "bg-green-500/10 text-green-400 border-green-500/20 light:bg-green-50 light:text-green-600 light:border-green-200",
        cancelled: "bg-red-500/10 text-red-400 border-red-500/20 light:bg-red-50 light:text-red-600 light:border-red-200",
        completed: "bg-blue-500/10 text-blue-400 border-blue-500/20 light:bg-blue-50 light:text-blue-600 light:border-blue-200",
    };

    const statusLabels: Record<string, string> = {
        pending: "Menunggu Konfirmasi",
        confirmed: "Dikonfirmasi",
        cancelled: "Dibatalkan",
        completed: "Selesai",
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Booking Saya</h1>
                    <p className="text-gray-400 light:text-slate-500 mt-1">{bookings.length} booking ditemukan</p>
                </div>
                <Link
                    href="/dashboard/studios"
                    className="inline-flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-5 py-3 rounded-xl font-medium text-white transition"
                >
                    <Calendar size={20} />
                    Booking Baru
                </Link>
            </div>

            {bookings.length === 0 ? (
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center light:bg-white light:border-slate-200 light:shadow-sm">
                    <Calendar className="mx-auto text-gray-600 mb-4 animate-pulse" size={64} />
                    <h3 className="text-xl font-bold mb-2 text-white light:text-slate-900">Belum Ada Booking</h3>
                    <p className="text-gray-400 light:text-slate-500 mb-6">Anda belum membuat reservasi studio apapun</p>
                    <Link
                        href="/dashboard/studios"
                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-6 py-3 rounded-xl font-medium text-white transition"
                    >
                        Jelajahi Studio
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <Link
                            key={booking.id}
                            href={`/dashboard/bookings/${booking.id}`}
                            className="block bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-indigo-500/50 transition light:bg-white light:border-slate-200 light:shadow-sm light:hover:border-indigo-300"
                        >
                            <div className="flex flex-col md:flex-row gap-6">
                                {/* Studio Image */}
                                <div className="w-full md:w-48 h-32 rounded-xl overflow-hidden shrink-0">
                                    <img
                                        src={booking.studio.image}
                                        alt={booking.studio.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                {/* Booking Details */}
                                <div className="flex-1">
                                    <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-white light:text-slate-900">{booking.studio.name}</h3>
                                            <p className="text-gray-400 light:text-slate-500 flex items-center gap-1 mt-1">
                                                <MapPin size={14} />
                                                {booking.studio.location}
                                            </p>
                                        </div>
                                        <span className={`px-4 py-2 rounded-xl text-sm font-medium border ${statusColors[booking.status]}`}>
                                            {statusLabels[booking.status]}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-500 light:text-slate-400 mb-1">Tanggal</p>
                                            <p className="font-medium flex items-center gap-1 text-white light:text-slate-900">
                                                <Calendar size={14} className="text-indigo-400 light:text-indigo-600" />
                                                {new Date(booking.date).toLocaleDateString("id-ID", {
                                                    weekday: "short",
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 light:text-slate-400 mb-1">Waktu</p>
                                            <p className="font-medium flex items-center gap-1 text-white light:text-slate-900">
                                                <Clock size={14} className="text-indigo-400 light:text-indigo-600" />
                                                {booking.startTime} - {booking.endTime}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 light:text-slate-400 mb-1">Durasi</p>
                                            <p className="font-medium text-white light:text-slate-900">{booking.duration} jam</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 light:text-slate-400 mb-1">Total Harga</p>
                                            <p className="font-bold text-indigo-400 light:text-indigo-600">
                                                Rp {booking.totalPrice.toLocaleString("id-ID")}
                                            </p>
                                        </div>
                                    </div>

                                    {booking.notes && (
                                        <div className="mt-4 p-3 bg-white/5 rounded-xl light:bg-slate-50 light:border light:border-slate-100">
                                            <p className="text-gray-400 light:text-slate-600 text-sm">
                                                <span className="font-medium text-gray-300 light:text-slate-800">Catatan:</span> {booking.notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
