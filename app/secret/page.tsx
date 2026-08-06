"use client";
import { motion } from "framer-motion";
import { Heart, Code, Coffee, Sparkles, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SecretPage() {
    return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 relative overflow-hidden">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-[40%] h-[40%] bg-pink-600/20 rounded-full blur-[150px] animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-[30%] h-[30%] bg-red-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "1s" }}></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, type: "spring" }}
                className="text-center relative z-10 max-w-2xl"
            >
                {/* Big Heart */}
                <motion.div
                    animate={{
                        scale: [1, 1.1, 1],
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="mb-8"
                >
                    <Heart
                        size={120}
                        className="mx-auto text-red-500 fill-red-500 drop-shadow-[0_0_30px_rgba(239,68,68,0.5)]"
                    />
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-4xl md:text-5xl font-black mb-6"
                >
                    You Found The Secret!
                    <Sparkles className="inline-block ml-2 text-yellow-400" />
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-xl text-gray-400 mb-8 leading-relaxed"
                >
                    Terima kasih sudah menjelajahi SANGGAR MIMI! 🎉
                    <br />
                    Project ini dibuat dengan penuh cinta dan kopi ☕
                </motion.p>

                {/* Credits */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8"
                >
                    <h2 className="text-2xl font-bold mb-6 flex items-center justify-center gap-2">
                        <Code className="text-indigo-400" />
                        Credits
                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
                        <div className="bg-white/5 rounded-xl p-4">
                            <p className="text-indigo-400 font-bold mb-1">Developer</p>
                            <p className="text-gray-300">J4T3L</p>
                        </div>
                        <div className="bg-white/5 rounded-xl p-4">
                            <p className="text-purple-400 font-bold mb-1">Tech Stack</p>
                            <p className="text-gray-300">Next.js, Prisma</p>
                        </div>
                        <a
                            href="https://instagram.com/zatwasdead"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-gradient-to-br from-pink-600/20 to-purple-600/20 hover:from-pink-600/30 hover:to-purple-600/30 rounded-xl p-4 transition"
                        >
                            <p className="text-pink-400 font-bold mb-1">Instagram</p>
                            <p className="text-gray-300">@zatwasdead</p>
                        </a>
                        <a
                            href="https://github.com/J4T3L"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/5 hover:bg-white/10 rounded-xl p-4 transition"
                        >
                            <p className="text-gray-400 font-bold mb-1">GitHub</p>
                            <p className="text-gray-300">J4T3L</p>
                        </a>
                    </div>
                </motion.div>

                {/* Donation Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="bg-gradient-to-br from-amber-600/10 to-yellow-600/10 border border-amber-500/20 rounded-3xl p-6 mb-8"
                >
                    <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
                        ☕ Support The Developer
                    </h3>
                    <p className="text-gray-400 text-sm mb-4">
                        Suka dengan project ini? Belikan saya kopi! 🙏
                    </p>
                    <div className="bg-white rounded-xl p-3 inline-block">
                        <img
                            src="/.hidden/donate-qr.jpg"
                            alt="Donate QR Code"
                            className="w-40 h-40 object-contain"
                        />
                    </div>
                    <p className="text-gray-500 text-xs mt-3">Scan QR untuk donasi</p>
                </motion.div>

                {/* Fun Facts */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                    className="flex flex-wrap justify-center gap-4 mb-8"
                >
                    <div className="bg-gradient-to-r from-pink-600/20 to-red-600/20 border border-pink-500/20 rounded-full px-6 py-2 flex items-center gap-2">
                        <Coffee className="text-amber-400" size={18} />
                        <span className="text-sm">999+ cups of coffee</span>
                    </div>
                    <div className="bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 rounded-full px-6 py-2 flex items-center gap-2">
                        <Code className="text-indigo-400" size={18} />
                        <span className="text-sm">14,000+ lines of code</span>
                    </div>
                    <div className="bg-gradient-to-r from-red-600/20 to-pink-600/20 border border-red-500/20 rounded-full px-6 py-2 flex items-center gap-2">
                        <Heart className="text-red-400 fill-red-400" size={18} />
                        <span className="text-sm">Made with love</span>
                    </div>
                </motion.div>

                {/* Back Button */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.1 }}
                >
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 px-6 py-3 rounded-xl font-medium transition"
                    >
                        <ArrowLeft size={18} />
                        Kembali ke Beranda
                    </Link>
                </motion.div>
            </motion.div>
        </div>
    );
}
