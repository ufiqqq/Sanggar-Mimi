import prisma from "@/lib/db";
import { Calendar, Clock, User, DollarSign, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

interface Booking {
    id: string;
    date: Date;
    startTime: string;
    endTime: string;
    duration: number;
    totalPrice: number;
    status: string;
    paymentStatus: string;
    user: { name: string | null; email: string };
    studio: { name: string; image: string };
}

async function getAllBookings() {
    // Clean up expired pending bookings (older than 15 minutes)
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
    await prisma.booking.updateMany({
        where: {
            status: "pending",
            createdAt: { lt: fifteenMinsAgo },
        },
        data: {
            status: "expired",
            paymentStatus: "expired",
        },
    });

    return prisma.booking.findMany({
        include: { user: true, studio: true },
        orderBy: { createdAt: "desc" },
    });
}

async function getBookingStats() {
    const total = await prisma.booking.count();
    const pending = await prisma.booking.count({ where: { status: "pending" } });
    const confirmed = await prisma.booking.count({ where: { status: "confirmed" } });
    const totalRevenue = await prisma.booking.aggregate({
        _sum: { totalPrice: true },
        where: { paymentStatus: "paid" },
    });

    return { total, pending, confirmed, revenue: totalRevenue._sum.totalPrice || 0 };
}

export default async function AdminBookingsPage() {
    const bookings = await getAllBookings();
    const stats = await getBookingStats();

    const statusColors: Record<string, string> = {
        pending: "bg-amber-500/10 text-amber-400",
        confirmed: "bg-green-500/10 text-green-400",
        cancelled: "bg-red-500/10 text-red-400",
        completed: "bg-blue-500/10 text-blue-400",
    };

    const paymentStatusColors: Record<string, string> = {
        unpaid: "bg-gray-500/10 text-gray-400",
        pending: "bg-amber-500/10 text-amber-400",
        paid: "bg-green-500/10 text-green-400",
        failed: "bg-red-500/10 text-red-400",
        expired: "bg-red-500/10 text-red-400",
    };

    const statCards = [
        { label: "Total Booking", value: stats.total, icon: Calendar, color: "from-indigo-600 to-indigo-400" },
        { label: "Menunggu Konfirmasi", value: stats.pending, icon: Clock, color: "from-amber-600 to-amber-400" },
        { label: "Dikonfirmasi", value: stats.confirmed, icon: CheckCircle, color: "from-green-600 to-green-400" },
        { label: "Total Pendapatan", value: `Rp ${stats.revenue.toLocaleString("id-ID")}`, icon: DollarSign, color: "from-emerald-600 to-emerald-400" },
    ];

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Kelola Booking</h1>
                <p className="text-gray-400 mt-1">Lihat dan kelola semua booking pelanggan</p>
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
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                    <Icon size={24} className="text-white" />
                                </div>
                            </div>
                            <p className="text-gray-400 text-sm">{stat.label}</p>
                            <p className="text-2xl font-bold mt-1">{stat.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Bookings Table */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-6">Semua Booking</h2>

                {bookings.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">Belum ada booking</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                                    <th className="pb-4 font-medium">Pelanggan</th>
                                    <th className="pb-4 font-medium">Studio</th>
                                    <th className="pb-4 font-medium">Tanggal</th>
                                    <th className="pb-4 font-medium">Waktu</th>
                                    <th className="pb-4 font-medium">Total</th>
                                    <th className="pb-4 font-medium">Status</th>
                                    <th className="pb-4 font-medium">Pembayaran</th>
                                    <th className="pb-4 font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {bookings.map((booking: Booking) => (
                                    <tr key={booking.id}>
                                        <td className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold">
                                                    {booking.user.name?.charAt(0).toUpperCase() || "U"}
                                                </div>
                                                <div>
                                                    <p className="font-medium">{booking.user.name}</p>
                                                    <p className="text-gray-500 text-xs">{booking.user.email}</p>
                                                </div>
                                            </div>
                                        </td>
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
                                                {booking.status}
                                            </span>
                                        </td>
                                        <td className="py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${paymentStatusColors[booking.paymentStatus]}`}>
                                                {booking.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex gap-2">
                                                {booking.status === "pending" && booking.paymentStatus === "paid" && (
                                                    <form action={`/api/admin/bookings/${booking.id}/confirm`} method="POST">
                                                        <button
                                                            type="submit"
                                                            className="p-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-lg transition"
                                                            title="Konfirmasi"
                                                        >
                                                            <CheckCircle size={16} />
                                                        </button>
                                                    </form>
                                                )}
                                                {booking.status === "pending" && (
                                                    <form action={`/api/admin/bookings/${booking.id}/cancel`} method="POST">
                                                        <button
                                                            type="submit"
                                                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition"
                                                            title="Batalkan"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    </form>
                                                )}
                                            </div>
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
