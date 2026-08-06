"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Save, Loader2, Plus, Trash2, Upload, Link, Camera } from "lucide-react";

interface Facility {
    name: string;
    icon: string;
}

interface StudioFormProps {
    studio?: {
        id: string;
        name: string;
        location: string;
        description: string | null;
        image: string;
        price: number;
        capacity: number;
        facilities: string | null;
        isActive: boolean;
    };
    onClose: () => void;
    onSuccess: () => void;
}

const defaultFacilityIcons = [
    { icon: "🎙️", label: "Mic" },
    { icon: "🎧", label: "Headphone" },
    { icon: "🎹", label: "Keyboard" },
    { icon: "🎸", label: "Gitar" },
    { icon: "🥁", label: "Drum" },
    { icon: "💻", label: "Komputer" },
    { icon: "🔊", label: "Speaker" },
    { icon: "📷", label: "Kamera" },
    { icon: "💡", label: "Lighting" },
    { icon: "❄️", label: "AC" },
    { icon: "🌀", label: "Kipas Angin" },
    { icon: "📺", label: "TV/Monitor" },
    { icon: "🛋️", label: "Sofa" },
    { icon: "☕", label: "Pantry" },
    { icon: "🚿", label: "Toilet" },
    { icon: "🅿️", label: "Parkir" },
    { icon: "📶", label: "WiFi" },
    { icon: "🔌", label: "Stop Kontak" },
    { icon: "🪞", label: "Cermin" },
    { icon: "🎬", label: "Green Screen" },
];

export default function StudioForm({ studio, onClose, onSuccess }: StudioFormProps) {
    const [isLoading, setIsLoading] = useState(false);

    // Parse existing facilities
    const parsedFacilities: Facility[] = studio?.facilities
        ? JSON.parse(studio.facilities)
        : [];

    const [formData, setFormData] = useState({
        name: studio?.name || "",
        location: studio?.location || "",
        description: studio?.description || "",
        image: studio?.image || "",
        price: studio?.price?.toString() || "",
        capacity: studio?.capacity?.toString() || "",
        isActive: studio?.isActive ?? true,
    });

    const [facilities, setFacilities] = useState<Facility[]>(parsedFacilities);
    const [newFacility, setNewFacility] = useState({ name: "", icon: "🎙️" });
    const [showIconPicker, setShowIconPicker] = useState(false);

    // File upload states
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");

    const addFacility = () => {
        if (!newFacility.name.trim()) return;

        setFacilities([...facilities, {
            name: newFacility.name.trim(),
            icon: newFacility.icon
        }]);
        setNewFacility({ name: "", icon: "🎙️" });
    };

    const removeFacility = (index: number) => {
        setFacilities(facilities.filter((_, i) => i !== index));
    };

    // File upload handler
    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            setUploadError("Format file tidak didukung. Gunakan JPG, PNG, atau WebP.");
            return;
        }

        // Validate file size (5MB max)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            setUploadError("Ukuran file terlalu besar. Maksimal 5MB.");
            return;
        }

        setSelectedFile(file);
        setUploadError("");

        // Upload immediately
        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const res = await fetch("/api/upload/image", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Upload gagal");
            }

            const data = await res.json();
            setFormData(prev => ({ ...prev, image: data.imageUrl }));
        } catch (error: any) {
            console.error("Upload error:", error);
            setUploadError(error.message || "Gagal mengupload gambar");
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const url = studio ? `/api/studios/${studio.id}` : "/api/studios";
            const method = studio ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    facilities: JSON.stringify(facilities),
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Gagal menyimpan");
            }

            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            alert("Gagal menyimpan studio");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[#0f0f10] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-auto light:bg-white light:border-slate-200 light:shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b border-white/10 light:border-slate-100">
                    <h2 className="text-xl font-bold text-white light:text-slate-900">
                        {studio ? "Edit Studio" : "Tambah Studio Baru"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-lg transition light:text-slate-500 light:hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                                Nama Studio *
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                placeholder="Contoh: NEO KINANTI"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                                Lokasi *
                            </label>
                            <input
                                type="text"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                placeholder="Contoh: North Wing"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            Deskripsi
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition resize-none light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                            placeholder="Deskripsi singkat tentang studio..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                            Gambar Studio *
                        </label>

                        {/* File Upload */}
                        <div className="relative">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileSelect}
                                className="hidden"
                                id="image-upload"
                                disabled={isUploading}
                            />
                            <label
                                htmlFor="image-upload"
                                className="flex items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-indigo-500 transition bg-white/5 light:bg-slate-50 light:border-slate-200 light:hover:border-indigo-500"
                            >
                                {isUploading ? (
                                    <div className="flex items-center gap-2 text-gray-400 light:text-slate-500">
                                        <Loader2 className="animate-spin" size={20} />
                                        <span>Mengupload...</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-gray-400 light:text-slate-500">
                                        <Camera size={24} />
                                        <span className="text-sm">Klik untuk upload gambar</span>
                                        <span className="text-xs text-gray-500 light:text-slate-400">JPG, PNG, WebP (max 5MB)</span>
                                    </div>
                                )}
                            </label>
                        </div>

                        {/* Error Message */}
                        {uploadError && (
                            <p className="text-red-400 text-sm mt-2">{uploadError}</p>
                        )}

                        {/* Image Preview */}
                        {formData.image && (
                            <div className="mt-3">
                                <img
                                    src={formData.image}
                                    alt="Preview"
                                    className="w-full h-40 object-cover rounded-xl border border-white/10 light:border-slate-200"
                                    onError={(e) => (e.currentTarget.style.display = "none")}
                                />
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                                Harga per Jam (Rp) *
                            </label>
                            <input
                                type="number"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                placeholder="150000"
                                min="0"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-2">
                                Kapasitas (orang) *
                            </label>
                            <input
                                type="number"
                                value={formData.capacity}
                                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                placeholder="20"
                                min="1"
                                required
                            />
                        </div>
                    </div>

                    {/* Facilities Section */}
                    <div className="border border-white/10 rounded-xl p-4 light:border-slate-200">
                        <label className="block text-sm font-medium text-gray-300 light:text-slate-700 mb-3">
                            Fasilitas
                        </label>

                        {/* Existing Facilities */}
                        {facilities.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {facilities.map((facility, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-2 bg-indigo-500/20 border border-indigo-500/30 rounded-full px-3 py-1 light:bg-indigo-50 light:border-indigo-100 light:text-indigo-700"
                                    >
                                        <span>{facility.icon}</span>
                                        <span className="text-sm">{facility.name}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeFacility(index)}
                                            className="text-red-400 hover:text-red-300 ml-1"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add New Facility */}
                        <div className="flex gap-2">
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowIconPicker(!showIconPicker)}
                                    className="w-12 h-12 bg-white/10 border border-white/20 rounded-xl flex items-center justify-center text-2xl hover:bg-white/20 transition light:bg-slate-100 light:border-slate-200 light:hover:bg-slate-200"
                                >
                                    {newFacility.icon}
                                </button>

                                {/* Icon Picker Dropdown */}
                                {showIconPicker && (
                                    <>
                                        {/* Backdrop to close on click outside */}
                                        <div
                                            className="fixed inset-0 z-10"
                                            onClick={() => setShowIconPicker(false)}
                                        />
                                        <div className="absolute bottom-full left-0 mb-2 bg-[#1f1f21] border border-white/20 rounded-xl p-3 z-20 shadow-2xl light:bg-white light:border-slate-200">
                                            <p className="text-xs text-gray-400 light:text-slate-500 mb-2 font-medium">Pilih Icon:</p>
                                            <div className="grid grid-cols-4 gap-1 w-45">
                                                {defaultFacilityIcons.map((item) => (
                                                    <button
                                                        key={item.icon}
                                                        type="button"
                                                        onClick={() => {
                                                            setNewFacility({ ...newFacility, icon: item.icon });
                                                            setShowIconPicker(false);
                                                        }}
                                                        className="w-10 h-10 flex items-center justify-center text-xl hover:bg-white/20 rounded-lg transition light:hover:bg-slate-100"
                                                        title={item.label}
                                                    >
                                                        {item.icon}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <input
                                type="text"
                                value={newFacility.name}
                                onChange={(e) => setNewFacility({ ...newFacility, name: e.target.value })}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        addFacility();
                                    }
                                }}
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition light:bg-white light:border-slate-200 light:text-slate-900 light:placeholder-slate-400"
                                placeholder="Nama fasilitas..."
                            />

                            <button
                                type="button"
                                onClick={addFacility}
                                disabled={!newFacility.name.trim()}
                                className="px-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed text-white"
                            >
                                <Plus size={20} />
                            </button>
                        </div>

                        <p className="text-xs text-gray-500 light:text-slate-400 mt-2">
                            Klik icon untuk pilih emoji, ketik nama fasilitas, lalu klik + atau tekan Enter
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="isActive"
                            checked={formData.isActive}
                            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                            className="w-5 h-5 rounded border-white/10 bg-white/5 text-indigo-600 focus:ring-indigo-500 light:bg-white light:border-slate-200"
                        />
                        <label htmlFor="isActive" className="text-sm text-gray-300 light:text-slate-700">
                            Studio aktif dan dapat dibooking
                        </label>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 border border-white/10 rounded-xl font-medium hover:bg-white/5 transition light:border-slate-200 light:text-slate-700 light:hover:bg-slate-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-3 bg-linear-to-r from-indigo-600 to-purple-600 rounded-xl font-medium hover:from-indigo-500 hover:to-purple-500 transition flex items-center justify-center gap-2 disabled:opacity-50 text-white"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Simpan
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
}
