import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { notFound } from "next/navigation";
import { Calendar, Clock, MapPin, CreditCard } from "lucide-react";
import PaymentButton from "./PaymentButton";
import ReceiptButton from "./ReceiptButton";
import RescheduleButton from "./RescheduleButton";
import CancelButton from "./CancelButton";
import Link from "next/link";

async function getBooking(id: string, userId: string) {
    return prisma.booking.findUnique({
        where: { id, userId },
        include: { studio: true, user: true },
    });
}

export default async function BookingDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await auth();
    const { id } = await params;
    const booking = await getBooking(id, session!.user.id);

    if (!booking) {
        notFound();
    }

    const statusColors: Record<string, string> = {
        pending: "bg-amber-500/10 text-amber-400 border-amber-500/20 light:bg-amber-50 light:text-amber-600 light:border-amber-200",
        confirmed: "bg-green-500/10 text-green-400 border-green-500/20 light:bg-green-50 light:text-green-600 light:border-green-200",
        cancelled: "bg-red-500/10 text-red-400 border-red-500/20 light:bg-red-50 light:text-red-600 light:border-red-200",
        completed: "bg-blue-500/10 text-blue-400 border-blue-500/20 light:bg-blue-50 light:text-blue-600 light:border-blue-200",
    };

    const statusLabels: Record<string, string> = {
        pending: "Menunggu Pembayaran",
        confirmed: "Dikonfirmasi",
        cancelled: "Dibatalkan",
        completed: "Selesai",
    };

    const paymentStatusColors: Record<string, string> = {
        unpaid: "bg-gray-500/10 text-gray-400 light:bg-slate-100 light:text-slate-600 light:border light:border-slate-200",
        pending: "bg-amber-500/10 text-amber-400 light:bg-amber-50 light:text-amber-600 light:border light:border-amber-200",
        paid: "bg-green-500/10 text-green-400 light:bg-green-50 light:text-green-600 light:border light:border-green-200",
        failed: "bg-red-500/10 text-red-400 light:bg-red-50 light:text-red-600 light:border-red-200",
        expired: "bg-red-500/10 text-red-400 light:bg-red-50 light:text-red-600 light:border-red-200",
        refund_pending: "bg-purple-500/10 text-purple-400 light:bg-purple-50 light:text-purple-600 light:border light:border-purple-200",
        refunded: "bg-gray-500/10 text-gray-400 light:bg-slate-100 light:text-slate-600 light:border light:border-slate-200",
    };

    const paymentStatusLabels: Record<string, string> = {
        unpaid: "Belum Dibayar",
        pending: "Menunggu Pembayaran",
        paid: "Sudah Dibayar",
        failed: "Gagal",
        expired: "Kadaluarsa",
        refund_pending: "Refund Diproses (Manual)",
        refunded: "Dikembalikan (Refunded)",
    };

    // Prepare booking data for receipt
    const bookingForReceipt = {
        id: booking.id,
        midtransOrderId: booking.midtransOrderId,
        date: booking.date.toISOString(),
        startTime: booking.startTime,
        endTime: booking.endTime,
        duration: booking.duration,
        totalPrice: booking.totalPrice,
        paymentStatus: booking.paymentStatus,
        paymentMethod: booking.paymentMethod,
        paidAt: booking.paidAt?.toISOString() || null,
        notes: booking.notes,
        studio: {
            name: booking.studio.name,
            location: booking.studio.location,
            price: booking.studio.price,
        },
        user: {
            name: booking.user.name,
            email: booking.user.email,
            phone: booking.user.phone,
        },
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <Link
                    href="/dashboard/bookings"
                    className="text-gray-400 hover:text-white transition text-sm mb-4 inline-block light:text-slate-500 light:hover:text-slate-800"
                >
                    ← Kembali ke Daftar Booking
                </Link>
                <h1 className="text-3xl font-bold">Detail Booking</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Studio Info */}
                <div className="lg:col-span-1">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden light:bg-white light:border-slate-200 light:shadow-sm">
                        <img
                            src={booking.studio.image}
                            alt={booking.studio.name}
                            className="w-full aspect-video object-cover"
                        />
                        <div className="p-5">
                            <h3 className="text-xl font-bold text-white light:text-slate-900">{booking.studio.name}</h3>
                            <p className="text-gray-400 light:text-slate-500 text-sm flex items-center gap-1 mt-1">
                                <MapPin size={14} />
                                {booking.studio.location}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Booking Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Status Cards */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 light:bg-white light:border-slate-200 light:shadow-sm">
                            <p className="text-gray-400 light:text-slate-500 text-sm mb-2">Status Booking</p>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statusColors[booking.status]}`}>
                                {statusLabels[booking.status]}
                            </span>
                        </div>
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 light:bg-white light:border-slate-200 light:shadow-sm">
                            <p className="text-gray-400 light:text-slate-500 text-sm mb-2">Status Pembayaran</p>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${paymentStatusColors[booking.paymentStatus]}`}>
                                {paymentStatusLabels[booking.paymentStatus]}
                            </span>
                        </div>
                    </div>

                    {/* Booking Information */}
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 light:bg-white light:border-slate-200 light:shadow-sm">
                        <h3 className="font-bold mb-4 text-white light:text-slate-900">Informasi Booking</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm text-white light:text-slate-800">
                            <div>
                                <p className="text-gray-500 light:text-slate-400 mb-1">Tanggal</p>
                                <p className="font-medium flex items-center gap-1">
                                    <Calendar size={14} className="text-indigo-400 light:text-indigo-600" />
                                    {new Date(booking.date).toLocaleDateString("id-ID", {
                                        weekday: "long",
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-500 light:text-slate-400 mb-1">Waktu</p>
                                <p className="font-medium flex items-center gap-1">
                                    <Clock size={14} className="text-indigo-400 light:text-indigo-600" />
                                    {booking.startTime} - {booking.endTime}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-500 light:text-slate-400 mb-1">Durasi</p>
                                <p className="font-medium">{booking.duration} jam</p>
                            </div>
                            <div>
                                <p className="text-gray-500 light:text-slate-400 mb-1">ID Booking</p>
                                <p className="font-medium font-mono text-xs">{booking.id}</p>
                            </div>
                        </div>

                        {booking.midtransOrderId && (
                            <div className="mt-4 pt-4 border-t border-white/10 light:border-slate-100">
                                <p className="text-gray-500 light:text-slate-400 text-sm mb-1">Order ID Midtrans</p>
                                <p className="font-mono text-xs text-indigo-400 light:text-indigo-600">{booking.midtransOrderId}</p>
                            </div>
                        )}

                        {booking.notes && (
                            <div className="mt-4 pt-4 border-t border-white/10 light:border-slate-100">
                                <p className="text-gray-500 light:text-slate-400 text-sm mb-1">Catatan</p>
                                <p className="text-sm text-white light:text-slate-800">{booking.notes}</p>
                            </div>
                        )}
                    </div>

                    {/* Payment Summary */}
                    <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-6 light:bg-indigo-50/50 light:border-indigo-100">
                        <h3 className="font-bold mb-4 flex items-center gap-2 text-white light:text-indigo-950">
                            <CreditCard size={20} className="text-indigo-400 light:text-indigo-600" />
                            Ringkasan Pembayaran
                        </h3>
                        <div className="space-y-2 text-sm text-white light:text-slate-800">
                            <div className="flex justify-between">
                                <span className="text-gray-400 light:text-slate-500">{booking.studio.name}</span>
                                <span>Rp {booking.studio.price.toLocaleString("id-ID")} x {booking.duration} jam</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-indigo-500/20 light:border-indigo-100/70 text-lg font-bold">
                                <span>Total</span>
                                <span className="text-indigo-400 light:text-indigo-600">Rp {booking.totalPrice.toLocaleString("id-ID")}</span>
                            </div>
                        </div>

                        {booking.paymentMethod && (
                            <div className="mt-4 pt-4 border-t border-indigo-500/20 light:border-indigo-100/70 text-sm">
                                <p className="text-gray-400 light:text-slate-500">Metode Pembayaran</p>
                                <p className="font-medium capitalize text-white light:text-slate-800">{booking.paymentMethod.replace(/_/g, " ")}</p>
                            </div>
                        )}

                        {booking.paidAt && (
                            <div className="mt-2 text-sm">
                                <p className="text-gray-400 light:text-slate-500">Dibayar pada</p>
                                <p className="font-medium text-white light:text-slate-800">
                                    {new Date(booking.paidAt).toLocaleString("id-ID")}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Payment Button - for unpaid/pending bookings (auto-syncs status) */}
                    {(booking.paymentStatus === "unpaid" || booking.paymentStatus === "pending") && (
                        <PaymentButton
                            bookingId={booking.id}
                            token={booking.midtransToken}
                        />
                    )}

                    <div className="flex flex-col gap-3">
                        {/* Receipt Button - for paid bookings */}
                        <ReceiptButton booking={bookingForReceipt} />

                        {/* Cancel / Refund Button */}
                        <CancelButton
                            bookingId={booking.id}
                            paymentStatus={booking.paymentStatus}
                            status={booking.status}
                            bookingDate={booking.date.toISOString()}
                            startTime={booking.startTime}
                            totalPrice={booking.totalPrice}
                        />
 
                        {/* Reschedule Button - only for future paid bookings */}
                        {(() => {
                            const bookingTime = new Date(booking.date);
                            const startHour = parseInt(booking.startTime.split(":")[0]);
                            bookingTime.setHours(startHour, 0, 0, 0);
                            
                            const isPaidFutureBooking = booking.paymentStatus === "paid" && 
                                                        booking.status !== "cancelled" && 
                                                        booking.status !== "completed" && 
                                                        bookingTime > new Date();
                            
                            const isRescheduleAvailable = isPaidFutureBooking && booking.rescheduleCount === 0;
                            
                            if (isPaidFutureBooking && booking.rescheduleCount > 0) {
                                return (
                                    <div className="w-full text-center p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-sm text-amber-400 light:bg-amber-50 light:border-amber-100 light:text-amber-700">
                                        Batas reschedule (maksimal 1 kali) telah digunakan.
                                    </div>
                                );
                            }
                            
                            return isRescheduleAvailable && (
                                <RescheduleButton 
                                    booking={{
                                        id: booking.id,
                                        studioId: booking.studioId,
                                        date: booking.date.toISOString(),
                                        startTime: booking.startTime,
                                        endTime: booking.endTime,
                                        duration: booking.duration,
                                        studioName: booking.studio.name,
                                    }}
                                />
                            );
                        })()}
                    </div>
                </div>
            </div>
        </div>
    );
}

