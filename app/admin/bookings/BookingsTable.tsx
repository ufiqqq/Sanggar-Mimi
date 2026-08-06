"use client";
import { useState, useEffect } from "react";
import { CheckCircle, XCircle, RotateCcw, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

interface Booking {
    id: string;
    date: string | Date;
    startTime: string;
    endTime: string;
    duration: number;
    totalPrice: number;
    status: string;
    paymentStatus: string;
    rescheduleCount: number;
    refundBankName: string | null;
    refundAccountNumber: string | null;
    refundAccountName: string | null;
    user: { name: string | null; email: string };
    studio: { name: string; image: string };
}

interface BookingsTableProps {
    initialBookings: Booking[];
}

export default function BookingsTable({ initialBookings }: BookingsTableProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const querySearch = searchParams.get("search") || "";
    
    const [searchTerm, setSearchTerm] = useState(querySearch);
    const [filterTab, setFilterTab] = useState(searchParams.get("tab") || "all");
    const [sortKey, setSortKey] = useState("default");

    useEffect(() => {
        if (querySearch) {
            setSearchTerm(querySearch);
        }
    }, [querySearch]);
    const [loadingRefundId, setLoadingRefundId] = useState<string | null>(null);

    const onRefund = async (bookingId: string) => {
        if (!window.confirm("Apakah Anda yakin ingin melakukan refund untuk booking ini? Dana yang sudah dibayar akan dikembalikan.")) {
            return;
        }

        setLoadingRefundId(bookingId);
        try {
            const res = await fetch(`/api/admin/bookings/${bookingId}/refund`, {
                method: "POST",
            });
            const data = await res.json();
            if (!res.ok) {
                if (data.code === "MIDTRANS_REFUND_FAILED") {
                    const confirmManual = window.confirm(
                        `Refund otomatis via Midtrans gagal dengan alasan:\n"${data.error}"\n\nApakah Anda ingin memproses refund secara MANUAL? (Artinya Anda mentransfer secara manual ke penyewa, lalu menandai transaksi ini sebagai sudah direfund di sistem)`
                    );
                    if (confirmManual) {
                        setLoadingRefundId(bookingId);
                        const manualRes = await fetch(`/api/admin/bookings/${bookingId}/refund`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ manual: true })
                        });
                        const manualData = await manualRes.json();
                        if (manualRes.ok) {
                            alert("Refund manual berhasil dicatat di sistem!");
                            router.refresh();
                        } else {
                            alert(manualData.error || "Gagal mencatat refund manual");
                        }
                    }
                } else {
                    alert(data.error || "Gagal memproses refund");
                }
            } else {
                alert("Refund berhasil diproses!");
                router.refresh();
            }
        } catch (err: any) {
            alert("Terjadi kesalahan: " + err.message);
        } finally {
            setLoadingRefundId(null);
        }
    };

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

    // Filter by search term and tab
    const filteredBookings = initialBookings.filter((booking) => {
        const name = booking.user.name?.toLowerCase() || "";
        const email = booking.user.email.toLowerCase();
        const studioName = booking.studio.name.toLowerCase();
        const bookingId = booking.id.toLowerCase();
        const search = searchTerm.toLowerCase();
        
        const matchesSearch = name.includes(search) || email.includes(search) || studioName.includes(search) || bookingId.includes(search);
        if (!matchesSearch) return false;

        if (filterTab === "rescheduled") return booking.rescheduleCount > 0;
        if (filterTab === "pending") return booking.status === "pending";
        if (filterTab === "confirmed") return booking.status === "confirmed";
        if (filterTab === "completed") return booking.status === "completed";
        if (filterTab === "cancelled") return booking.status === "cancelled";
        if (filterTab === "refund_pending") return booking.paymentStatus === "refund_pending";
        if (filterTab === "refunded") return booking.paymentStatus === "refunded";
        
        return true;
    });

    // Sort by selected key
    const sortedBookings = [...filteredBookings].sort((a, b) => {
        if (sortKey === "date_asc") {
            const dateA = new Date(a.date).getTime();
            const dateB = new Date(b.date).getTime();
            if (dateA !== dateB) return dateA - dateB;
            return a.startTime.localeCompare(b.startTime);
        } else if (sortKey === "date_desc") {
            const dateA = new Date(a.date).getTime();
            const dateB = new Date(b.date).getTime();
            if (dateA !== dateB) return dateB - dateA;
            return b.startTime.localeCompare(a.startTime);
        } else {
            return 0; // maintain original database order (createdAt desc)
        }
    });

    return (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 light:bg-white light:border-slate-200 light:shadow-sm">
            {/* Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-4 mb-6 border-b border-white/10 light:border-slate-100 scrollbar-none">
                {[
                    { id: "all", label: "Semua Booking" },
                    { id: "rescheduled", label: "Telah Reschedule" },
                    { id: "pending", label: "Menunggu Konfirmasi" },
                    { id: "confirmed", label: "Dikonfirmasi" },
                    { id: "completed", label: "Selesai" },
                    { id: "cancelled", label: "Dibatalkan" },
                    { id: "refund_pending", label: "Refund Pending" },
                    { id: "refunded", label: "Refunded" },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => {
                            setFilterTab(tab.id);
                            // Sync tab with URL
                            const params = new URLSearchParams(window.location.search);
                            params.set("tab", tab.id);
                            router.replace(`${window.location.pathname}?${params.toString()}`);
                        }}
                        className={`px-4 py-2.5 text-xs font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                            filterTab === tab.id
                                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                                : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 light:bg-slate-100 light:text-slate-600 light:hover:bg-slate-200"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold text-white light:text-slate-900">
                    {filterTab === "all" && "Semua Booking"}
                    {filterTab === "rescheduled" && "Booking Telah Reschedule"}
                    {filterTab === "pending" && "Booking Menunggu Konfirmasi"}
                    {filterTab === "confirmed" && "Booking Dikonfirmasi"}
                    {filterTab === "completed" && "Booking Selesai"}
                    {filterTab === "cancelled" && "Booking Dibatalkan"}
                    {filterTab === "refund_pending" && "Booking Refund Pending"}
                    {filterTab === "refunded" && "Booking Refunded"}
                </h2>
                
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                    {/* Search Field */}
                    <input
                        type="text"
                        placeholder="Cari ID, pelanggan, atau studio..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full sm:w-64 bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900 placeholder-gray-500 light:placeholder-slate-400"
                    />

                    {/* Sorting Dropdown */}
                    <select
                        value={sortKey}
                        onChange={(e) => setSortKey(e.target.value)}
                        className="w-full sm:w-auto bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900 cursor-pointer"
                    >
                        <option value="default" className="bg-gray-900 light:bg-white light:text-slate-900">Urutkan: Terbaru Dibuat</option>
                        <option value="date_asc" className="bg-gray-900 light:bg-white light:text-slate-900">Tanggal Sewa (Terdekat)</option>
                        <option value="date_desc" className="bg-gray-900 light:bg-white light:text-slate-900">Tanggal Sewa (Terjauh)</option>
                    </select>
                </div>
            </div>

            {sortedBookings.length === 0 ? (
                <p className="text-gray-400 light:text-slate-500 text-center py-8">Tidak ada booking yang cocok</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-gray-400 light:text-slate-500 text-sm border-b border-white/10 light:border-slate-100">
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
                        <tbody className="divide-y divide-white/5 light:divide-slate-100">
                            {sortedBookings.map((booking) => (
                                <tr key={booking.id} className="text-white light:text-slate-800">
                                    <td className="py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                                                {booking.user.name?.charAt(0).toUpperCase() || "U"}
                                            </div>
                                            <div>
                                                <p className="font-medium text-white light:text-slate-900">{booking.user.name}</p>
                                                <p className="text-gray-500 light:text-slate-400 text-xs">{booking.user.email}</p>
                                                {booking.refundBankName && (
                                                    <div className="mt-1.5 text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-lg font-medium inline-flex flex-col whitespace-nowrap light:bg-red-50 light:text-red-700 light:border-red-100">
                                                        <span className="font-bold opacity-85">Refund Ke Rekening:</span>
                                                        <span>{booking.refundBankName} - {booking.refundAccountNumber}</span>
                                                        <span className="italic">a.n. {booking.refundAccountName}</span>
                                                    </div>
                                                )}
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
                                            <span className="font-medium text-white light:text-slate-900">{booking.studio.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 text-gray-400 light:text-slate-500">
                                        <div>
                                            {new Date(booking.date).toLocaleDateString("id-ID", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </div>
                                        {booking.rescheduleCount > 0 && (
                                            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 light:bg-indigo-50 light:text-indigo-600 light:border-indigo-200">
                                                Rescheduled {booking.rescheduleCount}x
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-4 text-gray-400 light:text-slate-500">
                                        {booking.startTime} - {booking.endTime}
                                    </td>
                                    <td className="py-4 text-gray-400 light:text-slate-500">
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
                                                        className="p-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-lg transition light:bg-green-50 light:hover:bg-green-100 light:text-green-600 light:border light:border-green-200 cursor-pointer"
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
                                                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition light:bg-red-50 light:hover:bg-red-100 light:text-red-600 light:border light:border-red-200 cursor-pointer"
                                                        title="Batalkan"
                                                    >
                                                        <XCircle size={16} />
                                                    </button>
                                                </form>
                                            )}
                                            {(booking.paymentStatus === "paid" || booking.paymentStatus === "refund_pending") && booking.status !== "completed" && (
                                                <button
                                                    onClick={() => onRefund(booking.id)}
                                                    disabled={loadingRefundId === booking.id}
                                                    className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg transition light:bg-purple-50 light:hover:bg-purple-100 light:text-purple-600 light:border light:border-purple-200 cursor-pointer disabled:opacity-50"
                                                    title="Refund Transaksi"
                                                >
                                                    {loadingRefundId === booking.id ? (
                                                        <Loader2 size={16} className="animate-spin" />
                                                    ) : (
                                                        <RotateCcw size={16} />
                                                    )}
                                                </button>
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
    );
}
