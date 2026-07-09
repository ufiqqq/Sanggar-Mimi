"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RefreshCw, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

interface StatusCheckerProps {
    bookingId: string;
    currentPaymentStatus: string;
    currentStatus: string;
    midtransOrderId?: string | null;
}

export default function StatusChecker({
    bookingId,
    currentPaymentStatus,
    currentStatus,
    midtransOrderId,
}: StatusCheckerProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isChecking, setIsChecking] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

    // Auto-check on payment callback
    useEffect(() => {
        const paymentParam = searchParams.get("payment");
        if (paymentParam === "success" || paymentParam === "pending") {
            checkStatus();
        }
    }, [searchParams]);

    const checkStatus = async () => {
        if (!midtransOrderId) {
            setMessage({ type: "info", text: "Belum ada transaksi pembayaran" });
            return;
        }

        setIsChecking(true);
        setMessage(null);

        try {
            const res = await fetch(`/api/bookings/${bookingId}/status`);
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Gagal mengecek status");
            }

            if (data.updated) {
                setMessage({
                    type: "success",
                    text: `Status diperbarui: ${getStatusLabel(data.paymentStatus)}`,
                });
                // Refresh page to show updated status
                router.refresh();
            } else {
                setMessage({
                    type: "info",
                    text: `Status: ${getStatusLabel(data.paymentStatus)}`,
                });
            }
        } catch (error: any) {
            setMessage({ type: "error", text: error.message });
        } finally {
            setIsChecking(false);
        }
    };

    const getStatusLabel = (status: string): string => {
        const labels: Record<string, string> = {
            unpaid: "Belum Dibayar",
            pending: "Menunggu Pembayaran",
            paid: "Sudah Dibayar",
            failed: "Gagal",
            expired: "Kadaluarsa",
            refunded: "Dikembalikan",
        };
        return labels[status] || status;
    };

    // Don't show if already paid
    if (currentPaymentStatus === "paid") {
        return null;
    }

    return (
        <div className="space-y-3">
            {message && (
                <div
                    className={`flex items-center gap-2 p-4 rounded-xl text-sm ${message.type === "success"
                            ? "bg-green-500/10 border border-green-500/20 text-green-400"
                            : message.type === "error"
                                ? "bg-red-500/10 border border-red-500/20 text-red-400"
                                : "bg-blue-500/10 border border-blue-500/20 text-blue-400"
                        }`}
                >
                    {message.type === "success" ? (
                        <CheckCircle size={18} />
                    ) : message.type === "error" ? (
                        <AlertCircle size={18} />
                    ) : (
                        <AlertCircle size={18} />
                    )}
                    {message.text}
                </div>
            )}

            <button
                onClick={checkStatus}
                disabled={isChecking}
                className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl font-medium transition disabled:opacity-50"
            >
                {isChecking ? (
                    <>
                        <Loader2 className="animate-spin" size={18} />
                        Mengecek Status...
                    </>
                ) : (
                    <>
                        <RefreshCw size={18} />
                        Cek Status Pembayaran
                    </>
                )}
            </button>

            <p className="text-center text-gray-500 text-xs">
                Klik untuk mensinkronkan status dengan Midtrans
            </p>
        </div>
    );
}
