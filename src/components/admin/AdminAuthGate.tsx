import { useEffect, useState, type ReactNode } from "react";
import { ShieldCheck, Lock, KeyRound, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  signInAdmin,
  verifyAdminAccess,
  verifyRecoveryCode,
  generateRecoveryCodes,
} from "@/lib/admin.functions";

interface AdminAuthGateProps {
  children: (ctx: { email: string; onSignOut: () => Promise<void> }) => ReactNode;
}

type AuthStage = "loading" | "login" | "mfa_enroll" | "mfa_verify" | "unauthorized" | "ready";

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const [stage, setStage] = useState<AuthStage>("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // MFA state
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState("");
  const [newRecoveryCodes, setNewRecoveryCodes] = useState<string[] | null>(null);

  async function evaluateSession() {
    setStage("loading");
    setErrorMsg(null);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setStage("login");
      return;
    }

    setEmail(user.email ?? "");
    const adminCheck = await verifyAdminAccess();
    if (!adminCheck.isAdmin) {
      setStage("unauthorized");
      return;
    }

    // Two-step verification disabled at the owner's request.
    setStage("ready");
  }

  useEffect(() => {
    void evaluateSession();
  }, []);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg("Unesite e-mail i lozinku.");
      return;
    }

    setSubmitting(true);
    try {
      const attempt = await signInAdmin({ data: { email: cleanEmail, password } });
      if (attempt.status === "locked") {
        setErrorMsg(
          `Previše neuspješnih pokušaja. Prijava je privremeno zaključana još ${attempt.remainingMinutes} min.`,
        );
        return;
      }
      if (attempt.status === "failed") {
        setErrorMsg(
          attempt.locked
            ? "Previše neuspješnih pokušaja (5/5). Pristup je zaključan na 15 minuta."
            : `Pogrešni pristupni podaci (${attempt.failedCount}/5).`,
        );
        setPassword("");
        return;
      }

      if (attempt.status === "unavailable") {
        setErrorMsg("Prijava trenutno nije dostupna. Pokušajte ponovo.");
        return;
      }
      const { error } = await supabase.auth.setSession(attempt.session);
      if (error) {
        setErrorMsg("Prijava trenutno nije dostupna. Pokušajte ponovo.");
        return;
      }
      setPassword("");
      await evaluateSession();
    } catch {
      setErrorMsg("Prijava trenutno nije dostupna. Pokušajte ponovo.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyTotp(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId || totpCode.trim().length < 6) {
      setErrorMsg("Unesite 6-cifreni kod iz aplikacije za autentifikaciju.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
      if (chErr || !challenge) {
        setErrorMsg(chErr?.message ?? "Greška pri 2FA provjeri.");
        return;
      }
      const { error: verErr } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code: totpCode.trim(),
      });
      if (verErr) {
        setErrorMsg("Neispravan 2FA kod. Pokušajte ponovo.");
        return;
      }
      setTotpCode("");
      if (stage === "mfa_enroll") {
        const res = await generateRecoveryCodes();
        setNewRecoveryCodes(res.codes);
        toast.success("2FA je uspješno aktiviran! Sačuvajte kodove za oporavak.");
      } else {
        setStage("ready");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRecoverySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!recoveryInput.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await verifyRecoveryCode({ data: { code: recoveryInput } });
      if (!res.valid) {
        setErrorMsg("Kod za oporavak nije ispravan ili je već iskorišten.");
        return;
      }
      toast.success("Pristup oporavljen putem jednokratnog koda.");
      setStage("ready");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setStage("login");
    toast.info("Odjavljeni ste iz administratorskog panela.");
  }

  if (stage === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="text-sm text-muted-foreground">Provjera sigurnosne sesije…</div>
      </div>
    );
  }

  if (stage === "unauthorized") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto h-10 w-10 text-destructive" />
          <h1 className="mt-3 font-display text-lg font-bold text-primary">Pristup odbijen</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Prijavljeni nalog nema administratorska ovlaštenja za Majstori.rs.ba.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Odjavi se
          </button>
        </div>
      </div>
    );
  }

  if (newRecoveryCodes) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm">
          <KeyRound className="h-8 w-8 text-secondary" />
          <h1 className="mt-3 font-display text-lg font-bold text-primary">
            Jednokratni kodovi za oporavak 2FA
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Sačuvajte ove kodove na sigurnom mjestu. Prikazuju se samo jednom i služe za oporavak ako izgubite telefon.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-muted p-3 font-mono text-xs font-semibold text-primary">
            {newRecoveryCodes.map((c) => (
              <div key={c} className="rounded bg-card px-2.5 py-1.5 text-center">
                {c}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setNewRecoveryCodes(null);
              setStage("ready");
            }}
            className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Sačuvao sam kodove — nastavi u panel
          </button>
        </div>
      </div>
    );
  }

  if (stage === "login") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <form
          onSubmit={handlePasswordLogin}
          className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-base font-bold text-primary">Privatni pristup</h1>
              <p className="text-xs text-muted-foreground">Majstori.rs.ba • Administracija</p>
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {errorMsg}
            </div>
          )}

          <div className="mt-5 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-foreground">E-mail administratora</label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground">Lozinka</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "Provjera…" : "Prijava"}
          </button>
        </form>
      </div>
    );
  }

  if (stage === "mfa_enroll" || stage === "mfa_verify") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-secondary" />
            <h1 className="font-display text-base font-bold text-primary">
              {stage === "mfa_enroll" ? "Podešavanje 2FA zaštite" : "Dvofaktorska provjera (2FA)"}
            </h1>
          </div>

          {errorMsg && (
            <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {errorMsg}
            </div>
          )}

          {stage === "mfa_enroll" && qrCode && (
            <div className="mt-4 text-center">
              <p className="text-xs text-muted-foreground">
                Skenirajte QR kod u aplikaciji Google Authenticator ili Authy:
              </p>
              <img
                src={qrCode}
                alt="2FA QR kod"
                className="mx-auto mt-3 h-44 w-44 rounded-lg border border-border bg-card p-2"
              />
              {totpSecret && (
                <p className="mt-2 break-all font-mono text-[11px] text-muted-foreground">
                  Ključ: {totpSecret}
                </p>
              )}
            </div>
          )}

          {!useRecovery ? (
            <form onSubmit={handleVerifyTotp} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-foreground">
                  6-cifreni 2FA kod
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-center font-mono text-lg tracking-widest outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                {submitting ? "Provjera…" : "Potvrdi 2FA kod"}
              </button>
              {stage === "mfa_verify" && (
                <button
                  type="button"
                  onClick={() => setUseRecovery(true)}
                  className="w-full text-center text-xs text-secondary hover:underline"
                >
                  Izgubili ste 2FA uređaj? Koristite kod za oporavak
                </button>
              )}
            </form>
          ) : (
            <form onSubmit={handleRecoverySubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-foreground">
                  Jednokratni kod za oporavak (npr. XXXX-XXXX)
                </label>
                <input
                  type="text"
                  required
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value)}
                  placeholder="XXXX-XXXX"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-center font-mono text-sm uppercase outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Oporavi pristup
              </button>
              <button
                type="button"
                onClick={() => setUseRecovery(false)}
                className="w-full text-center text-xs text-muted-foreground hover:underline"
              >
                Nazad na 2FA kod
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return <>{children({ email, onSignOut: handleSignOut })}</>;
}