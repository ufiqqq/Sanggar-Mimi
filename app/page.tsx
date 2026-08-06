import prisma from "@/lib/db";
import {
  AnimatedBackground,
  Navbar,
  Footer,
  HeroSection,
  StudiosSection,
  PromoSection,
  PromoBanner
} from './components';

async function getActiveStudios() {
  return prisma.studio.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });
}

async function getValidPromos() {
  const activePromos = await prisma.promo.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" }
  });

  const now = new Date();
  return activePromos.filter(promo => {
    let validUntilEnd = null;
    if (promo.validUntil) {
      validUntilEnd = new Date(promo.validUntil);
      validUntilEnd.setHours(23, 59, 59, 999);
    }
    if (validUntilEnd && validUntilEnd < now) return false;
    if (promo.maxUses !== null && promo.currentUses >= promo.maxUses) return false;
    return true;
  });
}

export default async function CreativeLanding() {
  const studios = await getActiveStudios();
  const validPromos = await getValidPromos();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-indigo-500 overflow-x-hidden">
      {/* Animated Background Orbs */}
      <AnimatedBackground />

      {/* Floating Navigation */}
      <Navbar />

      {/* Promo Announcement Banner */}
      <PromoBanner promos={validPromos} />

      {/* Hero Section */}
      <HeroSection />

      {/* Active Promos Section */}
      {validPromos.length > 0 && <PromoSection promos={validPromos} />}

      {/* Studios Showcase - Data from Database */}
      <StudiosSection studios={studios} />

      {/* Footer */}
      <Footer />
    </div>
  );
}