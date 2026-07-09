"use client";
import { useState } from "react";
import { FileText } from "lucide-react";
import ReceiptModal from "@/app/components/ReceiptModal";

interface ReceiptButtonProps {
    booking: {
        id: string;
        midtransOrderId?: string | null;
        date: string;
        startTime: string;
        endTime: string;
        duration: number;
        totalPrice: number;
        paymentStatus: string;
        paymentMethod?: string | null;
        paidAt?: string | null;
        notes?: string | null;
        studio: {
            name: string;
            location: string;
            price: number;
        };
        user: {
            name?: string | null;
            email: string;
            phone?: string | null;
        };
    };
}

export default function ReceiptButton({ booking }: ReceiptButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    // Only show for paid bookings
    if (booking.paymentStatus !== "paid") {
        return null;
    }

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 py-4 rounded-xl font-bold transition"
            >
                <FileText size={20} />
                Cetak / Download Resi
            </button>

            <ReceiptModal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                booking={booking}
            />
        </>
    );
}
