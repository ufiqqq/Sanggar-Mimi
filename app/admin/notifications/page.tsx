"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    Bell, 
    Calendar, 
    Clock, 
    ArrowRight, 
    Loader2, 
    CheckCheck, 
    RefreshCw, 
    AlertCircle,
    Trash2,
    RotateCcw
} from "lucide-react";

interface Notification {
    id: string;
    type: "reschedule" | "refund";
    title: string;
    message: string;
    isRead: boolean;
    bookingId: string;
    createdAt: string;
    booking: {
        id: string;
        date: string;
        startTime: string;
        endTime: string;
        totalPrice: number;
        status: string;
        paymentStatus: string;
        rescheduleCount: number;
        refundBankName: string | null;
        refundAccountNumber: string | null;
        refundAccountName: string | null;
        user: {
            name: string | null;
            email: string;
            phone: string | null;
        };
        studio: {
            name: string;
            image: string;
        };
    };
}

export default function AdminNotificationsPage() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchNotifications = async () => {
        setIsLoading(true);
        setError("");
        try {
            const res = await fetch("/api/admin/notifications");
            if (!res.ok) {
                throw new Error("Gagal mengambil data notifikasi");
            }
            const data = await res.json();
            setNotifications(data);
        } catch (err: any) {
            setError(err.message || "Terjadi kesalahan koneksi");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAsRead = async (id: string) => {
        try {
            const res = await fetch("/api/admin/notifications", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id })
            });
            if (res.ok) {
                setNotifications(prev => 
                    prev.map(n => n.id === id ? { ...n, isRead: true } : n)
                );
                // Refresh unread count in sidebar (triggers routing refresh)
                router.refresh();
            }
        } catch (err) {
            console.error("Error marking notification as read:", err);
        }
    };

    const handleMarkAllAsRead = async () => {
        setIsActionLoading(true);
        try {
            const res = await fetch("/api/admin/notifications", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ all: true })
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                router.refresh();
            }
        } catch (err) {
            console.error("Error marking all notifications as read:", err);
        } finally {
            setIsActionLoading(false);
        }
    };

    const navigateToBooking = (bookingId: string, tab: string) => {
        router.push(`/admin/bookings?search=${bookingId}&tab=${tab}`);
    };

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                        <Bell className="text-indigo-500" />
                        Notifikasi Admin
                    </h1>
                    <p className="text-gray-400 light:text-slate-500 mt-1">
                        Pantau aktivitas reschedule dan permintaan refund dari penyewa
                    </p>
                </div>
                
                <div className="flex items-center gap-2">
                    <button
                        onClick={fetchNotifications}
                        disabled={isLoading}
                        className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition text-gray-300 light:bg-slate-50 light:border-slate-200 light:text-slate-600 light:hover:bg-slate-100 cursor-pointer disabled:opacity-50"
                        title="Segarkan data"
                    >
                        <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
                    </button>

                    {notifications.some(n => !n.isRead) && (
                        <button
                            onClick={handleMarkAllAsRead}
                            disabled={isActionLoading || isLoading}
                            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-semibold text-sm text-white transition cursor-pointer shadow-lg shadow-indigo-600/10"
                        >
                            {isActionLoading ? (
                                <Loader2 className="animate-spin" size={16} />
                            ) : (
                                <CheckCheck size={16} />
                            )}
                            Tandai Semua Dibaca
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm flex items-center gap-2 mb-6">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px]">
                    <div className="text-center space-y-2">
                        <Loader2 className="animate-spin mx-auto text-indigo-500" size={32} />
                        <p className="text-gray-400 light:text-slate-500 text-sm">Memuat notifikasi...</p>
                    </div>
                </div>
            ) : notifications.length === 0 ? (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center light:bg-white light:border-slate-200 light:shadow-sm">
                    <Bell className="mx-auto text-gray-500 mb-4 opacity-50" size={48} />
                    <h3 className="text-lg font-bold text-white light:text-slate-800">Tidak ada notifikasi</h3>
                    <p className="text-gray-400 light:text-slate-500 text-sm mt-1">
                        Belum ada aktivitas reschedule atau refund terbaru.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {notifications.map((notif) => {
                        const isReschedule = notif.type === "reschedule";
                        const isUnread = !notif.isRead;

                        return (
                            <div
                                key={notif.id}
                                className={`p-6 rounded-2xl border transition-all duration-200 ${
                                    isUnread
                                        ? "bg-indigo-600/[0.03] border-indigo-500/30 shadow-xs shadow-indigo-600/5 light:bg-indigo-50/20 light:border-indigo-200"
                                        : "bg-white/5 border-white/10 light:bg-white light:border-slate-200 light:shadow-xs"
                                }`}
                            >
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                    <div className="flex gap-4 items-start">
                                        <div className={`p-3 rounded-xl flex-none ${
                                            isReschedule 
                                                ? "bg-purple-500/10 text-purple-400 light:bg-purple-50 light:text-purple-600" 
                                                : "bg-amber-500/10 text-amber-400 light:bg-amber-50 light:text-amber-600"
                                        }`}>
                                            {isReschedule ? <RefreshCw size={22} /> : <RotateCcw size={22} />}
                                        </div>
                                        
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2.5 flex-wrap">
                                                <h3 className="font-bold text-white light:text-slate-900">
                                                    {notif.title}
                                                </h3>
                                                {isUnread && (
                                                    <span className="bg-indigo-600 text-white text-[9px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full animate-pulse">
                                                        Baru
                                                    </span>
                                                )}
                                                <span className="text-[10px] text-gray-500 light:text-slate-400">
                                                    {new Date(notif.createdAt).toLocaleString("id-ID", {
                                                        day: "numeric",
                                                        month: "short",
                                                        hour: "2-digit",
                                                        minute: "2-digit"
                                                    })}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-300 light:text-slate-700 leading-relaxed">
                                                {notif.message}
                                            </p>

                                            {/* Refund Bank Details */}
                                            {!isReschedule && notif.booking?.refundBankName && (
                                                <div className="mt-2.5 text-xs bg-red-500/5 border border-red-500/10 rounded-xl p-3.5 max-w-xl text-gray-300 light:bg-red-50/50 light:border-red-100 light:text-red-950">
                                                    <p className="font-bold text-red-400 light:text-red-700 mb-1.5 flex items-center gap-1.5">
                                                        <RotateCcw size={13} />
                                                        Informasi Rekening Refund:
                                                    </p>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        <div>
                                                            <span className="text-gray-500 light:text-slate-400 block">Bank</span>
                                                            <span className="font-semibold text-white light:text-slate-800">{notif.booking.refundBankName}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 light:text-slate-400 block">No. Rekening</span>
                                                            <span className="font-semibold text-white light:text-slate-800 font-mono">{notif.booking.refundAccountNumber}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 light:text-slate-400 block">Atas Nama</span>
                                                            <span className="font-semibold text-white light:text-slate-800">{notif.booking.refundAccountName}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Booking Info Card */}
                                            {notif.booking && (
                                                <div className="mt-3 bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center gap-3 max-w-xl light:bg-slate-50 light:border-slate-100">
                                                    <img 
                                                        src={notif.booking.studio.image} 
                                                        alt={notif.booking.studio.name}
                                                        className="w-12 h-12 rounded-lg object-cover flex-none" 
                                                    />
                                                    <div className="text-xs">
                                                        <p className="font-semibold text-white light:text-slate-800">
                                                            {notif.booking.studio.name}
                                                        </p>
                                                        <p className="text-gray-400 light:text-slate-500">
                                                            Penyewa: {notif.booking.user.name || "Customer"} ({notif.booking.user.email})
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex sm:flex-row md:flex-col items-stretch md:items-end gap-2.5 flex-none self-stretch md:self-auto justify-end">
                                        {isUnread && (
                                            <button
                                                onClick={() => handleMarkAsRead(notif.id)}
                                                className="px-3.5 py-2 hover:bg-white/5 border border-white/10 hover:border-white/20 text-xs font-semibold text-gray-300 rounded-xl transition light:border-slate-200 light:text-slate-600 light:hover:bg-slate-50 cursor-pointer flex items-center justify-center gap-1.5"
                                            >
                                                Tandai Dibaca
                                            </button>
                                        )}
                                        
                                        <button
                                            onClick={() => navigateToBooking(notif.bookingId, isReschedule ? "rescheduled" : notif.booking.paymentStatus === "refund_pending" ? "refund_pending" : "refunded")}
                                            className="px-3.5 py-2 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500 text-xs font-bold text-indigo-400 hover:text-white rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                                        >
                                            Lihat Booking
                                            <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
