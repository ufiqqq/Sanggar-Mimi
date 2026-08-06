"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react";
import StudioForm from "../../components/admin/StudioForm";

interface Studio {
    id: string;
    name: string;
    location: string;
    description: string | null;
    image: string;
    price: number;
    capacity: number;
    facilities: string | null;
    isActive: boolean;
    createdAt: string;
}

export default function StudiosPage() {
    const [studios, setStudios] = useState<Studio[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingStudio, setEditingStudio] = useState<Studio | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const fetchStudios = async () => {
        try {
            const res = await fetch("/api/studios");
            const data = await res.json();
            setStudios(data);
        } catch (error) {
            console.error("Error fetching studios:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStudios();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Yakin ingin menghapus studio ini?")) return;

        setDeletingId(id);
        try {
            const res = await fetch(`/api/studios/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Gagal menghapus");
            fetchStudios();
        } catch (error) {
            console.error(error);
            alert("Gagal menghapus studio");
        } finally {
            setDeletingId(null);
        }
    };

    const filteredStudios = studios.filter(
        (s) =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Kelola Studio</h1>
                    <p className="text-gray-400 light:text-slate-500 mt-1">
                        {studios.length} studio terdaftar
                    </p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-5 py-3 rounded-xl font-medium transition text-white"
                >
                    <Plus size={20} />
                    Tambah Studio
                </button>
            </div>

            {/* Search */}
            <div className="mb-6">
                <div className="relative max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 light:text-slate-400" size={18} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari studio..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                    />
                </div>
            </div>

            {/* Studios Grid */}
            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="animate-spin text-indigo-500" size={40} />
                </div>
            ) : filteredStudios.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-gray-400 text-lg">
                        {searchQuery ? "Tidak ada studio yang ditemukan" : "Belum ada studio"}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filteredStudios.map((studio) => (
                            <motion.div
                                key={studio.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden group light:bg-white light:border-slate-200 light:shadow-sm"
                            >
                                <div className="relative aspect-video overflow-hidden">
                                    <img
                                        src={studio.image}
                                        alt={studio.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                    />
                                    <div className="absolute top-3 right-3">
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${studio.isActive
                                                ? "bg-green-500/80 text-white"
                                                : "bg-red-500/80 text-white"
                                                }`}
                                        >
                                            {studio.isActive ? "Aktif" : "Nonaktif"}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-5">
                                    <h3 className="text-lg font-bold text-white light:text-slate-900">{studio.name}</h3>
                                    <p className="text-gray-400 light:text-slate-500 text-sm mt-1">{studio.location}</p>

                                    <div className="flex items-center gap-4 mt-4 text-sm text-gray-400 light:text-slate-500">
                                        <span>{studio.capacity} orang</span>
                                        <span>•</span>
                                        <span>Rp {studio.price.toLocaleString("id-ID")}/jam</span>
                                    </div>

                                    <div className="flex gap-2 mt-5">
                                        <button
                                            onClick={() => {
                                                setEditingStudio(studio);
                                                setShowForm(true);
                                            }}
                                            className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white hover:bg-white/10 transition light:bg-slate-100 light:border-slate-200 light:text-slate-700 light:hover:bg-slate-200"
                                        >
                                            <Pencil size={16} />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(studio.id)}
                                            disabled={deletingId === studio.id}
                                            className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/20 transition disabled:opacity-50 light:bg-red-50 light:border-red-100 light:text-red-600 light:hover:bg-red-100"
                                        >
                                            {deletingId === studio.id ? (
                                                <Loader2 className="animate-spin" size={16} />
                                            ) : (
                                                <Trash2 size={16} />
                                            )}
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Studio Form Modal */}
            <AnimatePresence>
                {showForm && (
                    <StudioForm
                        studio={editingStudio || undefined}
                        onClose={() => {
                            setShowForm(false);
                            setEditingStudio(null);
                        }}
                        onSuccess={fetchStudios}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
