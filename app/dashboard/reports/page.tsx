"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FileText, Download, Calendar } from "lucide-react";

export default function ReportsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "loading") return;

        if (!session || session.user.role !== "owner") {
            router.push("/dashboard");
            return;
        }
    }, [session, status, router]);

    if (status === "loading") {
        return (
            <div className="flex items-center justify-center min-h-100">
                <div className="w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!session || session.user.role !== "owner") {
        return null;
    }
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedStudioId, setSelectedStudioId] = useState("");
    const [studios, setStudios] = useState<{ id: string; name: string }[]>([]);
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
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
        fetchStudios();
    }, []);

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

    const years = [];
    const currentYear = new Date().getFullYear();
    for (let i = currentYear; i >= currentYear - 2; i--) {
        years.push(i);
    }

    const handleDownload = async () => {
        setIsDownloading(true);
        try {
            const queryParams = new URLSearchParams({
                year: selectedYear.toString(),
                month: selectedMonth.toString()
            });
            if (selectedStudioId) queryParams.append("studioId", selectedStudioId);
            
            const response = await fetch(`/api/admin/finance/report?${queryParams.toString()}`);
            if (!response.ok) {
                throw new Error('Failed to download report');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Laporan-Keuangan-${months.find(m => m.value === selectedMonth)?.label}-${selectedYear}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error downloading report:', error);
            alert('Gagal mengunduh laporan. Silakan coba lagi.');
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-indigo-400 light:text-indigo-600" />
                <div>
                    <h1 className="text-2xl font-bold text-white light:text-slate-900">Laporan Keuangan</h1>
                    <p className="text-gray-400 light:text-slate-500">Unduh laporan bulanan untuk analisis bisnis</p>
                </div>
            </div>

            {/* Report Generator */}
            <div className="bg-[#0f0f10] border border-white/10 rounded-xl p-6 light:bg-white light:border-slate-200 light:shadow-sm">
                <h2 className="text-lg font-semibold text-white light:text-slate-900 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Pilih Periode Laporan
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            Bulan
                        </label>
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                            className="w-full px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900"
                        >
                            {months.map((month) => (
                                <option key={month.value} value={month.value} className="text-slate-900">
                                    {month.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            Tahun
                        </label>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                            className="w-full px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900"
                        >
                            {years.map((year) => (
                                <option key={year} value={year} className="text-slate-900">
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            Sanggar (Opsional)
                        </label>
                        <select
                            value={selectedStudioId}
                            onChange={(e) => setSelectedStudioId(e.target.value)}
                            className="w-full px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900"
                        >
                            <option value="" className="text-slate-900">Semua Sanggar</option>
                            {studios.map((studio) => (
                                <option key={studio.id} value={studio.id} className="text-slate-900">
                                    {studio.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="md:col-span-3 flex items-end">
                        <button
                            onClick={handleDownload}
                            disabled={isDownloading}
                            className="w-full px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 text-white rounded-lg font-medium transition flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {isDownloading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    Mengunduh...
                                </>
                            ) : (
                                <>
                                    <Download className="w-4 h-4" />
                                    Unduh Laporan
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="text-sm text-gray-400 light:text-slate-500">
                    <p>Laporan akan berisi data transaksi yang telah dibayar pada periode yang dipilih.</p>
                    <p className="mt-1">Format: CSV - dapat dibuka dengan Excel, Google Sheets, atau aplikasi spreadsheet lainnya.</p>
                </div>
            </div>

            {/* Info */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 light:bg-blue-50 light:border-blue-200">
                <h3 className="text-blue-400 font-medium mb-2 light:text-blue-700">Informasi</h3>
                <ul className="text-sm text-gray-300 space-y-1 light:text-slate-700">
                    <li>• Laporan hanya menampilkan booking yang sudah dibayar</li>
                    <li>• Data dihitung berdasarkan tanggal pembayaran</li>
                    <li>• Laporan dibuat oleh admin dan dapat diakses oleh owner</li>
                </ul>
            </div>
        </div>
    );
}
