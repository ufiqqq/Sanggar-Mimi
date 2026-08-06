# SANGGAR MIMI - Creative Studio Rental

![Sanggar Mimi Logo](./public/favicon.png)

Platform sewa studio kreatif untuk dance, musik, dan fotografi.

🌐 **[Live Demo](https://artsync.vercel.app)**

## 📊 Flowchart Sistem

![Flowchart SANGGAR MIMI](./public/flowchart.png)

## 🚀 Fitur Utama

### 🏠 Landing Page
- Modern landing page dengan animated background
- Daftar studio dari database
- Halaman detail studio publik
- Responsive design

### 🔐 Authentication
- Login dengan email/password
- Registrasi user baru
- Role-based access (Admin & Customer)
- Session management dengan NextAuth.js

### 👤 Dashboard Penyewa (Customer)
- Overview statistik booking
- Daftar booking dengan detail lengkap
- Cari dan booking studio
- Pilih tanggal, waktu mulai, dan waktu selesai
- Cek ketersediaan slot waktu (slot yang sudah dibooking ditampilkan)
- Pembayaran dengan Midtrans (GoPay, Bank Transfer, dll)
- Auto-sync status pembayaran
- Cetak/download struk pembayaran
- Edit profil

### 👨‍💼 Dashboard Admin
- Overview statistik (total studio, kapasitas, rata-rata harga)
- CRUD studio (Create, Read, Update, Delete)
- Kelola fasilitas studio (dengan icon picker)
- Kelola semua booking (konfirmasi/batalkan)
- **Halaman Keuangan**:
  - Total pendapatan keseluruhan
  - Pendapatan bulan ini vs bulan lalu
  - Grafik pendapatan bulanan
  - Breakdown pendapatan per studio
  - Transaksi terbaru
  - Download laporan bulanan (CSV)

### 💳 Payment Gateway (Midtrans)
- Integrasi Midtrans Snap
- Webhook notification handler
- Status sync otomatis setelah pembayaran
- Multiple payment methods (GoPay, Bank Transfer, QRIS, dll)

---

## 📦 Tech Stack

| Kategori | Teknologi |
|----------|-----------|
| **Framework** | Next.js 14 (App Router) |
| **Database** | MySQL + Prisma ORM |
| **Authentication** | NextAuth.js v5 |
| **Payment** | Midtrans Snap & Core API |
| **Styling** | Tailwind CSS |
| **Animation** | Framer Motion |
| **Icons** | Lucide React |
| **Language** | TypeScript |

---

## 🛠️ Instalasi & Setup

### 1. Buka Direktori Project

```bash
cd "Sanggar Mimi Fix"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Salin file `.env.example` menjadi `.env.local` di root project:

```bash
cp .env.example .env.local
```

Kemudian, buka file `.env.local` dan sesuaikan nilainya:

```env
# Database Configuration
DATABASE_URL="mysql://username:password@localhost:3306/sanggar_mimi_db"

# NextAuth Configuration
NEXTAUTH_SECRET="your_nextauth_secret_key_min_32_characters"
NEXTAUTH_URL="http://localhost:3000"

# Midtrans Configuration (Sandbox untuk development)
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_SERVER_KEY="your_midtrans_server_key"
MIDTRANS_CLIENT_KEY="your_midtrans_client_key"
```

### 4. Setup Database

```bash
# Push schema ke database
npx prisma db push

# Generate Prisma client
npx prisma generate
```

### 5. Seed Database

```bash
npm run db:seed
```

### 6. Run Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## 👤 Demo Accounts

### Admin
| Field | Value |
|-------|-------|
| Email | `admin@sanggarmimi.com` |
| Password | `admin123` |

### Owner
| Field | Value |
|-------|-------|
| Email | `owner@sanggarmimi.com` |
| Password | `owner123` |

### Customers (Password: `user123`)
- `budi@example.com`
- `siti@example.com`
- `andi@example.com`
- `maya@example.com`
- `reza@example.com`
- `dhanyr0@gmail.com`
---

## 💳 Setup Midtrans

### 1. Daftar Midtrans Sandbox
- Kunjungi [https://dashboard.sandbox.midtrans.com](https://dashboard.sandbox.midtrans.com)
- Buat akun atau login

### 2. Dapatkan API Keys
- Masuk ke **Settings > Access Keys**
- Copy **Server Key** dan **Client Key**
- Paste ke file `.env.local`

### 3. Setup Webhook (Production)
- Masuk ke **Settings > Configuration**
- Set **Payment Notification URL** ke:
  ```
  https://your-domain.com/api/webhooks/midtrans
  ```

### 4. Test Payment
- Gunakan test credentials dari [Midtrans Simulator](https://simulator.sandbox.midtrans.com/)

---

## 📁 Struktur Project

```
SANGGAR-MIMI-FIX/
├── app/
│   ├── admin/                 # Admin dashboard
│   │   ├── bookings/          # Kelola booking
│   │   ├── finance/           # Laporan keuangan
│   │   └── studios/           # Kelola studio
│   ├── api/                   # API routes
│   │   ├── admin/finance/     # API keuangan
│   │   ├── auth/              # Auth endpoints
│   │   ├── bookings/          # Booking CRUD
│   │   ├── studios/           # Studio CRUD
│   │   └── webhooks/          # Midtrans webhook
│   ├── components/            # React components
│   │   ├── admin/             # Admin components
│   │   ├── dashboard/         # Dashboard components
│   │   ├── layout/            # Navbar, Footer
│   │   └── sections/          # Landing sections
│   ├── dashboard/             # User dashboard
│   │   ├── bookings/          # Booking list & detail
│   │   ├── profile/           # User profile
│   │   └── studios/           # Browse & book studios
│   ├── login/                 # Login page
│   ├── register/              # Register page
│   ├── studios/               # Public studio detail
│   └── page.tsx               # Landing page
├── lib/
│   ├── auth.ts                # NextAuth config
│   ├── db.ts                  # Prisma client
│   └── midtrans.ts            # Midtrans config
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Database seeder
├── public/
│   ├── favicon.png            # App icon
│   └── flowchart.png          # System flowchart
└── types/
    └── next-auth.d.ts         # Type declarations
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed database |
| `npx prisma studio` | Open Prisma Studio GUI |

---

## 🔄 Alur Sistem

### Customer Flow
1. **Landing Page** → Lihat daftar studio
2. **Register/Login** → Autentikasi
3. **Dashboard** → Lihat statistik & booking
4. **Browse Studios** → Pilih studio
5. **Booking Form** → Pilih tanggal & waktu
6. **Payment** → Bayar via Midtrans
7. **Confirmation** → Status terupdate otomatis
8. **Receipt** → Cetak/download struk

### Admin Flow
1. **Login** → Masuk sebagai admin
2. **Dashboard** → Lihat overview
3. **Kelola Studio** → CRUD studio & fasilitas
4. **Kelola Booking** → Konfirmasi/batalkan
5. **Keuangan** → Lihat laporan & download CSV

---

## 📝 License

MIT License - Feel free to use this project for learning or commercial purposes.

---

**Built with ❤️ using Next.js & Midtrans**
