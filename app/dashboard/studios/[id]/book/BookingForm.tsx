"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, MessageSquare, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface BookingFormProps {
    studio: {
        id: string;
        name: string;
        price: number;
    };
}

const timeSlots = [
    "08:00", "09:00", "10:00", "11:00", "12:00", "13:00",
    "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
];

export default function BookingForm({ studio }: BookingFormProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [bookedSlots, setBookedSlots] = useState<string[]>([]);

    const [formData, setFormData] = useState({
        date: "",
        startTime: "",
        endTime: "",
        notes: "",
    });

    const [promoData, setPromoData] = useState<{ id: string; code: string; discount: number } | null>(null);
    const [promoError, setPromoError] = useState("");
    const [isValidatingPromo, setIsValidatingPromo] = useState(false);

    // Calculate duration based on start and end time
    const getDuration = () => {
        if (!formData.startTime || !formData.endTime) return 0;
        const startHour = parseInt(formData.startTime.split(":")[0]);
        const endHour = parseInt(formData.endTime.split(":")[0]);
        return Math.max(0, endHour - startHour);
    };

    const duration = getDuration();
    const originalPrice = studio.price * duration;
    const totalPrice = Math.max(0, originalPrice - (promoData?.discount || 0));

    // Fetch automatic promo discount when originalPrice changes
    useEffect(() => {
        if (originalPrice <= 0) {
            setPromoData(null);
            return;
        }

        const checkAutomaticPromo = async () => {
            setPromoError("");
            setIsValidatingPromo(true);

            try {
                const res = await fetch("/api/promos/check", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ originalPrice }),
                });

                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.error || "Gagal memeriksa diskon otomatis");
                }

                if (data.code) {
                    setPromoData(data);
                } else {
                    setPromoData(null);
                }
            } catch (error: any) {
                console.error("Promo calculation error:", error);
                setPromoError(error.message);
                setPromoData(null);
            } finally {
                setIsValidatingPromo(false);
            }
        };

        checkAutomaticPromo();
    }, [originalPrice]);

    // Get minimum date (today)
    const getMinDate = () => {
        const today = new Date();
        return today.toISOString().split("T")[0];
    };

    // Fetch booked slots when date changes
    useEffect(() => {
        if (!formData.date) {
            setBookedSlots([]);
            return;
        }

        const fetchBookedSlots = async () => {
            setIsLoadingSlots(true);
            try {
                const res = await fetch(`/api/studios/${studio.id}/slots?date=${formData.date}`);
                if (res.ok) {
                    const data = await res.json();
                    setBookedSlots(data.bookedSlots || []);
                }
            } catch (err) {
                console.error("Error fetching slots:", err);
            } finally {
                setIsLoadingSlots(false);
            }
        };

        fetchBookedSlots();
        // Reset time selection when date changes
        setFormData(prev => ({ ...prev, startTime: "", endTime: "" }));
    }, [formData.date, studio.id]);

    // Check if a time slot is booked
    const isSlotBooked = (time: string) => {
        if (bookedSlots.includes(time)) return true;
        
        if (!formData.date) return false;
        
        const selectedDateTime = new Date(formData.date);
        selectedDateTime.setHours(parseInt(time.split(":")[0]), 0, 0, 0);
        
        const now = new Date();
        const currentHourDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);
        const minAllowedDate = new Date(currentHourDate.getTime() + 3 * 60 * 60 * 1000);
        
        if (selectedDateTime < minAllowedDate) {
            return true;
        }
        
        return false;
    };

    // Check if end time slot would conflict with booked slots
    const isEndTimeValid = (endTime: string) => {
        if (!formData.startTime) return false;
        const startHour = parseInt(formData.startTime.split(":")[0]);
        const endHour = parseInt(endTime.split(":")[0]);

        // Check if any slot between start and end is booked
        for (let hour = startHour; hour < endHour; hour++) {
            const slot = `${hour.toString().padStart(2, "0")}:00`;
            if (bookedSlots.includes(slot)) {
                return false;
            }
        }
        return true;
    };

    // Get available end time slots based on start time
    const getAvailableEndSlots = () => {
        if (!formData.startTime) return [];

        const startHour = parseInt(formData.startTime.split(":")[0]);
        const endSlots: string[] = [];

        // Find consecutive available slots after start time
        for (let hour = startHour + 1; hour <= 22; hour++) {
            const prevSlot = `${(hour - 1).toString().padStart(2, "0")}:00`;

            // Stop if we hit a booked slot
            if (bookedSlots.includes(prevSlot) && hour > startHour + 1) {
                break;
            }

            endSlots.push(`${hour.toString().padStart(2, "0")}:00`);

            // Stop after 8 hours max
            if (hour - startHour >= 8) break;
        }

        return endSlots;
    };

    const handleStartTimeSelect = (time: string) => {
        setFormData(prev => ({ ...prev, startTime: time, endTime: "" }));
    };

    const handleEndTimeSelect = (time: string) => {
        setFormData(prev => ({ ...prev, endTime: time }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    studioId: studio.id,
                    date: formData.date,
                    startTime: formData.startTime,
                    endTime: formData.endTime,
                    duration,
                    totalPrice,
                    notes: formData.notes,
                    promoCode: promoData?.code || null,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Gagal membuat booking");
            }

            const booking = await res.json();
            setSuccess(true);

            // Redirect ke halaman pembayaran
            setTimeout(() => {
                router.push(`/dashboard/bookings/${booking.id}`);
            }, 1500);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
                <CheckCircle className="mx-auto text-green-400 mb-4" size={64} />
                <h3 className="text-2xl font-bold mb-2">Booking Berhasil!</h3>
                <p className="text-gray-400">Mengalihkan ke halaman pembayaran...</p>
            </div>
        );
    }

    const availableEndSlots = getAvailableEndSlots();

    return (
        <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 light:bg-white light:border-slate-200 light:shadow-sm">
            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 text-sm flex items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="space-y-6">
                {/* Date */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                        <Calendar className="inline mr-2" size={16} />
                        Tanggal Booking
                    </label>
                    <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        min={getMinDate()}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:focus:border-indigo-500"
                        required
                    />
                </div>

                {/* Loading indicator for slots */}
                {isLoadingSlots && (
                    <div className="flex items-center justify-center gap-2 text-gray-400 py-4">
                        <Loader2 className="animate-spin" size={18} />
                        <span>Memuat ketersediaan jam...</span>
                    </div>
                )}

                {/* Start Time */}
                {formData.date && !isLoadingSlots && (
                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            <Clock className="inline mr-2" size={16} />
                            Jam Mulai
                        </label>
                        <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                            {timeSlots.map((time) => {
                                const isBooked = isSlotBooked(time);
                                const isSelected = formData.startTime === time;

                                return (
                                    <button
                                        key={time}
                                        type="button"
                                        onClick={() => !isBooked && handleStartTimeSelect(time)}
                                        disabled={isBooked}
                                        className={`py-2 px-3 rounded-lg text-sm font-medium transition relative ${isBooked
                                                ? "bg-red-500/20 text-red-400 cursor-not-allowed line-through light:bg-red-50 light:text-red-500"
                                                : isSelected
                                                    ? "bg-indigo-600 text-white"
                                                    : "bg-white/5 text-gray-400 hover:bg-white/10 light:bg-slate-100 light:text-slate-600 light:hover:bg-slate-200"
                                            }`}
                                    >
                                        {time}
                                        {isBooked && (
                                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        <p className="text-xs text-gray-500 mt-2 flex items-center gap-2">
                            <span className="w-3 h-3 bg-red-500/20 rounded"></span>
                            Jam yang dicoret sudah dibooking
                        </p>
                    </div>
                )}

                {/* End Time */}
                {formData.startTime && (
                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            <Clock className="inline mr-2" size={16} />
                            Jam Selesai
                        </label>
                        <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                            {availableEndSlots.map((time) => {
                                const isSelected = formData.endTime === time;
                                const hours = parseInt(time.split(":")[0]) - parseInt(formData.startTime.split(":")[0]);

                                return (
                                    <button
                                        key={time}
                                        type="button"
                                        onClick={() => handleEndTimeSelect(time)}
                                        className={`py-2 px-3 rounded-lg text-sm font-medium transition ${isSelected
                                                ? "bg-purple-600 text-white"
                                                : "bg-white/5 text-gray-400 hover:bg-white/10 light:bg-slate-100 light:text-slate-600 light:hover:bg-slate-200"
                                            }`}
                                    >
                                        <span>{time}</span>
                                        <span className="block text-xs opacity-70">{hours} jam</span>
                                    </button>
                                );
                            })}
                        </div>
                        {availableEndSlots.length === 0 && (
                            <p className="text-amber-400 text-sm mt-2">
                                Tidak ada slot tersedia setelah jam ini
                            </p>
                        )}
                    </div>
                )}

                {/* Notes */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                        <MessageSquare className="inline mr-2" size={16} />
                        Catatan (opsional)
                    </label>
                    <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={3}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition resize-none light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                        placeholder="Contoh: Latihan untuk acara wedding..."
                    />
                </div>

                {/* Summary */}
                <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-4 light:bg-indigo-50/50 light:border-indigo-100">
                    <h4 className="font-bold mb-3 text-white light:text-indigo-950">Ringkasan Booking</h4>
                    <div className="space-y-2 text-sm text-white light:text-slate-800">
                        <div className="flex justify-between">
                            <span className="text-gray-400 light:text-slate-500">Studio</span>
                            <span>{studio.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400 light:text-slate-500">Tanggal</span>
                            <span>{formData.date || "-"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400 light:text-slate-500">Waktu</span>
                            <span>
                                {formData.startTime && formData.endTime
                                    ? `${formData.startTime} - ${formData.endTime}`
                                    : "-"}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400 light:text-slate-500">Durasi</span>
                            <span>{duration > 0 ? `${duration} jam` : "-"}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-indigo-500/20 light:border-indigo-100/70">
                            <span className="text-gray-400 light:text-slate-500">Harga per jam</span>
                            <span>Rp {studio.price.toLocaleString("id-ID")}</span>
                        </div>

                        {duration > 0 && (
                            <div className="pt-4 border-t border-indigo-500/20 light:border-indigo-100/70 mt-2">
                                {isValidatingPromo ? (
                                    <p className="text-xs text-gray-400 light:text-slate-500 flex items-center gap-2 py-2">
                                        <Loader2 size={14} className="animate-spin text-indigo-400 light:text-indigo-600" />
                                        Mengecek diskon otomatis...
                                    </p>
                                ) : promoData ? (
                                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-xs text-green-400 flex items-center justify-between light:bg-green-50 light:border-green-200 light:text-green-700">
                                        <span>Diskon otomatis <strong>{promoData.code}</strong> aktif!</span>
                                        <span className="font-bold">- Rp {promoData.discount.toLocaleString("id-ID")}</span>
                                    </div>
                                ) : promoError ? (
                                    <p className="text-red-400 text-xs mt-1">{promoError}</p>
                                ) : (
                                    <p className="text-xs text-gray-500 light:text-slate-400 italic">
                                        Tidak ada promo aktif untuk durasi ini.
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="pt-2 border-t border-indigo-500/20 light:border-indigo-100/70 mt-2">
                            {promoData && (
                                <div className="flex justify-between text-gray-400 light:text-slate-500 mb-1">
                                    <span>Subtotal</span>
                                    <span>Rp {originalPrice.toLocaleString("id-ID")}</span>
                                </div>
                            )}
                            {promoData && (
                                <div className="flex justify-between text-green-400 light:text-green-600 mb-2">
                                    <span>Diskon Otomatis ({promoData.code})</span>
                                    <span>- Rp {promoData.discount.toLocaleString("id-ID")}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-lg font-bold">
                                <span>Total</span>
                                <span className="text-indigo-400 light:text-indigo-600">
                                    Rp {totalPrice.toLocaleString("id-ID")}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isLoading || !formData.date || !formData.startTime || !formData.endTime || duration <= 0}
                    className="w-full bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-4 rounded-xl font-bold text-white transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="animate-spin" size={20} />
                            Memproses...
                        </>
                    ) : (
                        "Konfirmasi Booking"
                    )}
                </button>
            </div>
        </form>
    );
}
