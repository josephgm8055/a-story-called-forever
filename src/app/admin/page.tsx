import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminAuthError, requireAdmin } from "@/lib/auth/require-admin";
import {
  getAdminOverviewStats,
  listAdminAnnouncements,
  listAdminAuditLogs,
  listAdminBlessings,
  listAdminGalleryItems,
  listAdminHouseholds,
} from "@/lib/dal/admin";
import { ensureCanonicalWeddingEvents } from "@/lib/dal/ensureEvents";
import { getPublicSiteSettings, getPublicWeddingEvents } from "@/lib/dal/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  let admin;
  try {
    admin = await requireAdmin(["owner", "editor", "moderator"]);
  } catch (err) {
    if (err instanceof AdminAuthError) {
      if (err.code === "FORBIDDEN") redirect("/admin/login?reason=forbidden");
      if (err.code === "MFA_REQUIRED") redirect("/admin/login?reason=mfa");
      redirect("/admin/login");
    }
    redirect("/admin/login");
  }

  const canManageGuests = admin.role === "owner" || admin.role === "editor";
  const canViewAudit = admin.role === "owner";

  // Self-heal missing Betrothal (Engagement) row so ceremony scoping always has all 3 real events.
  if (canManageGuests) {
    await ensureCanonicalWeddingEvents().catch(() => []);
  }

  const [
    stats,
    settingsRes,
    eventsRes,
    households,
    blessings,
    gallery,
    announcements,
    auditLogs,
  ] = await Promise.all([
    getAdminOverviewStats(admin.role),
    getPublicSiteSettings(),
    getPublicWeddingEvents(),
    canManageGuests ? listAdminHouseholds() : Promise.resolve([]),
    listAdminBlessings(),
    listAdminGalleryItems(),
    listAdminAnnouncements(),
    canViewAudit ? listAdminAuditLogs(100) : Promise.resolve([]),
  ]);

  return (
    <section className="paper-grain min-h-[80svh] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <AdminDashboardClient
          admin={admin}
          stats={stats}
          initialSettings={settingsRes.data}
          events={eventsRes.data}
          households={households}
          blessings={blessings}
          gallery={gallery}
          initialAnnouncements={announcements}
          auditLogs={auditLogs}
        />
      </div>
    </section>
  );
}
