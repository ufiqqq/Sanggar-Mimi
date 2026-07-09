"use client";
import { useState, useRef } from "react";
import { X, Printer, Download, CheckCircle, Building, Calendar, Clock, CreditCard, User, Hash } from "lucide-react";

interface ReceiptModalProps {
    isOpen: boolean;
    onClose: () => void;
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

export default function ReceiptModal({ isOpen, onClose, booking }: ReceiptModalProps) {
    const [isDownloading, setIsDownloading] = useState(false);
    const receiptRef = useRef<HTMLDivElement>(null);

    if (!isOpen) return null;

    const handlePrint = () => {
        const printContent = receiptRef.current;
        if (!printContent) return;

        const printWindow = window.open("", "_blank");
        if (!printWindow) return;

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Resi Pembayaran - ${booking.midtransOrderId || booking.id}</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { 
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        padding: 40px;
                        background: white;
                        color: #1a1a1a;
                    }
                    .receipt {
                        max-width: 400px;
                        margin: 0 auto;
                        border: 2px solid #e5e7eb;
                        border-radius: 12px;
                        padding: 30px;
                    }
                    .header {
                        text-align: center;
                        padding-bottom: 20px;
                        border-bottom: 2px dashed #e5e7eb;
                        margin-bottom: 20px;
                    }
                    .logo {
                        font-size: 24px;
                        font-weight: bold;
                        background: linear-gradient(135deg, #6366f1, #8b5cf6);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        margin-bottom: 8px;
                    }
                    .status {
                        display: inline-block;
                        padding: 6px 16px;
                        background: #10b981;
                        color: white;
                        border-radius: 20px;
                        font-size: 12px;
                        font-weight: 600;
                    }
                    .section {
                        margin-bottom: 20px;
                    }
                    .section-title {
                        font-size: 12px;
                        color: #6b7280;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                        margin-bottom: 10px;
                    }
                    .info-row {
                        display: flex;
                        justify-content: space-between;
                        padding: 8px 0;
                        font-size: 14px;
                    }
                    .info-label { color: #6b7280; }
                    .info-value { font-weight: 500; text-align: right; }
                    .divider {
                        border-top: 2px dashed #e5e7eb;
                        margin: 20px 0;
                    }
                    .total-row {
                        display: flex;
                        justify-content: space-between;
                        padding: 12px 0;
                        font-size: 18px;
                        font-weight: bold;
                    }
                    .total-value { color: #6366f1; }
                    .footer {
                        text-align: center;
                        padding-top: 20px;
                        border-top: 2px dashed #e5e7eb;
                        color: #9ca3af;
                        font-size: 12px;
                    }
                    @media print {
                        body { padding: 20px; }
                        .receipt { border: none; }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <div class="logo">Sanggar Mimi Studio</div>
                        <p style="color: #6b7280; font-size: 14px; margin-bottom: 12px;">Resi Pembayaran</p>
                        <span class="status">LUNAS</span>
                    </div>
                    
                    <div class="section">
                        <div class="section-title">Informasi Transaksi</div>
                        <div class="info-row">
                            <span class="info-label">No. Order</span>
                            <span class="info-value">${booking.midtransOrderId || booking.id}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Tanggal Bayar</span>
                            <span class="info-value">${booking.paidAt ? new Date(booking.paidAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-"}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Metode Pembayaran</span>
                            <span class="info-value" style="text-transform: capitalize;">${(booking.paymentMethod || "-").replace(/_/g, " ")}</span>
                        </div>
                    </div>
                    
                    <div class="section">
                        <div class="section-title">Detail Booking</div>
                        <div class="info-row">
                            <span class="info-label">Studio</span>
                            <span class="info-value">${booking.studio.name}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Lokasi</span>
                            <span class="info-value">${booking.studio.location}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Tanggal Sewa</span>
                            <span class="info-value">${new Date(booking.date).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Waktu</span>
                            <span class="info-value">${booking.startTime} - ${booking.endTime}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Durasi</span>
                            <span class="info-value">${booking.duration} jam</span>
                        </div>
                    </div>
                    
                    <div class="section">
                        <div class="section-title">Pelanggan</div>
                        <div class="info-row">
                            <span class="info-label">Nama</span>
                            <span class="info-value">${booking.user.name || "-"}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Email</span>
                            <span class="info-value">${booking.user.email}</span>
                        </div>
                        ${booking.user.phone ? `
                        <div class="info-row">
                            <span class="info-label">Telepon</span>
                            <span class="info-value">${booking.user.phone}</span>
                        </div>
                        ` : ""}
                    </div>
                    
                    <div class="divider"></div>
                    
                    <div class="info-row">
                        <span class="info-label">Harga per Jam</span>
                        <span class="info-value">Rp ${booking.studio.price.toLocaleString("id-ID")}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Durasi</span>
                        <span class="info-value">x ${booking.duration} jam</span>
                    </div>
                    
                    <div class="divider"></div>
                    
                    <div class="total-row">
                        <span>Total Dibayar</span>
                        <span class="total-value">Rp ${booking.totalPrice.toLocaleString("id-ID")}</span>
                    </div>
                    
                    <div class="footer">
                        <p>Terima kasih telah menggunakan layanan kami</p>
                        <p style="margin-top: 8px;">Dicetak pada ${new Date().toLocaleString("id-ID")}</p>
                    </div>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    };

    const handleDownload = async () => {
        setIsDownloading(true);

        // Create a downloadable HTML file
        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Resi Pembayaran - ${booking.midtransOrderId || booking.id}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            background: #f8fafc;
            color: #1a1a1a;
        }
        .receipt {
            max-width: 420px;
            margin: 0 auto;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 16px;
            padding: 32px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .header {
            text-align: center;
            padding-bottom: 24px;
            border-bottom: 2px dashed #e5e7eb;
            margin-bottom: 24px;
        }
        .logo {
            font-size: 28px;
            font-weight: bold;
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: 8px;
        }
        .status {
            display: inline-block;
            padding: 8px 20px;
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            border-radius: 24px;
            font-size: 13px;
            font-weight: 600;
            letter-spacing: 0.5px;
        }
        .section {
            margin-bottom: 24px;
        }
        .section-title {
            font-size: 11px;
            color: #9ca3af;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            margin-bottom: 12px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 14px;
            border-bottom: 1px solid #f3f4f6;
        }
        .info-row:last-child { border-bottom: none; }
        .info-label { color: #6b7280; }
        .info-value { font-weight: 500; text-align: right; max-width: 60%; }
        .divider {
            border-top: 2px dashed #e5e7eb;
            margin: 24px 0;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            padding: 16px 0;
            font-size: 20px;
            font-weight: bold;
        }
        .total-value { color: #6366f1; }
        .footer {
            text-align: center;
            padding-top: 24px;
            border-top: 2px dashed #e5e7eb;
            color: #9ca3af;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="receipt">
        <div class="header">
            <div class="logo">Sanggar Mimi Studio</div>
            <p style="color: #6b7280; font-size: 14px; margin-bottom: 16px;">Resi Pembayaran</p>
            <span class="status">✓ LUNAS</span>
        </div>
        
        <div class="section">
            <div class="section-title">Informasi Transaksi</div>
            <div class="info-row">
                <span class="info-label">No. Order</span>
                <span class="info-value" style="font-family: monospace; font-size: 12px;">${booking.midtransOrderId || booking.id}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Tanggal Bayar</span>
                <span class="info-value">${booking.paidAt ? new Date(booking.paidAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-"}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Metode Pembayaran</span>
                <span class="info-value" style="text-transform: capitalize;">${(booking.paymentMethod || "-").replace(/_/g, " ")}</span>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">Detail Booking</div>
            <div class="info-row">
                <span class="info-label">Studio</span>
                <span class="info-value">${booking.studio.name}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Lokasi</span>
                <span class="info-value">${booking.studio.location}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Tanggal Sewa</span>
                <span class="info-value">${new Date(booking.date).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Waktu</span>
                <span class="info-value">${booking.startTime} - ${booking.endTime} WIB</span>
            </div>
            <div class="info-row">
                <span class="info-label">Durasi</span>
                <span class="info-value">${booking.duration} jam</span>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">Pelanggan</div>
            <div class="info-row">
                <span class="info-label">Nama</span>
                <span class="info-value">${booking.user.name || "-"}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Email</span>
                <span class="info-value">${booking.user.email}</span>
            </div>
            ${booking.user.phone ? `
            <div class="info-row">
                <span class="info-label">Telepon</span>
                <span class="info-value">${booking.user.phone}</span>
            </div>
            ` : ""}
        </div>
        
        <div class="divider"></div>
        
        <div class="info-row">
            <span class="info-label">Harga per Jam</span>
            <span class="info-value">Rp ${booking.studio.price.toLocaleString("id-ID")}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Durasi</span>
            <span class="info-value">× ${booking.duration} jam</span>
        </div>
        
        <div class="divider"></div>
        
        <div class="total-row">
            <span>Total Dibayar</span>
            <span class="total-value">Rp ${booking.totalPrice.toLocaleString("id-ID")}</span>
        </div>
        
        <div class="footer">
            <p>Terima kasih telah menggunakan layanan kami</p>
            <p style="margin-top: 8px; font-size: 11px;">Dokumen ini sah tanpa tanda tangan</p>
            <p style="margin-top: 8px;">Diunduh pada ${new Date().toLocaleString("id-ID")}</p>
        </div>
    </div>
</body>
</html>
        `;

        const blob = new Blob([htmlContent], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Resi-${booking.midtransOrderId || booking.id}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setIsDownloading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-linear-to-b from-gray-900 to-gray-950 border border-white/10 rounded-2xl w-full max-w-md max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-white/10">
                    <h3 className="text-xl font-bold">Resi Pembayaran</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-xl transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div ref={receiptRef} className="p-5 overflow-y-auto max-h-[60vh]">
                    {/* Status Badge */}
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full text-green-400">
                            <CheckCircle size={18} />
                            <span className="font-semibold">Pembayaran Berhasil</span>
                        </div>
                    </div>

                    {/* Transaction Info */}
                    <div className="bg-white/5 rounded-xl p-4 mb-4">
                        <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider mb-3">
                            <Hash size={14} />
                            Informasi Transaksi
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">No. Order</span>
                                <span className="font-mono text-xs">{booking.midtransOrderId || booking.id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Tanggal Bayar</span>
                                <span>{booking.paidAt ? new Date(booking.paidAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Metode</span>
                                <span className="capitalize">{(booking.paymentMethod || "-").replace(/_/g, " ")}</span>
                            </div>
                        </div>
                    </div>

                    {/* Studio Info */}
                    <div className="bg-white/5 rounded-xl p-4 mb-4">
                        <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider mb-3">
                            <Building size={14} />
                            Detail Booking
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Studio</span>
                                <span className="font-medium">{booking.studio.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Lokasi</span>
                                <span>{booking.studio.location}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Tanggal</span>
                                <span>{new Date(booking.date).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Waktu</span>
                                <span>{booking.startTime} - {booking.endTime}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Durasi</span>
                                <span>{booking.duration} jam</span>
                            </div>
                        </div>
                    </div>

                    {/* Customer Info */}
                    <div className="bg-white/5 rounded-xl p-4 mb-4">
                        <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider mb-3">
                            <User size={14} />
                            Pelanggan
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Nama</span>
                                <span>{booking.user.name || "-"}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Email</span>
                                <span className="text-xs">{booking.user.email}</span>
                            </div>
                            {booking.user.phone && (
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Telepon</span>
                                    <span>{booking.user.phone}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Payment Summary */}
                    <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-indigo-400 text-xs uppercase tracking-wider mb-3">
                            <CreditCard size={14} />
                            Ringkasan Pembayaran
                        </div>
                        <div className="space-y-2 text-sm mb-3">
                            <div className="flex justify-between">
                                <span className="text-gray-400">{booking.studio.name}</span>
                                <span>Rp {booking.studio.price.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Durasi</span>
                                <span>× {booking.duration} jam</span>
                            </div>
                        </div>
                        <div className="border-t border-indigo-500/20 pt-3 flex justify-between text-lg font-bold">
                            <span>Total</span>
                            <span className="text-indigo-400">Rp {booking.totalPrice.toLocaleString("id-ID")}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="p-5 border-t border-white/10 flex gap-3">
                    <button
                        onClick={handlePrint}
                        className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl font-medium transition"
                    >
                        <Printer size={18} />
                        Cetak
                    </button>
                    <button
                        onClick={handleDownload}
                        disabled={isDownloading}
                        className="flex-1 flex items-center justify-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-3 rounded-xl font-medium transition disabled:opacity-50"
                    >
                        <Download size={18} />
                        {isDownloading ? "Mengunduh..." : "Unduh"}
                    </button>
                </div>
            </div>
        </div>
    );
}
