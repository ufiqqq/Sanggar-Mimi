import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { Calendar, Clock, Building2, TrendingUp } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

async function getUserBookings(userId: string) {
    return prisma.booking.findMany({
        where: { userId },
        include: { studio: true },
        orderBy: { createdAt: "desc" },
        take: 5,
    });
}

async function getBookingStats(userId: string) {
    const total = await prisma.booking.count({ where: { userId } });
    const pending = await prisma.booking.count({ where: { userId, status: "pending" } });
    const confirmed = await prisma.booking.count({ where: { userId, status: "confirmed" } });
    const completed = await prisma.booking.count({ where: { userId, status: "completed" } });

    return { total, pending, confirmed, completed };
}

export default async function DashboardPage() {
    const session = await auth();

    // Redirect owner to reports page (owner only sees reports)
    if (session?.user.role === "owner") {
        redirect("/dashboard/reports");
    }

    const bookings = await getUserBookings(session!.user.id);
    const stats = await getBookingStats(session!.user.id);

    const statCards = [
        { label: "Total Booking", value: stats.total, icon: Calendar, color: "from-indigo-600 to-indigo-400" },
        { label: "Menunggu Konfirmasi", value: stats.pending, icon: Clock, color: "from-amber-600 to-amber-400" },
        { label: "Dikonfirmasi", value: stats.confirmed, icon: TrendingUp, color: "from-green-600 to-green-400" },
        { label: "Selesai", value: stats.completed, icon: Building2, color: "from-purple-600 to-purple-400" },
    ];

    const statusColors: Record<string, string> = {
        pending: "bg-amber-500/10 text-amber-400 light:bg-amber-50 light:text-amber-600 light:border light:border-amber-200",
        confirmed: "bg-green-500/10 text-green-400 light:bg-green-50 light:text-green-600 light:border light:border-green-200",
        cancelled: "bg-red-500/10 text-red-400 light:bg-red-50 light:text-red-600 light:border light:border-red-200",
        completed: "bg-blue-500/10 text-blue-400 light:bg-blue-50 light:text-blue-600 light:border light:border-blue-200",
    };

    const statusLabels: Record<string, string> = {
        pending: "Menunggu",
        confirmed: "Dikonfirmasi",
        cancelled: "Dibatalkan",
        completed: "Selesai",
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-gray-400 light:text-slate-500 mt-1">
                    Selamat datang, {session?.user.name}! 👋
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={i}
                            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 light:bg-white light:border-slate-200 light:shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${stat.color} flex items-center justify-center`}>
                                    <Icon size={24} className="text-white" />
                                </div>
                            </div>
                            <p className="text-gray-400 light:text-slate-500 text-sm">{stat.label}</p>
                            <p className="text-2xl font-bold mt-1 text-white light:text-slate-900">{stat.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <Link
                    href="/dashboard/studios"
                    className="bg-linear-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 rounded-2xl p-6 hover:border-indigo-500/40 transition group light:from-indigo-50 light:to-purple-50 light:border-indigo-100"
                >
                    <Building2 className="mb-4 text-indigo-400 light:text-indigo-600" size={32} />
                    <h3 className="text-xl font-bold mb-2 text-white light:text-slate-900">Cari & Booking Studio</h3>
                    <p className="text-gray-400 light:text-slate-500 text-sm">Jelajahi studio yang tersedia dan buat reservasi baru</p>
                </Link>

                <Link
                    href="/dashboard/bookings"
                    className="bg-linear-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition group light:from-purple-50 light:to-pink-50 light:border-purple-100"
                >
                    <Calendar className="mb-4 text-purple-400 light:text-purple-600" size={32} />
                    <h3 className="text-xl font-bold mb-2 text-white light:text-slate-900">Lihat Semua Booking</h3>
                    <p className="text-gray-400 light:text-slate-500 text-sm">Kelola dan pantau status booking Anda</p>
                </Link>
            </div>

            {/* Recent Bookings */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 light:bg-white light:border-slate-200 light:shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white light:text-slate-900">Booking Terbaru</h2>
                    <Link
                        href="/dashboard/bookings"
                        className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition light:text-indigo-600 light:hover:text-indigo-500"
                    >
                        Lihat Semua →
                    </Link>
                </div>

                {bookings.length === 0 ? (
                    <div className="text-center py-12">
                        <Calendar className="mx-auto text-gray-600 mb-4 animate-pulse" size={48} />
                        <p className="text-gray-400 light:text-slate-500">Belum ada booking</p>
                        <Link
                            href="/dashboard/studios"
                            className="inline-block mt-4 text-indigo-400 hover:text-indigo-300 font-medium light:text-indigo-600 light:hover:text-indigo-500"
                        >
                            Booking sekarang →
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-gray-400 light:text-slate-500 text-sm border-b border-white/10 light:border-slate-100">
                                    <th className="pb-4 font-medium">Studio</th>
                                    <th className="pb-4 font-medium">Tanggal</th>
                                    <th className="pb-4 font-medium">Waktu</th>
                                    <th className="pb-4 font-medium">Total</th>
                                    <th className="pb-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 light:divide-slate-100">
                                {bookings.map((booking) => (
                                    <tr key={booking.id} className="text-white light:text-slate-800">
                                        <td className="py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={booking.studio.image}
                                                    alt={booking.studio.name}
                                                    className="w-10 h-10 rounded-lg object-cover"
                                                />
                                                <span className="font-medium">{booking.studio.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 text-gray-400 light:text-slate-500">
                                            {new Date(booking.date).toLocaleDateString("id-ID", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </td>
                                        <td className="py-4 text-gray-400 light:text-slate-500">
                                            {booking.startTime} - {booking.endTime}
                                        </td>
                                        <td className="py-4 text-gray-400 light:text-slate-500">
                                            Rp {booking.totalPrice.toLocaleString("id-ID")}
                                        </td>
                                        <td className="py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status]}`}>
                                                {statusLabels[booking.status]}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
