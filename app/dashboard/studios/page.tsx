import prisma from "@/lib/db";
import { MapPin, Users } from "lucide-react";
import Link from "next/link";

async function getActiveStudios() {
    return prisma.studio.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
    });
}

export default async function StudiosPage() {
    const studios = await getActiveStudios();

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Cari Studio</h1>
                <p className="text-gray-400 light:text-slate-500 mt-1">
                    Pilih studio yang sesuai dengan kebutuhanmu
                </p>
            </div>

            {studios.length === 0 ? (
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center light:bg-white light:border-slate-200 light:shadow-sm">
                    <p className="text-gray-400 light:text-slate-500">Tidak ada studio tersedia saat ini</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {studios.map((studio) => (
                        <div
                            key={studio.id}
                            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden group hover:border-indigo-500/50 transition light:bg-white light:border-slate-200 light:shadow-sm light:hover:border-indigo-300"
                        >
                            <div className="relative aspect-video overflow-hidden">
                                <img
                                    src={studio.image}
                                    alt={studio.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition duration duration-500"
                                />
                                <div className="absolute top-3 right-3">
                                    <span className="bg-indigo-600/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-white">
                                        Rp {studio.price.toLocaleString("id-ID")}/jam
                                    </span>
                                </div>
                            </div>

                            <div className="p-5">
                                <h3 className="text-xl font-bold mb-1 text-white light:text-slate-900">{studio.name}</h3>
                                <p className="text-gray-400 light:text-slate-500 text-sm flex items-center gap-1 mb-3">
                                    <MapPin size={14} />
                                    {studio.location}
                                </p>

                                {studio.description && (
                                    <p className="text-gray-500 light:text-slate-600 text-sm mb-4 line-clamp-2">
                                        {studio.description}
                                    </p>
                                )}

                                <div className="flex items-center justify-between">
                                    <span className="text-gray-400 light:text-slate-500 text-sm flex items-center gap-1">
                                        <Users size={14} />
                                        Kapasitas: {studio.capacity} orang
                                    </span>
                                </div>

                                <Link
                                    href={`/dashboard/studios/${studio.id}/book`}
                                    className="mt-4 w-full block text-center bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-3 rounded-xl font-medium text-white transition"
                                >
                                    Booking Sekarang
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
