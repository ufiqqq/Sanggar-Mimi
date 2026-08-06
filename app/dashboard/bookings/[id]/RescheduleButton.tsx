"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Loader2, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";

interface RescheduleButtonProps {
    booking: {
        id: string;
        studioId: string;
        date: string;
        startTime: string;
        endTime: string;
        duration: number;
        studioName: string;
    };
}

const timeSlots = [
    "08:00", "09:00", "10:00", "11:00", "12:00", "13:00",
    "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
];

export default function RescheduleButton({ booking }: RescheduleButtonProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedStartTime, setSelectedStartTime] = useState("");
    const [bookedSlots, setBookedSlots] = useState<string[]>([]);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    // Get minimum date (today)
    const getMinDate = () => {
        const today = new Date();
        return today.toISOString().split("T")[0];
    };

    // Fetch booked slots when date changes
    useEffect(() => {
        if (!selectedDate || !isOpen) {
            setBookedSlots([]);
            return;
        }

        const fetchBookedSlots = async () => {
            setIsLoadingSlots(true);
            try {
                const res = await fetch(`/api/studios/${booking.studioId}/slots?date=${selectedDate}&excludeBookingId=${booking.id}`);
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
        setSelectedStartTime(""); // reset selection
    }, [selectedDate, booking.studioId, booking.id, isOpen]);

    // Check if start time is valid for the fixed booking duration
    const isStartTimeValid = (time: string) => {
        const startHour = parseInt(time.split(":")[0]);
        const endHour = startHour + booking.duration;

        // Check studio operational limit (last slot is 21:00 starting, max end time is 22:00)
        if (endHour > 22) return false;

        // Check if any hour in the duration interval is booked
        for (let hour = startHour; hour < endHour; hour++) {
            const slot = `${hour.toString().padStart(2, "0")}:00`;
            if (bookedSlots.includes(slot)) {
                return false;
            }
        }

        // 3 hours rule if date is today
        if (selectedDate) {
            const selectedDateTime = new Date(selectedDate);
            selectedDateTime.setHours(startHour, 0, 0, 0);

            const now = new Date();
            const currentHourDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);
            const minAllowedDate = new Date(currentHourDate.getTime() + 3 * 60 * 60 * 1000);

            if (selectedDateTime < minAllowedDate) {
                return false;
            }
        }

        return true;
    };

    const handleReschedule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedDate || !selectedStartTime) return;

        setError("");
        setIsSubmitting(true);

        try {
            const res = await fetch(`/api/bookings/${booking.id}/reschedule`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    date: selectedDate,
                    startTime: selectedStartTime,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Gagal memproses reschedule");
            }

            setSuccess(true);
            setTimeout(() => {
                setIsOpen(false);
                setSuccess(false);
                router.refresh(); // reload the page data
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const newEndHour = selectedStartTime ? parseInt(selectedStartTime.split(":")[0]) + booking.duration : 0;
    const newEndTime = selectedStartTime ? `${newEndHour.toString().padStart(2, "0")}:00` : "";

    return (
        <>
            <button
                onClick={() => {
                    setIsOpen(true);
                    setSelectedDate("");
                    setSelectedStartTime("");
                    setError("");
                    setSuccess(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-4 rounded-xl font-bold transition text-white cursor-pointer"
            >
                <RefreshCw size={20} />
                Reschedule Jadwal
            </button>

            {/* Modal Overlay */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-lg bg-[#18181b] border border-white/10 rounded-2xl p-6 overflow-y-auto max-h-[90vh] shadow-2xl light:bg-white light:border-slate-200">
                        {success ? (
                            <div className="text-center py-8">
                                <CheckCircle className="mx-auto text-green-400 mb-4 animate-bounce" size={64} />
                                <h3 className="text-2xl font-bold text-white light:text-slate-900 mb-2">Reschedule Berhasil!</h3>
                                <p className="text-gray-400 light:text-slate-500">Jadwal sewa Anda berhasil diperbarui.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleReschedule} className="space-y-6">
                                <div className="flex items-center justify-between border-b border-white/10 pb-4 light:border-slate-100">
                                    <h3 className="text-xl font-bold text-white light:text-slate-900 flex items-center gap-2">
                                        <RefreshCw className="text-indigo-400 light:text-indigo-600" size={20} />
                                        Atur Ulang Jadwal (Reschedule)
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
                                        <AlertCircle size={18} />
                                        <span>{error}</span>
                                    </div>
                                )}

                                {/* Informational Alert */}
                                <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-4 text-sm text-indigo-300 light:bg-indigo-50 light:border-indigo-100 light:text-indigo-700">
                                    <p className="font-semibold mb-1">Ketentuan Reschedule:</p>
                                    <ul className="list-disc pl-4 space-y-1">
                                        <li>Durasi sewa tetap sama yaitu <strong>{booking.duration} jam</strong>.</li>
                                        <li>Jadwal baru minimal harus 3 jam dari sekarang.</li>
                                        <li>Setelah dikonfirmasi, jadwal lama Anda akan langsung dihapus.</li>
                                    </ul>
                                </div>

                                {/* Date Selector */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                                        <Calendar className="inline mr-2" size={16} />
                                        Pilih Tanggal Baru
                                    </label>
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        min={getMinDate()}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition light:bg-slate-50 light:border-slate-200 light:text-slate-900"
                                        required
                                    />
                                </div>

                                {/* Loading Slots */}
                                {isLoadingSlots && (
                                    <div className="flex items-center justify-center gap-2 text-gray-400 py-4">
                                        <Loader2 className="animate-spin text-indigo-400" size={18} />
                                        <span>Memuat ketersediaan jam...</span>
                                    </div>
                                )}

                                {/* Start Time Slots */}
                                {selectedDate && !isLoadingSlots && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                                            <Clock className="inline mr-2" size={16} />
                                            Pilih Jam Mulai Baru
                                        </label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {timeSlots.map((time) => {
                                                const isValid = isStartTimeValid(time);
                                                const isSelected = selectedStartTime === time;

                                                return (
                                                    <button
                                                        key={time}
                                                        type="button"
                                                        onClick={() => isValid && setSelectedStartTime(time)}
                                                        disabled={!isValid}
                                                        className={`py-2 px-3 rounded-lg text-sm font-medium transition relative ${
                                                            !isValid
                                                                ? "bg-red-500/10 text-red-500/50 cursor-not-allowed line-through light:bg-red-50/50 light:text-red-400"
                                                                : isSelected
                                                                    ? "bg-indigo-600 text-white"
                                                                    : "bg-white/5 text-gray-400 hover:bg-white/10 light:bg-slate-100 light:text-slate-600 light:hover:bg-slate-200"
                                                        }`}
                                                    >
                                                        {time}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2 flex items-center gap-2">
                                            <span className="w-3 h-3 bg-red-500/10 border border-red-500/20 rounded"></span>
                                            Jam yang dicoret sudah terisi / tidak valid
                                        </p>
                                    </div>
                                )}

                                {/* Summary Comparison */}
                                {selectedDate && selectedStartTime && (
                                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3 light:bg-slate-50 light:border-slate-200">
                                        <h4 className="font-bold text-sm text-white light:text-slate-900 border-b border-white/5 pb-2 light:border-slate-200">
                                            Perbandingan Jadwal
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4 text-xs">
                                            <div>
                                                <p className="text-gray-500 mb-1">Jadwal Lama</p>
                                                <p className="font-semibold text-white light:text-slate-800">
                                                    {new Date(booking.date).toLocaleDateString("id-ID", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric"
                                                    })}
                                                </p>
                                                <p className="text-indigo-400 light:text-indigo-600 font-medium">
                                                    {booking.startTime} - {booking.endTime}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500 mb-1">Jadwal Baru</p>
                                                <p className="font-semibold text-white light:text-slate-800">
                                                    {new Date(selectedDate).toLocaleDateString("id-ID", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric"
                                                    })}
                                                </p>
                                                <p className="text-green-400 light:text-green-600 font-medium">
                                                    {selectedStartTime} - {newEndTime}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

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
                                        disabled={isSubmitting || !selectedDate || !selectedStartTime}
                                        className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-white transition flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="animate-spin" size={18} />
                                                Menyimpan...
                                            </>
                                        ) : (
                                            "Konfirmasi"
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
