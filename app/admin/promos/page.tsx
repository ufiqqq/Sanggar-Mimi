"use client";
import { useState, useEffect } from "react";
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Loader2,
    Ticket,
    X,
    CheckCircle,
    XCircle
} from "lucide-react";

interface Promo {
    id: string;
    code: string;
    discountType: "percentage" | "fixed";
    discountValue: number;
    maxDiscount: number | null;
    validFrom: string | null;
    validUntil: string | null;
    isActive: boolean;
    maxUses: number | null;
    currentUses: number;
    createdAt: string;
}

export default function AdminPromosPage() {
    const [promos, setPromos] = useState<Promo[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingPromo, setEditingPromo] = useState<Promo | null>(null);

    const [formData, setFormData] = useState({
        code: "",
        discountType: "percentage",
        discountValue: "",
        maxDiscount: "",
        validFrom: "",
        validUntil: "",
        maxUses: "",
        isActive: true,
    });

    useEffect(() => {
        fetchPromos();
    }, []);

    const fetchPromos = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/admin/promos");
            if (res.ok) {
                const data = await res.json();
                setPromos(data);
            }
        } catch (error) {
            console.error("Error fetching promos:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenModal = (promo?: Promo) => {
        if (promo) {
            setEditingPromo(promo);
            setFormData({
                code: promo.code,
                discountType: promo.discountType,
                discountValue: promo.discountValue.toString(),
                maxDiscount: promo.maxDiscount ? promo.maxDiscount.toString() : "",
                validFrom: promo.validFrom ? new Date(promo.validFrom).toISOString().split('T')[0] : "",
                validUntil: promo.validUntil ? new Date(promo.validUntil).toISOString().split('T')[0] : "",
                maxUses: promo.maxUses ? promo.maxUses.toString() : "",
                isActive: promo.isActive,
            });
        } else {
            setEditingPromo(null);
            setFormData({
                code: "",
                discountType: "percentage",
                discountValue: "",
                maxDiscount: "",
                validFrom: "",
                validUntil: "",
                maxUses: "",
                isActive: true,
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPromo(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const url = editingPromo
                ? `/api/admin/promos/${editingPromo.id}`
                : "/api/admin/promos";
            
            const method = editingPromo ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                await fetchPromos();
                handleCloseModal();
            } else {
                const error = await res.json();
                alert(error.error || "Gagal menyimpan promo");
            }
        } catch (error) {
            console.error("Error saving promo:", error);
            alert("Terjadi kesalahan, silakan coba lagi.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Apakah Anda yakin ingin menghapus kode promo ini?")) return;

        try {
            const res = await fetch(`/api/admin/promos/${id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                fetchPromos();
            } else {
                alert("Gagal menghapus promo");
            }
        } catch (error) {
            console.error("Error deleting promo:", error);
        }
    };

    const filteredPromos = promos.filter(p => 
        p.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3 text-white light:text-slate-900">
                        <Ticket className="text-indigo-400 light:text-indigo-600" />
                        Manajemen Promo
                    </h1>
                    <p className="text-gray-400 light:text-slate-500 mt-1">Kelola kode diskon untuk pelanggan</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer"
                >
                    <Plus size={20} />
                    Tambah Promo
                </button>
            </div>

            {/* Filters */}
            <div className="bg-[#0f0f10] border border-white/10 p-4 rounded-2xl flex items-center gap-4 light:bg-white light:border-slate-200 light:shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 light:text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Cari kode promo..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#1a1a1b] border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-[#0f0f10] border border-white/10 rounded-2xl overflow-hidden light:bg-white light:border-slate-200 light:shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-white/5 text-left text-sm text-gray-400 light:bg-slate-50 light:text-slate-500">
                                <th className="p-4 font-medium">KODE PROMO</th>
                                <th className="p-4 font-medium">TIPE DISKON</th>
                                <th className="p-4 font-medium">MASA BERLAKU</th>
                                <th className="p-4 font-medium">PENGGUNAAN</th>
                                <th className="p-4 font-medium">STATUS</th>
                                <th className="p-4 font-medium text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 light:divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400 light:text-slate-500">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-400 light:text-indigo-600" />
                                        Memuat data...
                                    </td>
                                </tr>
                            ) : filteredPromos.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400 light:text-slate-500">
                                        Tidak ada promo yang ditemukan
                                    </td>
                                </tr>
                            ) : (
                                filteredPromos.map((promo) => (
                                    <tr key={promo.id} className="hover:bg-white/5 transition text-white light:text-slate-800 light:hover:bg-slate-50/50">
                                        <td className="p-4">
                                            <span className="font-mono font-bold bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded border border-indigo-500/10 light:bg-indigo-50 light:text-indigo-600 light:border-indigo-100">
                                                {promo.code}
                                            </span>
                                        </td>
                                        <td className="p-4 font-medium">
                                            {promo.discountType === "percentage" ? (
                                                <span>{promo.discountValue}% (Max Rp {promo.maxDiscount?.toLocaleString("id-ID") || "-"})</span>
                                            ) : (
                                                <span>Rp {promo.discountValue.toLocaleString("id-ID")}</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-sm text-gray-400 light:text-slate-500">
                                            {promo.validFrom ? new Date(promo.validFrom).toLocaleDateString('id-ID') : "Tanpa batas"} - {" "}
                                            {promo.validUntil ? new Date(promo.validUntil).toLocaleDateString('id-ID') : "Tanpa batas"}
                                        </td>
                                        <td className="p-4 font-medium">
                                            {promo.currentUses} / {promo.maxUses ? promo.maxUses : "∞"}
                                        </td>
                                        <td className="p-4">
                                            {promo.isActive ? (
                                                <span className="flex items-center gap-1 text-green-400 light:text-green-600 text-sm font-medium">
                                                    <CheckCircle size={14} /> Aktif
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-red-400 light:text-red-600 text-sm font-medium">
                                                    <XCircle size={14} /> Nonaktif
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenModal(promo)}
                                                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition light:text-slate-400 light:hover:text-slate-700 light:hover:bg-slate-100 cursor-pointer"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(promo.id)}
                                                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition light:text-red-500 light:hover:text-red-600 light:hover:bg-red-50 cursor-pointer"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm light:bg-black/40">
                    <div className="bg-[#1a1a1b] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden light:bg-white light:border-slate-200 light:shadow-xl">
                        <div className="flex items-center justify-between p-6 border-b border-white/10 light:border-slate-100">
                            <h2 className="text-xl font-bold text-white light:text-slate-900">
                                {editingPromo ? "Edit Promo" : "Tambah Promo Baru"}
                            </h2>
                            <button
                                onClick={handleCloseModal}
                                className="text-gray-400 hover:text-white transition light:text-slate-400 light:hover:text-slate-600 cursor-pointer"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 light:text-slate-700 mb-1">Kode Promo</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                    className="w-full bg-[#0f0f10] border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 font-mono light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                    placeholder="Contoh: DISKON10"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 light:text-slate-700 mb-1">Tipe Diskon</label>
                                    <select
                                        value={formData.discountType}
                                        onChange={(e) => setFormData({ ...formData, discountType: e.target.value as "percentage" | "fixed" })}
                                        className="w-full bg-[#0f0f10] border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900"
                                    >
                                        <option value="percentage" className="light:text-slate-900 light:bg-white">Persentase (%)</option>
                                        <option value="fixed" className="light:text-slate-900 light:bg-white">Nominal (Rp)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 light:text-slate-700 mb-1">
                                        Nilai Diskon
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.discountValue}
                                        onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                                        className="w-full bg-[#0f0f10] border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                        placeholder={formData.discountType === "percentage" ? "Contoh: 10" : "Contoh: 50000"}
                                    />
                                </div>
                            </div>

                            {formData.discountType === "percentage" && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 light:text-slate-700 mb-1">
                                        Maksimal Diskon (Rp) <span className="text-gray-500 text-xs">- Opsional</span>
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.maxDiscount}
                                        onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                                        className="w-full bg-[#0f0f10] border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                        placeholder="Contoh: 20000"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 light:text-slate-700 mb-1">
                                        Berlaku Mulai <span className="text-gray-500 text-xs">- Opsional</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.validFrom}
                                        onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                                        className="w-full bg-[#0f0f10] border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 light:text-slate-700 mb-1">
                                        Berlaku Sampai <span className="text-gray-500 text-xs">- Opsional</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.validUntil}
                                        onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                                        className="w-full bg-[#0f0f10] border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 light:text-slate-700 mb-1">
                                    Batas Penggunaan <span className="text-gray-500 text-xs">- Opsional</span>
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.maxUses}
                                    onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                                    className="w-full bg-[#0f0f10] border border-white/10 rounded-xl py-2 px-4 text-white focus:outline-none focus:border-indigo-500 light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                    placeholder="Contoh: 100"
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={formData.isActive}
                                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    className="w-4 h-4 text-indigo-600 rounded bg-[#0f0f10] border-gray-600 focus:ring-indigo-600"
                                />
                                <label htmlFor="isActive" className="text-sm font-medium text-white light:text-slate-900">
                                    Promo Aktif
                                </label>
                            </div>

                            <div className="pt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 text-gray-400 hover:text-white transition light:text-slate-500 light:hover:text-slate-800 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-xl transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    {isSubmitting && <Loader2 size={16} className="animate-spin text-white" />}
                                    Simpan Promo
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
