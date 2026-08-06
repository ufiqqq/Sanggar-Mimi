import prisma from "@/lib/db";
import { notFound } from "next/navigation";
import { MapPin, Users, Clock, Star, ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";

async function getStudio(id: string) {
    return prisma.studio.findUnique({
        where: { id, isActive: true },
    });
}

export default async function StudioDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const studio = await getStudio(id);

    if (!studio) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white light:from-slate-50 light:via-slate-100 light:to-slate-50 light:text-slate-900">
            {/* Hero Section */}
            <div className="relative h-[50vh] md:h-[60vh]">
                <img
                    src={studio.image}
                    alt={studio.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent light:from-slate-50 light:via-slate-50/50" />

                {/* Back Button */}
                <Link
                    href="/"
                    className="absolute top-6 left-6 flex items-center gap-2 bg-black/30 backdrop-blur-xl border border-white/10 hover:bg-black/50 px-4 py-2 rounded-xl transition text-white light:bg-white/80 light:border-slate-200 light:text-slate-800 light:hover:bg-slate-100 shadow-md"
                >
                    <ArrowLeft size={18} />
                    Kembali
                </Link>

                {/* Price Tag */}
                <div className="absolute top-6 right-6">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 backdrop-blur-xl px-6 py-3 rounded-xl shadow-xl text-white">
                        <p className="text-sm text-indigo-200">Mulai dari</p>
                        <p className="text-2xl font-bold">Rp {studio.price.toLocaleString("id-ID")}<span className="text-sm font-normal">/jam</span></p>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-6xl mx-auto px-6 -mt-32 relative z-10 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title Card */}
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 light:bg-white light:border-slate-200 light:shadow-sm">
                            <h1 className="text-4xl font-bold mb-4 text-white light:text-slate-900">{studio.name}</h1>

                            <div className="flex flex-wrap gap-4 text-gray-400 light:text-slate-500 mb-6">
                                <span className="flex items-center gap-2">
                                    <MapPin size={18} className="text-indigo-400 light:text-indigo-600" />
                                    {studio.location}
                                </span>
                                <span className="flex items-center gap-2">
                                    <Users size={18} className="text-indigo-400 light:text-indigo-600" />
                                    Kapasitas {studio.capacity} orang
                                </span>
                            </div>

                            <div className="flex items-center gap-2 mb-6">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <Star key={i} size={20} className="text-yellow-400 fill-yellow-400" />
                                ))}
                                <span className="text-gray-400 light:text-slate-500 ml-2">5.0 (Coming soon)</span>
                            </div>

                            {studio.description && (
                                <div>
                                    <h3 className="text-xl font-bold mb-3 text-white light:text-slate-900">Deskripsi</h3>
                                    <p className="text-gray-300 light:text-slate-700 leading-relaxed">{studio.description}</p>
                                </div>
                            )}
                        </div>

                        {/* Features Card */}
                        {(() => {
                            const facilities = studio.facilities
                                ? JSON.parse(studio.facilities) as { name: string; icon: string }[]
                                : [];

                            if (facilities.length === 0) return null;

                            return (
                                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 light:bg-white light:border-slate-200 light:shadow-sm">
                                    <h3 className="text-xl font-bold mb-6 text-white light:text-slate-900">Fasilitas</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {facilities.map((facility, i) => (
                                            <div
                                                key={i}
                                                className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 light:bg-slate-50 light:border light:border-slate-100"
                                            >
                                                <span className="text-2xl">{facility.icon}</span>
                                                <span className="text-sm text-white light:text-slate-800">{facility.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Rules Card */}
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 light:bg-white light:border-slate-200 light:shadow-sm">
                            <h3 className="text-xl font-bold mb-6 text-white light:text-slate-900">Peraturan Studio</h3>
                            <ul className="space-y-3 text-gray-300 light:text-slate-700">
                                <li className="flex items-start gap-3">
                                    <span className="text-indigo-400 light:text-indigo-600 mt-1">•</span>
                                    Harap datang tepat waktu sesuai jadwal booking
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-indigo-400 light:text-indigo-600 mt-1">•</span>
                                    Dilarang membawa makanan dan minuman ke dalam studio
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-indigo-400 light:text-indigo-600 mt-1">•</span>
                                    Jaga kebersihan dan kerapian studio
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-indigo-400 light:text-indigo-600 mt-1">•</span>
                                    Peralatan studio harus dikembalikan dalam kondisi baik
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Sidebar - Booking Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sticky top-6 light:bg-white light:border-slate-200 light:shadow-md">
                            <h3 className="text-xl font-bold mb-4 text-white light:text-slate-900">Booking Studio</h3>

                            <div className="space-y-4 mb-6">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-400 light:text-slate-500">Harga per jam</span>
                                    <span className="font-bold text-white light:text-slate-950">Rp {studio.price.toLocaleString("id-ID")}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-400 light:text-slate-500">Kapasitas</span>
                                    <span className="font-medium text-white light:text-slate-950">{studio.capacity} orang</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-400 light:text-slate-500">Jam Operasional</span>
                                    <span className="font-medium text-white light:text-slate-950">08:00 - 22:00</span>
                                </div>
                            </div>

                            <div className="border-t border-white/10 light:border-slate-200 pt-6 space-y-3">
                                <Link
                                    href={`/dashboard/studios/${studio.id}/book`}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-4 rounded-xl font-bold transition text-white"
                                >
                                    <Calendar size={20} />
                                    Booking Sekarang
                                </Link>

                                <p className="text-center text-gray-500 light:text-slate-400 text-xs">
                                    Login diperlukan untuk melakukan booking
                                </p>
                            </div>

                            {/* Contact */}
                            <div className="mt-6 pt-6 border-t border-white/10 light:border-slate-200">
                                <p className="text-gray-400 light:text-slate-500 text-sm mb-3">Ada pertanyaan?</p>
                                <a
                                    href="https://wa.me/62895410468786"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 py-3 rounded-xl font-medium transition text-white"
                                >
                                    💬 Chat WhatsApp
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
