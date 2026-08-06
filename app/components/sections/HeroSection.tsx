"use client";
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Play } from 'lucide-react';

export default function HeroSection() {
    return (
        <section className="relative pt-40 pb-20 px-6">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="max-w-6xl mx-auto text-center"
            >
                <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-4 py-2 rounded-full text-indigo-400 text-xs font-bold mb-8 light:bg-indigo-50 light:border-indigo-200 light:text-indigo-600 shadow-xs">
                    <Zap size={14} fill="currentColor" />
                    SANGGAR MIMI - Studio Kreatif Terbaik
                </div>
                <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tight leading-[0.9]">
                    SANGGAR <br />
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-purple-400 to-pink-400">
                        MIMI
                    </span>
                </h1>
                <p className="text-gray-400 light:text-slate-600 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
                    Tempat berkarya bagi para seniman, penari, dan musisi. Ruang kreatif yang menginspirasi dan mendukung pertumbuhan seni.
                </p>

                <div className="flex flex-wrap justify-center gap-6">
                    <button className="group relative px-8 py-4 bg-indigo-600 rounded-2xl font-bold overflow-hidden shadow-[0_0_40px_-10px_rgba(79,70,229,0.5)]">
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                        <span className="relative flex items-center gap-2">Explore Studios <ArrowRight size={18} /></span>
                    </button>
                    <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold hover:bg-white/10 transition flex items-center gap-2 light:bg-slate-100 light:border-slate-200 light:text-slate-900 light:hover:bg-slate-200">
                        <Play size={18} fill="currentColor" /> Watch Tour
                    </button>
                </div>
            </motion.div>
        </section>
    );
}
