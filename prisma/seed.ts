import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    // Delete all existing bookings first
    await prisma.booking.deleteMany({});
    console.log("🗑️  Deleted all existing bookings");

    // Create admin user
    const hashedPassword = await hash("admin123", 12);

    const admin = await prisma.user.upsert({
        where: { email: "admin@sanggarmimi.com" },
        update: {},
        create: {
            email: "admin@sanggarmimi.com",
            name: "Admin Sanggar Mimi",
            password: hashedPassword,
            role: "admin",
        },
    });

    console.log("✅ Created admin user:", admin.email);

    // Create owner user
    const ownerPassword = await hash("owner123", 12);
    const owner = await prisma.user.upsert({
        where: { email: "owner@sanggarmimi.com" },
        update: {
            password: ownerPassword,
        },
        create: {
            email: "owner@sanggarmimi.com",
            name: "Owner Sanggar Mimi",
            password: ownerPassword,
            role: "owner",
        },
    });

    console.log("✅ Created owner user:", owner.email);

    // Create sample customers (penyewa)
    const customerPassword = await hash("user123", 12);

    const customersData = [
        { email: "budi@example.com", name: "Budi Santoso", phone: "081234567890" },
        { email: "siti@example.com", name: "Siti Rahayu", phone: "082345678901" },
        { email: "andi@example.com", name: "Andi Wijaya", phone: "083456789012" },
        { email: "maya@example.com", name: "Maya Putri", phone: "084567890123" },
        { email: "reza@example.com", name: "Reza Firmansyah", phone: "085678901234" },
    ];

    const customerIds: string[] = [];

    for (const customer of customersData) {
        const created = await prisma.user.upsert({
            where: { email: customer.email },
            update: {},
            create: {
                ...customer,
                password: customerPassword,
                role: "user",
            },
        });
        customerIds.push(created.id);
        console.log("✅ Created customer:", created.email);
    }

    // Create sample studios
    const studiosData = [
        {
            id: "neo-kinanti",
            name: "NEO KINANTI",
            location: "North Wing",
            description: "Studio dance modern dengan fasilitas lengkap, lantai kayu premium, dan sound system profesional.",
            image: "/Lookup.jpg",
            price: 150000,
            capacity: 20,
        },
        {
            id: "void-widya",
            name: "VOID WIDYA",
            location: "South Terrace",
            description: "Studio musik dengan peredam suara berkualitas tinggi, cocok untuk latihan band dan rekaman.",
            image: "/Lookup.jpg",
            price: 200000,
            capacity: 10,
        },
        {
            id: "aurora-space",
            name: "AURORA SPACE",
            location: "East Building",
            description: "Creative hub untuk photography dan videography dengan lighting equipment lengkap.",
            image: "/Lookup.jpg",
            price: 250000,
            capacity: 15,
        },
    ];

    const createdStudios = [];
    for (const studio of studiosData) {
        const created = await prisma.studio.upsert({
            where: { id: studio.id },
            update: studio,
            create: studio,
        });
        createdStudios.push(created);
        console.log("✅ Created studio:", created.name);
    }

    // Sample Dummy Bookings across different months in 2026 for Skripsi
    const paymentMethods = ["bank_transfer", "gopay", "shopeepay", "qris"];
    const dummyBookings = [
        // Jan 2026
        { month: 0, day: 10, startTime: "09:00", endTime: "11:00", duration: 2, studioIdx: 0, customerIdx: 0, status: "completed", paymentStatus: "paid", method: "gopay" },
        { month: 0, day: 15, startTime: "13:00", endTime: "16:00", duration: 3, studioIdx: 1, customerIdx: 1, status: "completed", paymentStatus: "paid", method: "bank_transfer" },
        { month: 0, day: 22, startTime: "18:00", endTime: "20:00", duration: 2, studioIdx: 2, customerIdx: 2, status: "completed", paymentStatus: "paid", method: "qris" },

        // Feb 2026
        { month: 1, day: 5, startTime: "10:00", endTime: "12:00", duration: 2, studioIdx: 0, customerIdx: 3, status: "completed", paymentStatus: "paid", method: "bank_transfer" },
        { month: 1, day: 14, startTime: "14:00", endTime: "17:00", duration: 3, studioIdx: 2, customerIdx: 4, status: "completed", paymentStatus: "paid", method: "shopeepay" },
        { month: 1, day: 20, startTime: "19:00", endTime: "21:00", duration: 2, studioIdx: 1, customerIdx: 0, status: "completed", paymentStatus: "paid", method: "gopay" },

        // Mar 2026
        { month: 2, day: 3, startTime: "09:00", endTime: "12:00", duration: 3, studioIdx: 1, customerIdx: 1, status: "completed", paymentStatus: "paid", method: "bank_transfer" },
        { month: 2, day: 12, startTime: "13:00", endTime: "15:00", duration: 2, studioIdx: 0, customerIdx: 2, status: "completed", paymentStatus: "paid", method: "qris" },
        { month: 2, day: 25, startTime: "16:00", endTime: "19:00", duration: 3, studioIdx: 2, customerIdx: 3, status: "completed", paymentStatus: "paid", method: "gopay" },

        // Apr 2026
        { month: 3, day: 8, startTime: "10:00", endTime: "13:00", duration: 3, studioIdx: 2, customerIdx: 4, status: "completed", paymentStatus: "paid", method: "bank_transfer" },
        { month: 3, day: 18, startTime: "14:00", endTime: "16:00", duration: 2, studioIdx: 1, customerIdx: 0, status: "completed", paymentStatus: "paid", method: "shopeepay" },

        // May 2026
        { month: 4, day: 2, startTime: "09:00", endTime: "11:00", duration: 2, studioIdx: 0, customerIdx: 1, status: "completed", paymentStatus: "paid", method: "gopay" },
        { month: 4, day: 14, startTime: "12:00", endTime: "15:00", duration: 3, studioIdx: 1, customerIdx: 2, status: "completed", paymentStatus: "paid", method: "qris" },
        { month: 4, day: 28, startTime: "16:00", endTime: "18:00", duration: 2, studioIdx: 2, customerIdx: 3, status: "completed", paymentStatus: "paid", method: "bank_transfer" },

        // Jun 2026
        { month: 5, day: 6, startTime: "10:00", endTime: "13:00", duration: 3, studioIdx: 0, customerIdx: 4, status: "completed", paymentStatus: "paid", method: "bank_transfer" },
        { month: 5, day: 17, startTime: "14:00", endTime: "17:00", duration: 3, studioIdx: 2, customerIdx: 0, status: "completed", paymentStatus: "paid", method: "gopay" },
        { month: 5, day: 24, startTime: "18:00", endTime: "20:00", duration: 2, studioIdx: 1, customerIdx: 1, status: "completed", paymentStatus: "paid", method: "shopeepay" },

        // Jul 2026 (Bulan Ini)
        { month: 6, day: 2, startTime: "09:00", endTime: "12:00", duration: 3, studioIdx: 0, customerIdx: 2, status: "completed", paymentStatus: "paid", method: "gopay" },
        { month: 6, day: 10, startTime: "13:00", endTime: "15:00", duration: 2, studioIdx: 1, customerIdx: 3, status: "confirmed", paymentStatus: "paid", method: "bank_transfer" },
        { month: 6, day: 18, startTime: "16:00", endTime: "19:00", duration: 3, studioIdx: 2, customerIdx: 4, status: "pending", paymentStatus: "pending", method: null },
        { month: 6, day: 21, startTime: "10:00", endTime: "12:00", duration: 2, studioIdx: 0, customerIdx: 0, status: "cancelled", paymentStatus: "failed", method: null },
    ];

    let bookingCount = 0;
    for (const b of dummyBookings) {
        const studio = createdStudios[b.studioIdx];
        const userId = customerIds[b.customerIdx];
        const dateObj = new Date(2026, b.month, b.day, 12, 0, 0);
        const totalPrice = studio.price * b.duration;
        const paidAt = b.paymentStatus === "paid" ? dateObj : null;
        const orderId = `SKRIPSI-ORDER-${20260000 + bookingCount + 1}`;

        await prisma.booking.create({
            data: {
                userId,
                studioId: studio.id,
                date: dateObj,
                startTime: b.startTime,
                endTime: b.endTime,
                duration: b.duration,
                totalPrice,
                status: b.status,
                paymentStatus: b.paymentStatus,
                paymentMethod: b.method,
                midtransOrderId: orderId,
                paidAt,
                notes: "Pemesanan dummy untuk pengujian sistem skripsi",
            },
        });
        bookingCount++;
    }

    console.log(`✅ Successfully seeded ${bookingCount} dummy bookings across Jan - Jul 2026!`);

    console.log("\n🎉 Seed completed!");
    console.log("\n Demo Accounts:");
    console.log("┌─────────────────────────────────────────────────┐");
    console.log("│  ADMIN                                          │");
    console.log("│  📧 Email: admin@sanggarmimi.com                │");
    console.log("│  🔑 Password: admin123                          │");
    console.log("├─────────────────────────────────────────────────┤");
    console.log("│  OWNER                                          │");
    console.log("│  📧 Email: owner@sanggarmimi.com                │");
    console.log("│  🔑 Password: owner123                          │");
    console.log("├─────────────────────────────────────────────────┤");
    console.log("│  CUSTOMERS (All password: user123)              │");
    console.log("│  📧 budi@example.com                            │");
    console.log("│  📧 siti@example.com                            │");
    console.log("│  📧 andi@example.com                            │");
    console.log("│  📧 maya@example.com                            │");
    console.log("│  📧 reza@example.com                            │");
    console.log("└─────────────────────────────────────────────────┘");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

