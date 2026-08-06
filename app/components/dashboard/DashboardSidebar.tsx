"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
    LayoutDashboard,
    Calendar,
    Building2,
    User,
    LogOut,
    Menu,
    X,
    FileText,
    Sun,
    Moon
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "../ThemeProvider";

interface DashboardSidebarProps {
    user: {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role?: string;
    };
}

export default function DashboardSidebar({ user }: DashboardSidebarProps) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const { theme, toggleTheme } = useTheme();

    const isOwner = user.role === "owner";

    const navItems = isOwner
        ? [{ href: "/dashboard/reports", label: "Laporan", icon: FileText }]
        : [
            { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
            { href: "/dashboard/bookings", label: "Booking Saya", icon: Calendar },
            { href: "/dashboard/studios", label: "Cari Studio", icon: Building2 },
            { href: "/dashboard/profile", label: "Profil", icon: User },
        ];

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white/10 backdrop-blur-xl rounded-xl border border-white/10 light:bg-white/80 light:border-slate-200 light:text-slate-800 shadow-md"
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0f0f10] border-r border-white/10 transform transition-transform lg:transform-none light:bg-white light:border-slate-200 light:text-slate-900 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                    }`}
            >
                <div className="h-full flex flex-col">
                    {/* Logo */}
                    <div className="p-6 border-b border-white/10 light:border-slate-200">
                        <Link href="/" className="flex items-center gap-2">
                            <img src="/favicon.png" alt="Sanggar Mimi" className="w-8 h-8 rounded-lg" />
                            <span className="font-black tracking-tighter text-xl text-white light:text-slate-900">
                                SANGGAR <span className="text-indigo-400 light:text-indigo-600">MIMI</span>
                            </span>
                        </Link>
                    </div>

                    {/* User Info */}
                    <div className="p-4 border-b border-white/10 light:border-slate-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white">
                                {user.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate text-white light:text-slate-800">{user.name || "User"}</p>
                                <p className="text-xs text-gray-500 truncate light:text-slate-400">{user.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href;
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${isActive
                                        ? "bg-indigo-600 text-white"
                                        : "text-gray-400 hover:text-white hover:bg-white/5 light:text-slate-600 light:hover:text-indigo-600 light:hover:bg-indigo-50/50"
                                        }`}
                                >
                                    <Icon size={20} />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Theme Toggle */}
                    <div className="p-4 border-t border-white/10 light:border-slate-200">
                        <button
                            onClick={toggleTheme}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition light:text-slate-600 light:hover:text-indigo-600 light:hover:bg-indigo-50/50"
                        >
                            {theme === "dark" ? (
                                <>
                                    <Sun size={20} className="text-yellow-400 fill-yellow-400/20" />
                                    <span className="font-medium">Mode Terang</span>
                                </>
                            ) : (
                                <>
                                    <Moon size={20} className="text-indigo-600 fill-indigo-600/20" />
                                    <span className="font-medium">Mode Gelap</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Logout */}
                    <div className="p-4 border-t border-white/10 light:border-slate-200">
                        <button
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition light:text-slate-600 light:hover:text-red-600 light:hover:bg-red-50"
                        >
                            <LogOut size={20} />
                            <span className="font-medium">Keluar</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
