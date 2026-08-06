"use client";
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { User, LogIn, Sun, Moon } from 'lucide-react';
import { useTheme } from '../ThemeProvider';

export default function Navbar() {
    const { data: session, status } = useSession();
    const { theme, toggleTheme } = useTheme();

    return (
        <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-4xl">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-3xl flex justify-between items-center shadow-2xl light:bg-white/80 light:border-slate-200/50 light:shadow-md transition-all duration-300">
                <Link href="/" className="flex items-center gap-2">
                    <img src="/favicon.png" alt="Sanggar Mimi" className="w-8 h-8 rounded-lg" />
                    <span className="font-black tracking-tighter text-xl text-white light:text-slate-900">SANGGAR <span className="text-indigo-400 light:text-indigo-600">MIMI</span></span>
                </Link>
                
                <div className="hidden md:flex gap-8 text-sm font-medium text-gray-400 light:text-slate-600">
                    <Link href="/#studios" className="hover:text-white transition light:hover:text-indigo-600">Studios</Link>
                    <Link href="/dashboard/studios" className="hover:text-white transition light:hover:text-indigo-600">Booking</Link>
                </div>
                
                <div className="flex items-center gap-3">
                    {/* Theme Toggle Button */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition light:bg-black/5 light:border-slate-200 light:text-slate-800 light:hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? (
                            <Sun size={16} className="text-yellow-400 fill-yellow-400/20" />
                        ) : (
                            <Moon size={16} className="text-indigo-600 fill-indigo-600/20" />
                        )}
                    </button>

                    {status === 'loading' ? (
                        <div className="w-20 h-9 bg-white/10 rounded-xl animate-pulse light:bg-black/10"></div>
                    ) : session ? (
                        <Link
                            href={session.user.role === 'admin' ? '/admin' : '/dashboard'}
                            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl font-medium text-sm transition light:bg-indigo-50 light:text-indigo-600 light:hover:bg-indigo-100"
                        >
                            <User size={16} />
                            <span className="hidden sm:inline">{session.user.name?.split(' ')[0] || 'Dashboard'}</span>
                        </Link>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="hidden sm:flex items-center gap-2 text-gray-400 hover:text-white px-4 py-2 rounded-xl font-medium text-sm transition light:text-slate-600 light:hover:text-indigo-600"
                            >
                                <LogIn size={16} />
                                Masuk
                            </Link>
                            <Link
                                href="/register"
                                className="bg-white text-black px-5 py-2 rounded-xl font-bold text-sm hover:scale-105 transition active:scale-95 light:bg-indigo-600 light:text-white"
                            >
                                Daftar
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
