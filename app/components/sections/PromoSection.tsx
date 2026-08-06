"use client";
import { motion } from 'framer-motion';
import { Ticket, Calendar, Users, Sparkles, Check } from 'lucide-react';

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

interface PromoSectionProps {
    promos: Promo[];
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
};

const cardVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6 } }
};

export default function PromoSection({ promos }: PromoSectionProps) {
    if (promos.length === 0) return null;

    const formatDate = (date: Date | null) => {
        if (!date) return "Selamanya";
        return new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const formatPromoPeriod = (validFrom: Date | null, validUntil: Date | null) => {
        if (!validFrom && !validUntil) return "Selamanya";
        if (validFrom && validUntil) {
            return `${formatDate(validFrom)} s/d ${formatDate(validUntil)}`;
        }
        if (validFrom) {
            return `Mulai ${formatDate(validFrom)}`;
        }
        return `s/d ${formatDate(validUntil)}`;
    };

    return (
        <section id="promos" className="py-20 max-w-7xl mx-auto px-6 relative">
            {/* Background Glow */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[150px]" />
            </div>

            {/* Section Header */}
            <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 px-4 py-2 rounded-full text-purple-400 text-xs font-bold mb-4 light:bg-purple-50 light:border-purple-200 light:text-purple-600">
                    <Sparkles size={14} className="animate-pulse" />
                    Penawaran Terbatas
                </div>
                <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
                    PROMO <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400">OTOMATIS</span>
                </h2>
                <p className="text-gray-400 light:text-slate-600 max-w-2xl mx-auto">
                    Diskon langsung dipasang otomatis saat Anda melakukan booking studio. Tidak perlu menyalin kode kupon!
                </p>
            </div>

            {/* Promo Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto"
            >
                {promos.map((promo) => {
                    const isPercentage = promo.discountType === "percentage";
                    const quotaLeft = promo.maxUses ? promo.maxUses - promo.currentUses : null;

                    return (
                        <motion.div
                            key={promo.id}
                            variants={cardVariants}
                            whileHover={{ y: -8, scale: 1.02 }}
                            className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 flex flex-col md:flex-row gap-6 items-center overflow-hidden group shadow-[0_0_50px_-20px_rgba(168,85,247,0.15)] hover:shadow-[0_0_60px_-10px_rgba(168,85,247,0.25)] transition-all duration-500 light:bg-white light:border-slate-200 light:shadow-sm"
                        >
                            {/* Left Ticket Cutout Decor */}
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-8 h-8 rounded-full bg-[#0a0a0b] border-r border-white/10 hidden md:block light:bg-slate-50 light:border-slate-200"></div>
                            {/* Right Ticket Cutout Decor */}
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-8 h-8 rounded-full bg-[#0a0a0b] border-l border-white/10 hidden md:block light:bg-slate-50 light:border-slate-200"></div>

                            {/* Ticket Icon / Discount Display */}
                            <div className="flex-shrink-0 w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex flex-col items-center justify-center text-white p-3 text-center shadow-[0_0_30px_-5px_rgba(168,85,247,0.4)]">
                                <Ticket size={28} className="mb-1" />
                                <span className="text-lg font-black tracking-tighter">
                                    {isPercentage ? `${promo.discountValue}%` : `Rp ${Math.round(promo.discountValue / 1000)}k`}
                                </span>
                                <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">Off</span>
                            </div>

                            {/* Promo Content */}
                            <div className="flex-1 text-center md:text-left space-y-3 z-10">
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                                    <span className="text-xs font-black tracking-widest uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30 px-3 py-1 rounded-full light:bg-purple-100 light:text-purple-700 light:border-purple-200">
                                        {promo.code}
                                    </span>
                                    <span className="text-[10px] font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded-full flex items-center gap-1 light:bg-green-100 light:text-green-700 light:border-green-200">
                                        <Check size={10} /> Auto Apply
                                    </span>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white light:text-slate-900">
                                        Diskon {isPercentage ? `Potongan ${promo.discountValue}%` : `Potongan Rp ${promo.discountValue.toLocaleString("id-ID")}`}
                                    </h3>
                                    {promo.maxDiscount && isPercentage && (
                                        <p className="text-xs text-gray-400 light:text-slate-500 mt-1">
                                            Maksimal Potongan: Rp {promo.maxDiscount.toLocaleString("id-ID")}
                                        </p>
                                    )}
                                </div>

                                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 text-xs text-gray-400 border-t border-white/5 light:text-slate-500 light:border-slate-100">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar size={13} className="text-purple-400 light:text-purple-600" />
                                        <span>{formatPromoPeriod(promo.validFrom, promo.validUntil)}</span>
                                    </div>
                                    {quotaLeft !== null && (
                                        <div className="flex items-center gap-1.5">
                                            <Users size={13} className="text-pink-400 light:text-pink-600" />
                                            <span>Sisa Kuota: <strong>{quotaLeft}</strong> slot</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </motion.div>
        </section>
    );
}
