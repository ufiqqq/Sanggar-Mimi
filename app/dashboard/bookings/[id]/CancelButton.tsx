"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle, Loader2, CheckCircle } from "lucide-react";

interface CancelButtonProps {
    bookingId: string;
    paymentStatus: string;
    status: string;
    bookingDate: string; // ISO string
    startTime: string; // "HH:MM"
    totalPrice: number;
}

export default function CancelButton({
    bookingId,
    paymentStatus,
    status,
    bookingDate,
    startTime,
    totalPrice,
}: CancelButtonProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [refundBankName, setRefundBankName] = useState("");
    const [refundAccountNumber, setRefundAccountNumber] = useState("");
    const [refundAccountName, setRefundAccountName] = useState("");

    // Already cancelled or completed bookings shouldn't show cancellation actions
    if (status === "cancelled" || status === "completed") {
        return null;
    }

    // Calculate time difference
    const bookingTime = new Date(bookingDate);
    const startHour = parseInt(startTime.split(":")[0]);
    bookingTime.setHours(startHour, 0, 0, 0);

    const now = new Date();
    const timeDiff = bookingTime.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);

    const isPaid = paymentStatus === "paid";
    const isEligibleForRefund = isPaid && hoursDiff >= 24;
    const canCancel = !isPaid || isEligibleForRefund;

    const handleCancel = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            const body = isPaid ? { refundBankName, refundAccountNumber, refundAccountName } : {};
            const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Gagal memproses pembatalan");
            }

            setSuccessMsg(data.message);
            setTimeout(() => {
                setIsOpen(false);
                setSuccessMsg("");
                router.refresh();
            }, 3000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            {/* main trigger button */}
            {canCancel ? (
                <button
                    onClick={() => {
                        setIsOpen(true);
                        setError("");
                        setSuccessMsg("");
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600 border border-red-500/20 hover:border-red-500 py-4 rounded-xl font-bold transition text-red-400 hover:text-white cursor-pointer"
                >
                    <Trash2 size={20} />
                    {isPaid ? "Batalkan Booking & Refund" : "Batalkan Booking"}
                </button>
            ) : (
                <div className="space-y-2">
                    <button
                        disabled
                        className="w-full flex items-center justify-center gap-2 bg-gray-500/5 border border-white/5 py-4 rounded-xl font-bold text-gray-500 cursor-not-allowed"
                    >
                        <Trash2 size={20} />
                        Batalkan Booking & Refund
                    </button>
                    <p className="text-xs text-red-400/80 text-center flex items-center justify-center gap-1">
                        <AlertTriangle size={12} />
                        Refund hanya dapat dilakukan minimal 24 jam sebelum jadwal sewa.
                    </p>
                </div>
            )}

            {/* Modal Overlay */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-[#18181b] border border-white/10 rounded-2xl p-6 overflow-y-auto max-h-[90vh] shadow-2xl light:bg-white light:border-slate-200">
                        {successMsg ? (
                            <div className="text-center py-8">
                                <CheckCircle className="mx-auto text-green-400 mb-4 animate-bounce" size={64} />
                                <h3 className="text-2xl font-bold text-white light:text-slate-900 mb-2">Berhasil!</h3>
                                <p className="text-gray-400 light:text-slate-500">{successMsg}</p>
                            </div>
                        ) : (
                            <form onSubmit={handleCancel} className="space-y-6">
                                <div className="flex items-center justify-between border-b border-white/10 pb-4 light:border-slate-100">
                                    <h3 className="text-xl font-bold text-white light:text-slate-900 flex items-center gap-2">
                                        <Trash2 className="text-red-500" size={20} />
                                        Konfirmasi Pembatalan
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        className="text-gray-400 hover:text-white transition light:hover:text-slate-700 font-bold"
                                    >
                                        ✕
                                    </button>
                                </div>

                                {error && (
                                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm flex items-center gap-2">
                                        <AlertTriangle size={18} />
                                        <span>{error}</span>
                                    </div>
                                )}

                                {/* Informational warning */}
                                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-sm text-red-300 light:bg-red-50 light:border-red-100 light:text-red-700">
                                    <p className="font-semibold mb-1">Penting:</p>
                                    <ul className="list-disc pl-4 space-y-1">
                                        {isPaid ? (
                                            <>
                                                <li>Anda akan membatalkan sewa bernilai <strong>Rp {totalPrice.toLocaleString("id-ID")}</strong>.</li>
                                                <li>Sistem akan mengembalikan dana secara otomatis (Refund) melalui Midtrans.</li>
                                                <li>Jika metode pembayaran tidak mendukung refund otomatis, refund Anda akan diteruskan ke Admin untuk diproses secara manual.</li>
                                            </>
                                        ) : (
                                            <>
                                                <li>Booking ini belum dibayar.</li>
                                                <li>Pembatalan akan langsung menghapus tagihan pembayaran Anda.</li>
                                            </>
                                        )}
                                        <li>Proses pembatalan ini **tidak dapat dibatalkan** setelah disetujui.</li>
                                    </ul>
                                </div>

                                {isPaid && (
                                    <div className="space-y-4 p-4 bg-white/5 border border-white/10 rounded-xl light:bg-slate-50 light:border-slate-200">
                                        <h4 className="font-bold text-sm text-white light:text-slate-900">
                                            Informasi Rekening Pengembalian Dana (Refund)
                                        </h4>
                                        <p className="text-xs text-gray-400 light:text-slate-500">
                                            Wajib diisi untuk pengembalian dana manual jika refund otomatis gagal / tidak didukung.
                                        </p>
                                        
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1.5">
                                                    Nama Bank
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Contoh: BCA, Mandiri, BNI"
                                                    value={refundBankName}
                                                    onChange={(e) => setRefundBankName(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-3 text-sm text-white focus:outline-none focus:border-red-500 transition light:bg-white light:border-slate-200 light:text-slate-900"
                                                    required={isPaid}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1.5">
                                                    Nomor Rekening
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Contoh: 1234567890"
                                                    value={refundAccountNumber}
                                                    onChange={(e) => setRefundAccountNumber(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-3 text-sm text-white focus:outline-none focus:border-red-500 transition light:bg-white light:border-slate-200 light:text-slate-900"
                                                    required={isPaid}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-300 light:text-slate-700 mb-1.5">
                                                Nama Pemilik Rekening (Atas Nama)
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="Contoh: John Doe"
                                                value={refundAccountName}
                                                onChange={(e) => setRefundAccountName(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-3 text-sm text-white focus:outline-none focus:border-red-500 transition light:bg-white light:border-slate-200 light:text-slate-900"
                                                required={isPaid}
                                            />
                                        </div>
                                    </div>
                                )}

                                <p className="text-sm text-gray-300 light:text-slate-600">
                                    Apakah Anda yakin ingin membatalkan booking ini?
                                </p>

                                {/* Submit and Cancel Buttons */}
                                <div className="flex gap-3 pt-4 border-t border-white/10 light:border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        className="flex-1 py-3 border border-white/10 hover:bg-white/5 rounded-xl font-semibold text-gray-300 transition light:border-slate-200 light:text-slate-700 light:hover:bg-slate-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 py-3 bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-white transition flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="animate-spin" size={18} />
                                                Memproses...
                                            </>
                                        ) : (
                                            "Ya, Batalkan"
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
