"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    Calendar,
    Clock,
    User,
    Phone,
    Mail,
    Loader2,
    Building2,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    XCircle,
    Info,
    MapPin,
    Users
} from "lucide-react";

interface Studio {
    id: string;
    name: string;
    location: string;
    image: string;
    capacity: number;
    price: number;
    isActive: boolean;
}

interface Booking {
    id: string;
    startTime: string;
    endTime: string;
    duration: number;
    totalPrice: number;
    status: string;
    paymentStatus: string;
    notes: string | null;
    user: {
        name: string | null;
        email: string;
        phone: string | null;
    };
}

export default function AdminSchedulePage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Date state (defaults to today)
    const getTodayString = () => {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
    };

    const [selectedDate, setSelectedDate] = useState(searchParams.get("date") || getTodayString());
    const [selectedStudioId, setSelectedStudioId] = useState(searchParams.get("studioId") || "");
    const [studios, setStudios] = useState<Studio[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoadingStudios, setIsLoadingStudios] = useState(true);
    const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);

    // Fetch studios on load
    useEffect(() => {
        const fetchStudios = async () => {
            try {
                const res = await fetch("/api/studios");
                if (res.ok) {
                    const data = await res.json();
                    setStudios(data);
                    // If no studioId is selected, default to the first studio
                    if (data.length > 0 && !selectedStudioId) {
                        setSelectedStudioId(data[0].id);
                    }
                }
            } catch (error) {
                console.error("Error fetching studios:", error);
            } finally {
                setIsLoadingStudios(false);
            }
        };
        fetchStudios();
    }, []);

    // Fetch bookings when studio or date changes
    useEffect(() => {
        if (!selectedStudioId || !selectedDate) return;

        const fetchSchedule = async () => {
            setIsLoadingSchedule(true);
            try {
                const res = await fetch(
                    `/api/admin/schedule?studioId=${selectedStudioId}&date=${selectedDate}`
                );
                if (res.ok) {
                    const data = await res.json();
                    setBookings(data);
                }
            } catch (error) {
                console.error("Error fetching schedule:", error);
            } finally {
                setIsLoadingSchedule(false);
            }
        };

        fetchSchedule();

        // Sync with browser URL
        const params = new URLSearchParams();
        params.set("studioId", selectedStudioId);
        params.set("date", selectedDate);
        router.replace(`/admin/schedule?${params.toString()}`);
    }, [selectedStudioId, selectedDate, router]);

    // Handle Quick Date Change
    const changeDate = (days: number) => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() + days);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        setSelectedDate(`${yyyy}-${mm}-${dd}`);
    };

    const setDateToday = () => {
        setSelectedDate(getTodayString());
    };

    // Timeline Configuration (08:00 - 22:00)
    const timeSlots = Array.from({ length: 14 }, (_, i) => {
        const hour = 8 + i; // 8 to 21
        const startStr = `${hour.toString().padStart(2, "0")}:00`;
        const endStr = `${(hour + 1).toString().padStart(2, "0")}:00`;
        return { hour, startStr, endStr };
    });

    const statusColors: Record<string, string> = {
        pending: "bg-amber-500/10 text-amber-400 border border-amber-500/20 light:bg-amber-50 light:text-amber-600 light:border-amber-200",
        confirmed: "bg-green-500/10 text-green-400 border border-green-500/20 light:bg-green-50 light:text-green-600 light:border-green-200",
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

    const selectedStudio = studios.find((s) => s.id === selectedStudioId);

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Jadwal Penggunaan Sanggar</h1>
                <p className="text-gray-400 light:text-slate-500 mt-1">
                    Lihat timeline penggunaan sanggar harian secara detail
                </p>
            </div>

            {isLoadingStudios ? (
                <div className="flex items-center justify-center min-h-[300px]">
                    <Loader2 className="animate-spin text-indigo-500" size={40} />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Left Column: Studio Selection */}
                    <div className="lg:col-span-4 space-y-4">
                        <h2 className="text-lg font-bold text-white light:text-slate-900 px-1">Daftar Sanggar</h2>
                        <div className="grid grid-cols-1 gap-4">
                            {studios.map((studio) => {
                                const isSelected = studio.id === selectedStudioId;
                                return (
                                    <div
                                        key={studio.id}
                                        onClick={() => setSelectedStudioId(studio.id)}
                                        className={`cursor-pointer rounded-2xl overflow-hidden border transition-all duration-200 hover:scale-[1.01] ${
                                            isSelected
                                                ? "bg-indigo-600/10 border-indigo-500 light:bg-indigo-50/50 light:border-indigo-500 shadow-md"
                                                : "bg-white/5 border-white/10 hover:border-white/20 light:bg-white light:border-slate-200 light:shadow-sm"
                                        }`}
                                    >
                                        <div className="relative aspect-video w-full bg-gray-900">
                                            <img
                                                src={studio.image}
                                                alt={studio.name}
                                                className="w-full h-full object-cover"
                                            />
                                            {!studio.isActive && (
                                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                                    <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                                                        Nonaktif
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className={`font-bold text-lg ${isSelected ? "text-indigo-400 light:text-indigo-600" : "text-white light:text-slate-900"}`}>
                                                {studio.name}
                                            </h3>
                                            <p className="text-gray-400 light:text-slate-500 text-sm flex items-center gap-1 mt-1">
                                                <MapPin size={14} />
                                                {studio.location}
                                            </p>
                                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5 light:border-slate-100 text-xs text-gray-400 light:text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    <Users size={12} />
                                                    Maks {studio.capacity} org
                                                </span>
                                                <span className="font-semibold text-indigo-400 light:text-indigo-600">
                                                    Rp {studio.price.toLocaleString("id-ID")}/jam
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Column: Daily Timeline Schedule */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* Filter Bar (Date Selector) */}
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 light:bg-white light:border-slate-200 light:shadow-sm">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => changeDate(-1)}
                                    className="p-2 hover:bg-white/5 rounded-xl border border-white/10 text-gray-300 light:border-slate-200 light:text-slate-600 light:hover:bg-slate-50 cursor-pointer"
                                    title="Hari Kemarin"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={setDateToday}
                                    className="px-4 py-2 hover:bg-white/5 rounded-xl border border-white/10 text-sm font-semibold text-gray-300 light:border-slate-200 light:text-slate-600 light:hover:bg-slate-50 cursor-pointer"
                                >
                                    Hari Ini
                                </button>
                                <button
                                    onClick={() => changeDate(1)}
                                    className="p-2 hover:bg-white/5 rounded-xl border border-white/10 text-gray-300 light:border-slate-200 light:text-slate-600 light:hover:bg-slate-50 cursor-pointer"
                                    title="Hari Esok"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <Calendar className="text-indigo-400 light:text-indigo-600 hidden sm:block" size={20} />
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full md:w-auto bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-white text-sm focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900 cursor-pointer"
                                />
                            </div>
                        </div>

                        {/* Title of Selection */}
                        <div className="flex items-center justify-between px-1">
                            <h2 className="text-lg font-bold text-white light:text-slate-900">
                                Jadwal {selectedStudio?.name || ""}
                            </h2>
                            <span className="text-xs text-gray-400 light:text-slate-500">
                                {new Date(selectedDate).toLocaleDateString("id-ID", {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric"
                                })}
                            </span>
                        </div>

                        {/* Timeline Grid */}
                        {isLoadingSchedule ? (
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-12 flex items-center justify-center min-h-[300px] light:bg-white light:border-slate-200 light:shadow-sm">
                                <div className="text-center space-y-2">
                                    <Loader2 className="animate-spin mx-auto text-indigo-500" size={32} />
                                    <p className="text-gray-400 light:text-slate-500 text-sm">Mengambil jadwal sanggar...</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {timeSlots.map((slot) => {
                                    // Check if there is a booking that covers this slot
                                    const slotBooking = bookings.find(
                                        (b) => b.startTime <= slot.startStr && b.endTime >= slot.endStr
                                    );

                                    return (
                                        <div key={slot.hour} className="flex gap-4">
                                            {/* Left side: Time label */}
                                            <div className="w-24 flex-none py-4 text-sm font-semibold text-gray-400 light:text-slate-500 flex items-center justify-end font-mono">
                                                <Clock size={14} className="mr-1.5 opacity-60" />
                                                {slot.startStr}
                                            </div>

                                            {/* Right side: Slot Content */}
                                            <div className="flex-1">
                                                {slotBooking ? (
                                                    <div className={`p-4 rounded-2xl border transition-all duration-200 ${
                                                        slotBooking.status === "confirmed"
                                                            ? "bg-green-500/5 border-green-500/20 light:bg-green-50/50 light:border-green-100"
                                                            : "bg-amber-500/5 border-amber-500/20 light:bg-amber-50/50 light:border-amber-100"
                                                    }`}>
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2.5 mb-2.5 light:border-slate-100/70">
                                                            <div className="flex items-center gap-2">
                                                                <User size={16} className="text-indigo-400 light:text-indigo-600" />
                                                                <span className="font-bold text-sm text-white light:text-slate-900">
                                                                    {slotBooking.user.name || "Customer"}
                                                                </span>
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase ${statusColors[slotBooking.status]}`}>
                                                                    {slotBooking.status}
                                                                </span>
                                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase ${paymentStatusColors[slotBooking.paymentStatus]}`}>
                                                                    {slotBooking.paymentStatus}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-gray-400 light:text-slate-500">
                                                            <div className="flex items-center gap-1.5">
                                                                <Mail size={12} />
                                                                <span>{slotBooking.user.email}</span>
                                                            </div>
                                                            {slotBooking.user.phone && (
                                                                <div className="flex items-center gap-1.5">
                                                                    <Phone size={12} />
                                                                    <span>{slotBooking.user.phone}</span>
                                                                </div>
                                                            )}
                                                            <div className="flex items-center gap-1.5 md:justify-end font-semibold text-white light:text-slate-800">
                                                                <span>Jadwal: {slotBooking.startTime} - {slotBooking.endTime} ({slotBooking.duration} jam)</span>
                                                            </div>
                                                        </div>

                                                        {slotBooking.notes && (
                                                            <div className="mt-2.5 pt-2.5 border-t border-white/5 light:border-slate-100/70 text-xs flex gap-1.5 items-start text-gray-400 light:text-slate-500">
                                                                <Info size={12} className="flex-none mt-0.5 text-indigo-400 light:text-indigo-600" />
                                                                <span>
                                                                    <strong>Catatan:</strong> {slotBooking.notes}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="p-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.01] text-gray-500 flex items-center justify-between light:border-slate-200 light:bg-slate-50/20 light:text-slate-400 h-full min-h-[58px]">
                                                        <span className="text-sm font-medium">Tersedia</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                    </div>

                </div>
            )}
        </div>
    );
}
