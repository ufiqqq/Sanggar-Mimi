import prisma from "@/lib/db";
import { notFound } from "next/navigation";
import BookingForm from "./BookingForm";

async function getStudio(id: string) {
    const studio = await prisma.studio.findUnique({
        where: { id, isActive: true },
    });
    return studio;
}

export default async function BookStudioPage({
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
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Booking Studio</h1>
                <p className="text-gray-400 light:text-slate-500 mt-1">
                    Lengkapi form berikut untuk mereservasi studio
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Studio Info */}
                <div className="lg:col-span-1">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden sticky top-6 light:bg-white light:border-slate-200 light:shadow-sm">
                        <img
                            src={studio.image}
                            alt={studio.name}
                            className="w-full aspect-video object-cover"
                        />
                        <div className="p-5">
                            <h3 className="text-xl font-bold text-white light:text-slate-900">{studio.name}</h3>
                            <p className="text-gray-400 light:text-slate-500 text-sm mt-1">{studio.location}</p>
                            <div className="mt-4 pt-4 border-t border-white/10 light:border-slate-200">
                                <p className="text-gray-400 light:text-slate-500 text-sm">Harga per jam</p>
                                <p className="text-2xl font-bold text-indigo-400 light:text-indigo-600">
                                    Rp {studio.price.toLocaleString("id-ID")}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Booking Form */}
                <div className="lg:col-span-2">
                    <BookingForm studio={studio} />
                </div>
            </div>
        </div>
    );
}
