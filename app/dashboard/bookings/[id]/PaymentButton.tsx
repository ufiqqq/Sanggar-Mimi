"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, CheckCircle } from "lucide-react";

declare global {
    interface Window {
        snap: {
            pay: (token: string, options: {
                onSuccess: (result: any) => void;
                onPending: (result: any) => void;
                onError: (result: any) => void;
                onClose: () => void;
            }) => void;
        };
    }
}

interface PaymentButtonProps {
    bookingId: string;
    token?: string | null;
}

export default function PaymentButton({ bookingId, token }: PaymentButtonProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    // Function to sync payment status from Midtrans
    const syncPaymentStatus = async () => {
        setIsSyncing(true);
        try {
            const res = await fetch(`/api/bookings/${bookingId}/status`);
            if (res.ok) {
                const data = await res.json();
                if (data.paymentStatus === "paid") {
                    setSuccess(true);
                    // Refresh the page to show updated status
                    setTimeout(() => {
                        router.refresh();
                    }, 1500);
                } else {
                    // Keep polling if still pending
                    router.refresh();
                }
            }
        } catch (err) {
            console.error("Error syncing status:", err);
        } finally {
            setIsSyncing(false);
        }
    };

    const handlePayment = async () => {
        setIsLoading(true);
        setError("");

        try {
            // If no token, create new transaction
            let paymentToken = token;

            if (!paymentToken) {
                const res = await fetch(`/api/bookings/${bookingId}/pay`, {
                    method: "POST",
                });

                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.error || "Gagal membuat pembayaran");
                }

                const data = await res.json();
                paymentToken = data.token;
            }

            // Open Midtrans Snap
            if (window.snap && paymentToken) {
                window.snap.pay(paymentToken, {
                    onSuccess: async (result) => {
                        console.log("Payment success:", result);
                        // Automatically sync status after success
                        await syncPaymentStatus();
                    },
                    onPending: async (result) => {
                        console.log("Payment pending:", result);
                        // Sync status for pending as well
                        await syncPaymentStatus();
                    },
                    onError: (result) => {
                        console.error("Payment error:", result);
                        setError("Pembayaran gagal");
                    },
                    onClose: async () => {
                        console.log("Payment popup closed");
                        // Also sync when popup is closed (user might have completed payment)
                        await syncPaymentStatus();
                    },
                });
            } else {
                throw new Error("Midtrans Snap tidak tersedia");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 text-center">
                <CheckCircle className="mx-auto text-green-400 mb-3" size={48} />
                <h3 className="text-xl font-bold text-green-400 mb-2">Pembayaran Berhasil!</h3>
                <p className="text-gray-400 text-sm">Memperbarui halaman...</p>
            </div>
        );
    }

    return (
        <div>
            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4 text-red-400 text-sm">
                    {error}
                </div>
            )}

            <button
                onClick={handlePayment}
                disabled={isLoading || isSyncing}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 py-4 rounded-xl font-bold transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
                {isLoading || isSyncing ? (
                    <>
                        <Loader2 className="animate-spin" size={20} />
                        {isSyncing ? "Menyinkronkan status..." : "Memproses..."}
                    </>
                ) : (
                    <>
                        <CreditCard size={20} />
                        Bayar Sekarang
                    </>
                )}
            </button>

            <p className="text-center text-gray-500 text-sm mt-3">
                Pembayaran diproses dengan aman oleh Midtrans
            </p>
        </div>
    );
}
