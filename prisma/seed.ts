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

    const customers = [
        {
            email: "budi@example.com",
            name: "Budi Santoso",
            phone: "081234567890",
        },
        {
            email: "siti@example.com",
            name: "Siti Rahayu",
            phone: "082345678901",
        },
        {
            email: "andi@example.com",
            name: "Andi Wijaya",
            phone: "083456789012",
        },
        {
            email: "maya@example.com",
            name: "Maya Putri",
            phone: "084567890123",
        },
        {
            email: "reza@example.com",
            name: "Reza Firmansyah",
            phone: "085678901234",
        },
    ];

    for (const customer of customers) {
        const created = await prisma.user.upsert({
            where: { email: customer.email },
            update: {},
            create: {
                ...customer,
                password: customerPassword,
                role: "user",
            },
        });
        console.log("✅ Created customer:", created.email);
    }

    // Create sample studios
    const studios = [
        {
            name: "NEO KINANTI",
            location: "North Wing",
            description: "Studio dance modern dengan fasilitas lengkap, lantai kayu premium, dan sound system profesional.",
            image: "/Lookup.jpg",
            price: 150000,
            capacity: 20,
        },
        {
            name: "VOID WIDYA",
            location: "South Terrace",
            description: "Studio musik dengan peredam suara berkualitas tinggi, cocok untuk latihan band dan rekaman.",
            image: "/Lookup.jpg",
            price: 200000,
            capacity: 10,
        },
        {
            name: "AURORA SPACE",
            location: "East Building",
            description: "Creative hub untuk photography dan videography dengan lighting equipment lengkap.",
            image: "/Lookup.jpg",
            price: 250000,
            capacity: 15,
        },
    ];

    for (const studio of studios) {
        const created = await prisma.studio.upsert({
            where: { id: studio.name.toLowerCase().replace(/\s/g, "-") },
            update: studio,
            create: studio,
        });
        console.log("✅ Created studio:", created.name);
    }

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
