"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
    LayoutDashboard,
    Building2,
    Calendar,
    LogOut,
    Menu,
    X,
    Wallet,
    Ticket,
    Sun,
    Moon,
    Clock,
    Bell
} from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme } from "../ThemeProvider";

const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/studios", label: "Kelola Studio", icon: Building2 },
    { href: "/admin/bookings", label: "Kelola Booking", icon: Calendar },
    { href: "/admin/schedule", label: "Jadwal Sanggar", icon: Clock },
    { href: "/admin/finance", label: "Keuangan", icon: Wallet },
    { href: "/admin/promos", label: "Kelola Promo", icon: Ticket },
    { href: "/admin/notifications", label: "Notifikasi", icon: Bell },
];

export default function AdminSidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const { theme, toggleTheme } = useTheme();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const fetchUnreadCount = async () => {
            try {
                const res = await fetch("/api/admin/notifications/unread-count");
                if (res.ok) {
                    const data = await res.json();
                    setUnreadCount(data.count);
                }
            } catch (err) {
                console.error("Error fetching unread count:", err);
            }
        };

        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 15000); // refresh every 15s
        return () => clearInterval(interval);
    }, []);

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
                        <p className="text-gray-500 text-xs mt-2 light:text-slate-400">Admin Dashboard</p>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href;
                            const Icon = item.icon;
                            const isNotifications = item.href === "/admin/notifications";
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`flex items-center justify-between px-4 py-3 rounded-xl transition ${isActive
                                        ? "bg-indigo-600 text-white"
                                        : "text-gray-400 hover:text-white hover:bg-white/5 light:text-slate-600 light:hover:text-indigo-600 light:hover:bg-indigo-50/50"
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon size={20} />
                                        <span className="font-medium">{item.label}</span>
                                    </div>
                                    {isNotifications && unreadCount > 0 && (
                                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center justify-center min-w-[20px] h-[20px] animate-pulse">
                                            {unreadCount}
                                        </span>
                                    )}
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
                            onClick={() => signOut({ callbackUrl: "/login" })}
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
