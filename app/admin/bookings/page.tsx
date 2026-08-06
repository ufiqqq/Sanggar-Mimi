import prisma from "@/lib/db";
import { Calendar, Clock, User, DollarSign, CheckCircle } from "lucide-react";
import Link from "next/link";
import BookingsTable from "./BookingsTable";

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
        pending: "bg-amber-500/10 text-amber-400 border border-amber-500/20 light:bg-amber-50 light:text-amber-600 light:border-amber-200",
        confirmed: "bg-green-500/10 text-green-400 border border-green-500/20 light:bg-green-50 light:text-green-600 light:border-green-200",
        cancelled: "bg-red-500/10 text-red-400 border border-red-500/20 light:bg-red-50 light:text-red-600 light:border-red-200",
        completed: "bg-blue-500/10 text-blue-400 border border-blue-500/20 light:bg-blue-50 light:text-blue-600 light:border-blue-200",
    };

    const paymentStatusColors: Record<string, string> = {
        unpaid: "bg-gray-500/10 text-gray-400 border border-gray-500/20 light:bg-slate-100 light:text-slate-600 light:border-slate-200",
        pending: "bg-amber-500/10 text-amber-400 border border-amber-500/20 light:bg-amber-50 light:text-amber-600 light:border-amber-200",
        paid: "bg-green-500/10 text-green-400 border border-green-500/20 light:bg-green-50 light:text-green-600 light:border-green-200",
        failed: "bg-red-500/10 text-red-400 border border-red-500/20 light:bg-red-50 light:text-red-600 light:border-red-200",
        expired: "bg-red-500/10 text-red-400 border border-red-500/20 light:bg-red-50 light:text-red-600 light:border-red-200",
        refund_pending: "bg-purple-500/10 text-purple-400 border border-purple-500/20 light:bg-purple-50 light:text-purple-600 light:border-purple-200",
        refunded: "bg-gray-500/10 text-gray-400 border border-gray-500/20 light:bg-slate-100 light:text-slate-600 light:border-slate-200",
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
                <p className="text-gray-400 light:text-slate-500 mt-1">Lihat dan kelola semua booking pelanggan</p>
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
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                    <Icon size={24} className="text-white" />
                                </div>
                            </div>
                            <p className="text-gray-400 light:text-slate-500 text-sm">{stat.label}</p>
                            <p className="text-2xl font-bold mt-1 text-white light:text-slate-900">{stat.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Bookings Table */}
            <BookingsTable initialBookings={bookings} />
        </div>
    );
}
