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
        pending: "bg-amber-500/10 text-amber-400",
        confirmed: "bg-green-500/10 text-green-400",
        cancelled: "bg-red-500/10 text-red-400",
        completed: "bg-blue-500/10 text-blue-400",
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
                <p className="text-gray-400 mt-1">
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
                            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${stat.color} flex items-center justify-center`}>
                                    <Icon size={24} className="text-white" />
                                </div>
                            </div>
                            <p className="text-gray-400 text-sm">{stat.label}</p>
                            <p className="text-2xl font-bold mt-1">{stat.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <Link
                    href="/dashboard/studios"
                    className="bg-linear-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 rounded-2xl p-6 hover:border-indigo-500/40 transition group"
                >
                    <Building2 className="mb-4 text-indigo-400" size={32} />
                    <h3 className="text-xl font-bold mb-2">Cari & Booking Studio</h3>
                    <p className="text-gray-400 text-sm">Jelajahi studio yang tersedia dan buat reservasi baru</p>
                </Link>

                <Link
                    href="/dashboard/bookings"
                    className="bg-linear-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition group"
                >
                    <Calendar className="mb-4 text-purple-400" size={32} />
                    <h3 className="text-xl font-bold mb-2">Lihat Semua Booking</h3>
                    <p className="text-gray-400 text-sm">Kelola dan pantau status booking Anda</p>
                </Link>
            </div>

            {/* Recent Bookings */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">Booking Terbaru</h2>
                    <Link
                        href="/dashboard/bookings"
                        className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition"
                    >
                        Lihat Semua →
                    </Link>
                </div>

                {bookings.length === 0 ? (
                    <div className="text-center py-12">
                        <Calendar className="mx-auto text-gray-600 mb-4" size={48} />
                        <p className="text-gray-400">Belum ada booking</p>
                        <Link
                            href="/dashboard/studios"
                            className="inline-block mt-4 text-indigo-400 hover:text-indigo-300 font-medium"
                        >
                            Booking sekarang →
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                                    <th className="pb-4 font-medium">Studio</th>
                                    <th className="pb-4 font-medium">Tanggal</th>
                                    <th className="pb-4 font-medium">Waktu</th>
                                    <th className="pb-4 font-medium">Total</th>
                                    <th className="pb-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {bookings.map((booking) => (
                                    <tr key={booking.id}>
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
                                        <td className="py-4 text-gray-400">
                                            {new Date(booking.date).toLocaleDateString("id-ID", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </td>
                                        <td className="py-4 text-gray-400">
                                            {booking.startTime} - {booking.endTime}
                                        </td>
                                        <td className="py-4 text-gray-400">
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
