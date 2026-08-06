"use client";
import { motion, Variants } from 'framer-motion';
import { ArrowRight, Users, Clock } from 'lucide-react';
import Link from 'next/link';

interface StudioCardProps {
    id: string;
    name: string;
    location: string;
    image: string;
    price: number;
    capacity: number;
    variants?: Variants;
}

export default function StudioCard({
    id,
    name,
    location,
    image,
    price,
    capacity,
    variants
}: StudioCardProps) {
    return (
        <motion.div
            variants={variants}
            whileHover={{ y: -10 }}
            className="relative group aspect-[16/12] overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 light:bg-white light:border-slate-200 light:shadow-sm"
        >
            <img
                src={image}
                alt={name}
                className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>

            <div className="absolute bottom-0 left-0 right-0 p-6">
                {/* Price Badge */}
                <div className="absolute top-4 right-4">
                    <div className="bg-indigo-600/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-white">
                        Rp {price.toLocaleString("id-ID")}/jam
                    </div>
                </div>

                {/* Info */}
                <div className="flex justify-between items-end">
                    <div>
                        <p className="text-indigo-300 font-bold text-sm mb-1 uppercase tracking-widest">{location}</p>
                        <h3 className="text-2xl font-black tracking-tighter mb-2 text-white">{name}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-300">
                            <span className="flex items-center gap-1">
                                <Users size={14} />
                                {capacity} orang
                            </span>
                        </div>
                    </div>
                    <Link
                        href={`/studios/${id}`}
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-black -rotate-45 group-hover:rotate-0 transition-transform duration-500 hover:bg-indigo-400 hover:text-white"
                    >
                        <ArrowRight size={24} />
                    </Link>
                </div>
            </div>
        </motion.div>
    );
}
