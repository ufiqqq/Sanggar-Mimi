"use client";
import { motion } from 'framer-motion';
import StudioCard from '../cards/StudioCard';

interface Studio {
    id: string;
    name: string;
    location: string;
    image: string;
    price: number;
    capacity: number;
}

interface StudiosSectionProps {
    studios: Studio[];
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
};

export default function StudiosSection({ studios }: StudiosSectionProps) {
    return (
        <section className="py-20 max-w-7xl mx-auto px-6">
            {/* Section Header */}
            <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-black mb-4">
                    OUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">STUDIOS</span>
                </h2>
                <p className="text-gray-400 light:text-slate-600 max-w-2xl mx-auto">
                    Pilih ruang kreasi yang sesuai dengan kebutuhanmu. Setiap studio dirancang untuk mengoptimalkan kreativitasmu.
                </p>
            </div>

            {studios.length === 0 ? (
                <p className="text-center text-gray-500">Belum ada studio tersedia</p>
            ) : (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                    {studios.map((studio, i) => (
                        <StudioCard
                            key={studio.id}
                            id={studio.id}
                            name={studio.name}
                            location={studio.location}
                            image={studio.image}
                            price={studio.price}
                            capacity={studio.capacity}
                            variants={itemVariants}
                        />
                    ))}
                </motion.div>
            )}
        </section>
    );
}
