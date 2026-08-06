import prisma from "@/lib/db";
import { Building2, Users, DollarSign, TrendingUp } from "lucide-react";
import Link from "next/link";

interface Studio {
    id: string;
    name: string;
    location: string;
    image: string;
    price: number;
    capacity: number;
    isActive: boolean;
}

async function getStats() {
    const totalStudios = await prisma.studio.count();
    const activeStudios = await prisma.studio.count({ where: { isActive: true } });
    const studios = await prisma.studio.findMany();
    const totalCapacity = studios.reduce((acc: number, s: Studio) => acc + s.capacity, 0);
    const avgPrice = studios.length > 0
        ? studios.reduce((acc: number, s: Studio) => acc + s.price, 0) / studios.length
        : 0;

    return { totalStudios, activeStudios, totalCapacity, avgPrice };
}

async function getRecentStudios() {
    return prisma.studio.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
    });
}

export default async function AdminDashboard() {
    const stats = await getStats();
    const recentStudios = await getRecentStudios();

    const statCards = [
        {
            label: "Total Studio",
            value: stats.totalStudios,
            icon: Building2,
            color: "from-indigo-600 to-indigo-400"
        },
        {
            label: "Studio Aktif",
            value: stats.activeStudios,
            icon: TrendingUp,
            color: "from-green-600 to-green-400"
        },
        {
            label: "Total Kapasitas",
            value: `${stats.totalCapacity} orang`,
            icon: Users,
            color: "from-purple-600 to-purple-400"
        },
        {
            label: "Rata-rata Harga",
            value: `Rp ${stats.avgPrice.toLocaleString("id-ID")}`,
            icon: DollarSign,
            color: "from-amber-600 to-amber-400"
        },
    ];

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-gray-400 light:text-slate-500 mt-1">Selamat datang di Admin Dashboard SANGGAR MIMI</p>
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

            {/* Recent Studios */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 light:bg-white light:border-slate-200 light:shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white light:text-slate-900">Studio Terbaru</h2>
                    <Link
                        href="/admin/studios"
                        className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition light:text-indigo-600 light:hover:text-indigo-500"
                    >
                        Lihat Semua →
                    </Link>
                </div>

                {recentStudios.length === 0 ? (
                    <p className="text-gray-400 light:text-slate-500 text-center py-8">Belum ada studio</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-gray-400 light:text-slate-500 text-sm border-b border-white/10 light:border-slate-100">
                                    <th className="pb-4 font-medium">Studio</th>
                                    <th className="pb-4 font-medium">Lokasi</th>
                                    <th className="pb-4 font-medium">Kapasitas</th>
                                    <th className="pb-4 font-medium">Harga</th>
                                    <th className="pb-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 light:divide-slate-100">
                                {recentStudios.map((studio: Studio) => (
                                    <tr key={studio.id} className="text-white light:text-slate-800">
                                        <td className="py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={studio.image}
                                                    alt={studio.name}
                                                    className="w-10 h-10 rounded-lg object-cover"
                                                />
                                                <span className="font-medium">{studio.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 text-gray-400 light:text-slate-500">{studio.location}</td>
                                        <td className="py-4 text-gray-400 light:text-slate-500">{studio.capacity} orang</td>
                                        <td className="py-4 text-gray-400 light:text-slate-500">
                                            Rp {studio.price.toLocaleString("id-ID")}
                                        </td>
                                        <td className="py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium border ${studio.isActive
                                                    ? "bg-green-500/10 text-green-400 border-green-500/20 light:bg-green-50 light:text-green-600 light:border-green-200"
                                                    : "bg-red-500/10 text-red-400 border-red-500/20 light:bg-red-50 light:text-red-600 light:border-red-200"
                                                    }`}
                                            >
                                                {studio.isActive ? "Aktif" : "Nonaktif"}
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
