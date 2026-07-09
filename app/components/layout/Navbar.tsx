"use client";
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { User, LogIn } from 'lucide-react';

export default function Navbar() {
    const { data: session, status } = useSession();

    return (
        <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-4xl">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-3xl flex justify-between items-center shadow-2xl">
                <Link href="/" className="flex items-center gap-2">
                    <img src="/favicon.png" alt="Sanggar Mimi" className="w-8 h-8 rounded-lg" />
                    <span className="font-black tracking-tighter text-xl">SANGGAR <span className="text-indigo-400">MIMI</span></span>
                </Link>
                <div className="hidden md:flex gap-8 text-sm font-medium text-gray-400">
                    <Link href="/#studios" className="hover:text-white transition">Studios</Link>
                    <Link href="/dashboard/studios" className="hover:text-white transition">Booking</Link>
                </div>
                <div className="flex items-center gap-3">
                    {status === 'loading' ? (
                        <div className="w-20 h-9 bg-white/10 rounded-xl animate-pulse"></div>
                    ) : session ? (
                        <Link
                            href={session.user.role === 'admin' ? '/admin' : '/dashboard'}
                            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl font-medium text-sm transition"
                        >
                            <User size={16} />
                            <span className="hidden sm:inline">{session.user.name?.split(' ')[0] || 'Dashboard'}</span>
                        </Link>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="hidden sm:flex items-center gap-2 text-gray-400 hover:text-white px-4 py-2 rounded-xl font-medium text-sm transition"
                            >
                                <LogIn size={16} />
                                Masuk
                            </Link>
                            <Link
                                href="/register"
                                className="bg-white text-black px-5 py-2 rounded-xl font-bold text-sm hover:scale-105 transition active:scale-95"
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
