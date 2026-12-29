import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { SectionHeading } from "@/components/ui";
import { isSupabaseConfigured } from "@/config/env";
import { getCurrentAdmin } from "@/lib/auth/require-admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign-In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reason?: string }>;
}) {
  const configured = isSupabaseConfigured();
  const query = await searchParams;

  if (configured) {
    const existing = await getCurrentAdmin();
    if (existing) {
      redirect("/admin");
    }
  }

  const initialMessage =
    query.reason === "forbidden"
      ? "Your signed-in account is not on the administrator allowlist."
      : query.reason === "mfa"
        ? "Two-factor authentication (TOTP) is required to access the dashboard."
        : undefined;

  return (
    <section className="paper-grain flex min-h-[75svh] flex-col items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full max-w-2xl space-y-8">
        <SectionHeading
          as="h1"
          eyebrow="Protected Area"
          title="Wedding Administration"
          description="Manage guest households, private invitation links, RSVPs, blessing moderation, and announcements."
        />
        <AdminLoginForm
          configured={configured}
          nextPath={query.next}
          initialMessage={initialMessage}
        />
      </div>
    </section>
  );
}
