"use client";
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, X, ArrowRight } from 'lucide-react';

interface Promo {
    id: string;
    code: string;
    discountType: string;
    discountValue: number;
    maxDiscount: number | null;
    validFrom: Date | null;
    validUntil: Date | null;
    maxUses: number | null;
    currentUses: number;
}

interface PromoBannerProps {
    promos: Promo[];
}

export default function PromoBanner({ promos }: PromoBannerProps) {
    const [isVisible, setIsVisible] = useState(true);

    const now = new Date();
    const activePromos = promos.filter(promo => {
        if (promo.validFrom && new Date(promo.validFrom) > now) return false;
        return true;
    });

    if (activePromos.length === 0 || !isVisible) return null;

    // Find the best discount description
    const percentPromos = activePromos.filter(p => p.discountType === "percentage");
    const fixedPromos = activePromos.filter(p => p.discountType === "fixed");

    let promoText = "";
    if (percentPromos.length > 0 && fixedPromos.length > 0) {
        const maxPercent = Math.max(...percentPromos.map(p => p.discountValue));
        const maxFixed = Math.max(...fixedPromos.map(p => p.discountValue));
        promoText = `Diskon otomatis s/d ${maxPercent}% atau Potongan s/d Rp ${maxFixed.toLocaleString("id-ID")}`;
    } else if (percentPromos.length > 0) {
        const maxPercent = Math.max(...percentPromos.map(p => p.discountValue));
        promoText = `Diskon otomatis s/d ${maxPercent}%`;
    } else if (fixedPromos.length > 0) {
        const maxFixed = Math.max(...fixedPromos.map(p => p.discountValue));
        promoText = `Potongan harga s/d Rp ${maxFixed.toLocaleString("id-ID")}`;
    } else {
        promoText = "Diskon otomatis menarik";
    }

    const handleScrollToPromos = (e: React.MouseEvent) => {
        e.preventDefault();
        const el = document.getElementById("promos");
        if (el) {
            el.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="fixed top-28 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-4xl"
                >
                    <div className="relative bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-indigo-500/10 backdrop-blur-xl border border-purple-500/30 rounded-2xl px-4 py-3 sm:px-6 flex items-center justify-between shadow-[0_0_30px_-5px_rgba(168,85,247,0.2)] hover:border-purple-500/50 transition-all duration-300 light:bg-purple-50 light:from-purple-100/50 light:to-indigo-100/50 light:border-purple-200 light:shadow-md">
                        {/* Decorative background glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 via-pink-600/5 to-indigo-600/5 rounded-2xl pointer-events-none" />

                        <div className="flex items-center gap-3 mr-4 overflow-hidden">
                            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 light:bg-purple-600 light:text-white light:border-purple-600">
                                <Megaphone size={16} className="animate-pulse" />
                            </div>
                            <div className="text-xs sm:text-sm font-medium text-gray-200 truncate light:text-slate-800">
                                <span className="inline-flex items-center bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase mr-2 light:bg-purple-100 light:text-purple-700 light:border-purple-200">
                                    PROMO AKTIF
                                </span>
                                {promoText}! Dapatkan potongan otomatis saat booking.
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                            <button
                                onClick={handleScrollToPromos}
                                className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 px-3 py-1.5 rounded-lg shadow-md hover:scale-105 transition-all duration-200 active:scale-95 whitespace-nowrap"
                            >
                                <span className="hidden sm:inline">Lihat Promo</span>
                                <span className="sm:hidden">Detail</span>
                                <ArrowRight size={12} />
                            </button>
                            <button
                                onClick={() => setIsVisible(false)}
                                className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition light:text-slate-500 light:hover:text-slate-800 light:hover:bg-slate-200"
                                aria-label="Tutup Pengumuman"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
