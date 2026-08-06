import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import Script from "next/script";
import DashboardSidebar from "../components/dashboard/DashboardSidebar";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session) {
        redirect("/login");
    }

    // Redirect admin to admin dashboard
    if (session.user.role === "admin") {
        redirect("/admin");
    }

    // Midtrans Snap URL (sandbox atau production)
    const midtransSnapUrl = process.env.MIDTRANS_IS_PRODUCTION === "true"
        ? "https://app.midtrans.com/snap/snap.js"
        : "https://app.sandbox.midtrans.com/snap/snap.js";

    return (
        <SessionProvider session={session}>
            {/* Midtrans Snap Script */}
            <Script
                src={midtransSnapUrl}
                data-client-key={process.env.MIDTRANS_CLIENT_KEY}
                strategy="lazyOnload"
            />

            <div className="min-h-screen bg-background text-foreground flex">
                <DashboardSidebar user={session.user} />
                <main className="flex-1 p-6 lg:p-8 overflow-auto">
                    {children}
                </main>
            </div>
        </SessionProvider>
    );
}
