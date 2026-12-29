"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AdminLoginForm({
  configured,
  nextPath = "/admin",
  initialMessage,
}: {
  configured: boolean;
  nextPath?: string;
  initialMessage?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaChallenge, setMfaChallenge] = useState<{
    factorId: string;
    challengeId: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialMessage ?? null);

  const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) return;
    setSubmitting(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr) {
        setError("Invalid email or password.");
        return;
      }

      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = factors?.totp?.[0];
        if (totp) {
          const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({
            factorId: totp.id,
          });
          if (chErr || !challenge) {
            setError("Unable to start two-factor verification.");
            return;
          }
          setMfaChallenge({ factorId: totp.id, challengeId: challenge.id });
          return;
        }
      }

      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Authentication service could not be reached.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setSubmitting(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId: mfaChallenge.factorId,
        challengeId: mfaChallenge.challengeId,
        code: mfaCode.trim(),
      });
      if (verifyErr) {
        setError("That verification code was incorrect or expired.");
        return;
      }
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Unable to verify two-factor code.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!configured) {
    return (
      <Card tone="ivory" className="mx-auto max-w-lg border-gold/35 text-center">
        <Lock className="mx-auto mb-3 h-7 w-7 text-gold-ink" strokeWidth={1.4} />
        <Badge tone="gold" className="mb-3">
          Setup Required
        </Badge>
        <h2 className="font-serif text-3xl text-obsidian">Supabase Not Connected</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          To enable family administration, configure{" "}
          <code className="break-all rounded bg-beige px-1.5 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_URL
          </code>
          ,{" "}
          <code className="break-all rounded bg-beige px-1.5 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
          </code>
          , and server-only{" "}
          <code className="break-all rounded bg-beige px-1.5 py-0.5 text-xs">
            SUPABASE_SERVICE_ROLE_KEY
          </code>{" "}
          in your runtime environment, apply the SQL migrations under{" "}
          <code className="break-all rounded bg-beige px-1.5 py-0.5 text-xs">
            supabase/migrations/
          </code>
          , and add your user UUID to{" "}
          <code className="break-all rounded bg-beige px-1.5 py-0.5 text-xs">
            admin_users
          </code>
          .
        </p>
      </Card>
    );
  }

  return (
    <Card tone="ivory" className="mx-auto max-w-md border-gold/35">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        {mfaChallenge ? (
          <ShieldCheck className="h-7 w-7 text-olive" strokeWidth={1.4} />
        ) : (
          <Lock className="h-7 w-7 text-gold-ink" strokeWidth={1.4} />
        )}
        <h2 className="font-serif text-3xl text-obsidian">
          {mfaChallenge ? "Two-Factor Check" : "Family Admin Sign-In"}
        </h2>
        <p className="text-xs text-ink-muted">
          {mfaChallenge
            ? "Enter the 6-digit code from your authenticator app."
            : "Invite-only access for authorised owners, editors, and moderators."}
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-[var(--radius-editorial)] border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      {mfaChallenge ? (
        <form onSubmit={handleVerifyMfa} className="space-y-4">
          <Input
            id="admin-mfa-code"
            label="Authenticator Code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={mfaCode}
            onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
          />
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={submitting}
          >
            Verify &amp; Enter Dashboard
          </Button>
        </form>
      ) : (
        <form onSubmit={handlePasswordSignIn} className="space-y-4">
          <Input
            id="admin-email"
            type="email"
            label="Email Address"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
          />
          <Input
            id="admin-password"
            type="password"
            label="Password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={submitting}
          >
            Sign In
          </Button>
        </form>
      )}
    </Card>
  );
}
