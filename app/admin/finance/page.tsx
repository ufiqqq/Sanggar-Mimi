"use client";
import { useState, useEffect } from "react";
import {
    DollarSign,
    TrendingUp,
    TrendingDown,
    Download,
    Calendar,
    CreditCard,
    BarChart3,
    PieChart,
    Loader2,
    FileSpreadsheet
} from "lucide-react";

interface FinanceStats {
    totalRevenue: number;
    thisMonthRevenue: number;
    lastMonthRevenue: number;
    growthPercentage: number;
    totalTransactions: number;
    monthlyRevenue: { month: string; revenue: number; bookings: number }[];
    studioRevenue: { studioName: string; revenue: number; bookings: number }[];
    recentTransactions: {
        id: string;
        studioName: string;
        customerName: string;
        amount: number;
        date: string;
        paymentMethod: string;
    }[];
    year: number;
}

export default function FinancePage() {
    const [stats, setStats] = useState<FinanceStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedStudioId, setSelectedStudioId] = useState("");
    const [studios, setStudios] = useState<{ id: string; name: string }[]>([]);
    const [downloadMonth, setDownloadMonth] = useState(new Date().getMonth() + 1);
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        fetchStudios();
    }, []);

    useEffect(() => {
        fetchStats();
    }, [selectedYear, selectedStudioId]);

    const fetchStudios = async () => {
        try {
            const res = await fetch("/api/studios");
            if (res.ok) {
                const data = await res.json();
                setStudios(data);
            }
        } catch (error) {
            console.error("Error fetching studios:", error);
        }
    };

    const fetchStats = async () => {
        setIsLoading(true);
        try {
            const queryParams = new URLSearchParams({ year: selectedYear.toString() });
            if (selectedStudioId) queryParams.append("studioId", selectedStudioId);
            const res = await fetch(`/api/admin/finance?${queryParams.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadReport = async () => {
        setIsDownloading(true);
        try {
            const queryParams = new URLSearchParams({ 
                year: selectedYear.toString(), 
                month: downloadMonth.toString() 
            });
            if (selectedStudioId) queryParams.append("studioId", selectedStudioId);
            const res = await fetch(`/api/admin/finance/report?${queryParams.toString()}`);
            if (res.ok) {
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `Laporan-Keuangan-${downloadMonth}-${selectedYear}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }
        } catch (error) {
            console.error("Error downloading report:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    // Get max revenue for chart scaling
    const maxRevenue = stats?.monthlyRevenue.reduce((max, m) => Math.max(max, m.revenue), 0) || 0;

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="animate-spin mx-auto text-indigo-400 mb-4" size={48} />
                    <p className="text-gray-400">Memuat data keuangan...</p>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="max-w-7xl mx-auto">
                <p className="text-red-400">Gagal memuat data keuangan</p>
            </div>
        );
    }

    const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
    const months = [
        { value: 1, label: "Januari" },
        { value: 2, label: "Februari" },
        { value: 3, label: "Maret" },
        { value: 4, label: "April" },
        { value: 5, label: "Mei" },
        { value: 6, label: "Juni" },
        { value: 7, label: "Juli" },
        { value: 8, label: "Agustus" },
        { value: 9, label: "September" },
        { value: 10, label: "Oktober" },
        { value: 11, label: "November" },
        { value: 12, label: "Desember" },
    ];

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Keuangan</h1>
                    <p className="text-gray-400 mt-1">Laporan pendapatan dan transaksi</p>
                </div>

                {/* Year & Studio Selector */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                    <select
                        value={selectedStudioId}
                        onChange={(e) => setSelectedStudioId(e.target.value)}
                        className="w-full sm:w-auto bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500"
                    >
                        <option value="" className="bg-gray-900">Semua Sanggar</option>
                        {studios.map((studio) => (
                            <option key={studio.id} value={studio.id} className="bg-gray-900">
                                {studio.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="w-full sm:w-auto bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500"
                    >
                        {years.map((year) => (
                            <option key={year} value={year} className="bg-gray-900">
                                {year}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-600 to-green-400 flex items-center justify-center">
                            <DollarSign size={24} className="text-white" />
                        </div>
                    </div>
                    <p className="text-gray-400 text-sm">Total Pendapatan</p>
                    <p className="text-2xl font-bold mt-1">Rp {stats.totalRevenue.toLocaleString("id-ID")}</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-400 flex items-center justify-center">
                            <Calendar size={24} className="text-white" />
                        </div>
                        {stats.growthPercentage !== 0 && (
                            <span className={`flex items-center gap-1 text-sm ${stats.growthPercentage > 0 ? "text-green-400" : "text-red-400"}`}>
                                {stats.growthPercentage > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                {Math.abs(stats.growthPercentage).toFixed(1)}%
                            </span>
                        )}
                    </div>
                    <p className="text-gray-400 text-sm">Bulan Ini</p>
                    <p className="text-2xl font-bold mt-1">Rp {stats.thisMonthRevenue.toLocaleString("id-ID")}</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-purple-400 flex items-center justify-center">
                            <CreditCard size={24} className="text-white" />
                        </div>
                    </div>
                    <p className="text-gray-400 text-sm">Total Transaksi</p>
                    <p className="text-2xl font-bold mt-1">{stats.totalTransactions}</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-600 to-amber-400 flex items-center justify-center">
                            <BarChart3 size={24} className="text-white" />
                        </div>
                    </div>
                    <p className="text-gray-400 text-sm">Bulan Lalu</p>
                    <p className="text-2xl font-bold mt-1">Rp {stats.lastMonthRevenue.toLocaleString("id-ID")}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Monthly Revenue Chart */}
                <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <BarChart3 size={20} className="text-indigo-400" />
                            Pendapatan Bulanan ({selectedYear})
                        </h2>
                    </div>

                    {/* Simple Bar Chart */}
                    <div className="space-y-3">
                        {stats.monthlyRevenue.map((m, i) => (
                            <div key={i} className="flex items-center gap-4">
                                <span className="w-10 text-gray-400 text-sm">{m.month}</span>
                                <div className="flex-1 h-8 bg-white/5 rounded-lg overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-end pr-2 transition-all duration-500"
                                        style={{ width: maxRevenue > 0 ? `${(m.revenue / maxRevenue) * 100}%` : "0%" }}
                                    >
                                        {m.revenue > 0 && (
                                            <span className="text-xs font-medium whitespace-nowrap">
                                                Rp {(m.revenue / 1000000).toFixed(1)}jt
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <span className="w-16 text-right text-gray-400 text-sm">
                                    {m.bookings} trx
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Studio Revenue */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
                        <PieChart size={20} className="text-purple-400" />
                        Per Studio
                    </h2>

                    {stats.studioRevenue.length === 0 ? (
                        <p className="text-gray-400 text-center py-8">Belum ada data</p>
                    ) : (
                        <div className="space-y-4">
                            {stats.studioRevenue.map((s, i) => {
                                const colors = ["from-indigo-600 to-indigo-400", "from-purple-600 to-purple-400", "from-pink-600 to-pink-400", "from-cyan-600 to-cyan-400"];
                                return (
                                    <div key={i} className="bg-white/5 rounded-xl p-4">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${colors[i % colors.length]}`} />
                                            <span className="font-medium text-sm">{s.studioName}</span>
                                        </div>
                                        <div className="pl-6">
                                            <p className="text-lg font-bold">Rp {s.revenue.toLocaleString("id-ID")}</p>
                                            <p className="text-gray-400 text-xs">{s.bookings} transaksi</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Download Report & Recent Transactions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Download Report */}
                <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 rounded-2xl p-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                        <FileSpreadsheet size={20} className="text-indigo-400" />
                        Download Laporan
                    </h2>
                    <p className="text-gray-400 text-sm mb-4">
                        Download laporan keuangan bulanan dalam format CSV
                    </p>

                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <select
                                value={downloadMonth}
                                onChange={(e) => setDownloadMonth(parseInt(e.target.value))}
                                className="bg-white/10 border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-indigo-500"
                            >
                                {months.map((m) => (
                                    <option key={m.value} value={m.value} className="bg-gray-900">
                                        {m.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                                className="bg-white/10 border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:outline-none focus:border-indigo-500"
                            >
                                {years.map((year) => (
                                    <option key={year} value={year} className="bg-gray-900">
                                        {year}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={handleDownloadReport}
                            disabled={isDownloading}
                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-3 rounded-xl font-medium transition disabled:opacity-50"
                        >
                            {isDownloading ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} />
                                    Mengunduh...
                                </>
                            ) : (
                                <>
                                    <Download size={18} />
                                    Download CSV
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                    <h2 className="text-xl font-bold mb-6">Transaksi Terbaru</h2>

                    {stats.recentTransactions.length === 0 ? (
                        <p className="text-gray-400 text-center py-8">Belum ada transaksi</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                                        <th className="pb-3 font-medium">Customer</th>
                                        <th className="pb-3 font-medium">Studio</th>
                                        <th className="pb-3 font-medium">Tanggal</th>
                                        <th className="pb-3 font-medium text-right">Jumlah</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {stats.recentTransactions.map((t) => (
                                        <tr key={t.id}>
                                            <td className="py-3">
                                                <span className="font-medium">{t.customerName}</span>
                                            </td>
                                            <td className="py-3 text-gray-400">{t.studioName}</td>
                                            <td className="py-3 text-gray-400 text-sm">
                                                {t.date ? new Date(t.date).toLocaleDateString("id-ID") : "-"}
                                            </td>
                                            <td className="py-3 text-right font-medium text-green-400">
                                                Rp {t.amount.toLocaleString("id-ID")}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
