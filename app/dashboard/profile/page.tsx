"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { User, Mail, Phone, Save, Loader2, CheckCircle } from "lucide-react";

export default function ProfilePage() {
    const { data: session, update } = useSession();
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: session?.user?.name || "",
        phone: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setSuccess(false);

        try {
            const res = await fetch("/api/user/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Gagal mengupdate profil");
            }

            setSuccess(true);
            await update();
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Profil Saya</h1>
                <p className="text-gray-400 light:text-slate-500 mt-1">Kelola informasi akun Anda</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 light:bg-white light:border-slate-200 light:shadow-sm">
                {/* Avatar */}
                <div className="flex items-center gap-4 mb-8 pb-6 border-b border-white/10 light:border-slate-100">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-3xl font-bold text-white">
                        {session?.user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white light:text-slate-900">{session?.user?.name || "User"}</h2>
                        <p className="text-gray-400 light:text-slate-500">{session?.user?.email}</p>
                    </div>
                </div>

                {success && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 mb-6 flex items-center gap-3 light:bg-green-50 light:border-green-200">
                        <CheckCircle className="text-green-400 light:text-green-600" size={20} />
                        <span className="text-green-400 light:text-green-700 text-sm">Profil berhasil diupdate</span>
                    </div>
                )}

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 light:text-red-700 text-sm light:bg-red-50 light:border-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            <User className="inline mr-2" size={16} />
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400 light:focus:border-indigo-500"
                            placeholder="Nama lengkap anda"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            <Mail className="inline mr-2" size={16} />
                            Email
                        </label>
                        <input
                            type="email"
                            value={session?.user?.email || ""}
                            disabled
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-gray-500 cursor-not-allowed light:bg-slate-100 light:border-slate-200 light:text-slate-500"
                        />
                        <p className="text-gray-500 light:text-slate-400 text-xs mt-1">Email tidak dapat diubah</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            <Phone className="inline mr-2" size={16} />
                            No. Telepon
                        </label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:placeholder-slate-400 light:focus:border-indigo-500"
                            placeholder="08123456789"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-3 rounded-xl font-medium text-white transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="animate-spin" size={18} />
                                Menyimpan...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Simpan Perubahan
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
