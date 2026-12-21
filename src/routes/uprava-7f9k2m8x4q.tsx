import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MAX_GALLERY_PHOTOS, uploadProviderPhoto } from "@/lib/photo-upload";
import { PROVIDER_TYPES, normalizeProviderType, type ProviderType } from "@/lib/provider-types";
import {
  ClipboardList,
  BarChart3,
  LogOut,
  Plus,
  Download,
  KeyRound,
  Trash2,
  RotateCcw,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { CATALOG_SERVICES } from "@/data/catalog";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminStatsView } from "@/components/admin/AdminStatsView";
import { AdminFeaturedProviders } from "@/components/admin/AdminFeaturedProviders";
import {
  getAdminDashboardData,
  saveAdminProvider,
  updateProviderArchiveState,
  generateRecoveryCodes,
  type AdminProvider,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/uprava-7f9k2m8x4q")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Administracija — Majstori.rs.ba" },
      { name: "description", content: "Privatna administracija kataloga Majstori.rs.ba." },
      { property: "og:title", content: "Administracija — Majstori.rs.ba" },
      { property: "og:description", content: "Privatna administracija kataloga Majstori.rs.ba." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PrivateAdminPage,
});

function PrivateAdminPage() {
  return (
    <AdminAuthGate>
      {({ email, onSignOut }) => <AdminWorkspace email={email} onSignOut={onSignOut} />}
    </AdminAuthGate>
  );
}

function AdminWorkspace({ email, onSignOut }: { email: string; onSignOut: () => Promise<void> }) {
  const [tab, setTab] = useState<"admin" | "istaknuti" | "statistika">("admin");
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AdminProvider | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [viber, setViber] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [pEmail, setPEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [address, setAddress] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [notes, setNotes] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [providerType, setProviderType] = useState<ProviderType>("majstor");
  const [photoUrl, setPhotoUrl] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);

  async function handleMainPhoto(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProviderPhoto(file);
      setPhotoPreviews((current) => ({ ...current, [url]: URL.createObjectURL(file) }));
      setPhotoUrl(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška pri slanju slike.");
    } finally {
      setUploading(false);
    }
  }

  async function handleGalleryPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    const room = MAX_GALLERY_PHOTOS - gallery.length;
    const list = Array.from(files).slice(0, Math.max(0, room));
    if (files.length > room) toast.error(`Najviše ${MAX_GALLERY_PHOTOS} slika po klijentu.`);
    setUploading(true);
    try {
      const urls: string[] = [];
      const previews: Record<string, string> = {};
      for (const f of list) {
        const url = await uploadProviderPhoto(f);
        urls.push(url);
        previews[url] = URL.createObjectURL(f);
      }
      setPhotoPreviews((current) => ({ ...current, ...previews }));
      setGallery((g) => [...g, ...urls].slice(0, MAX_GALLERY_PHOTOS));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška pri slanju slika.");
    } finally {
      setUploading(false);
    }
  }
  const [serviceNosInput, setServiceNosInput] = useState("");
  const [emergencyNos, setEmergencyNos] = useState<number[]>([]);
  const enteredServices = Array.from(
    new Set(
      serviceNosInput
        .split(/[\s,;]+/)
        .map((x) => Number(x.trim()))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= CATALOG_SERVICES.length),
    ),
  )
    .map((n) => CATALOG_SERVICES.find((s) => s.service_no === n))
    .filter((s): s is (typeof CATALOG_SERVICES)[number] => Boolean(s));

  async function loadData() {
    setLoading(true);
    try {
      const res = await getAdminDashboardData();
      setProviders(res.providers);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška pri učitavanju.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function openNewForm() {
    setEditing(null);
    setName("");
    setPhone("");
    setViber("");
    setWhatsapp("");
    setPEmail("");
    setWebsite("");
    setAddress("");
    setServiceArea("Banja Luka i okolina");
    setNotes("");
    setPhotoUrl("");
    setGallery([]);
    setExpiresAt("");
    setServiceNosInput("");
    setEmergencyNos([]);
    setShowForm(true);
  }

  function openEditForm(p: AdminProvider) {
    setEditing(p);
    setName(p.name);
    setPhone(p.phone ?? "");
    setViber(p.viber ?? "");
    setWhatsapp(p.whatsapp ?? "");
    setPEmail(p.email ?? "");
    setWebsite(p.website ?? "");
    setAddress(p.address ?? "");
    setServiceArea(p.service_area ?? "");
    setProviderType(normalizeProviderType(p.provider_type));
    setNotes(p.notes ?? "");
    setPhotoUrl(p.photo_url ?? "");
    setGallery(p.gallery_urls ?? []);
    setExpiresAt(p.membership_expires_at ? p.membership_expires_at.slice(0, 10) : "");
    setServiceNosInput(p.service_nos.join(", "));
    setEmergencyNos(p.emergency_service_nos ?? []);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedNos = serviceNosInput
      .split(/[\s,;]+/)
      .map((x) => Number(x.trim()))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= CATALOG_SERVICES.length);

    try {
      await saveAdminProvider({
        data: {
          ...(editing ? { id: editing.id } : {}),
          name,
          phone: phone || null,
          viber: viber || null,
          whatsapp: whatsapp || null,
          email: pEmail || null,
          website: website || null,
          address: address || null,
          service_area: serviceArea || null,
          notes: notes || null,
          membership_expires_at: expiresAt ? `${expiresAt}T23:59:59.000Z` : null,
          provider_type: providerType,
          photo_url: photoUrl || null,
          gallery_urls: gallery,
          service_nos: parsedNos,
          emergency_service_nos: emergencyNos.filter((n) => parsedNos.includes(n)),
        },
      });
      toast.success(editing ? "Izvođač je ažuriran." : "Izvođač je dodat.");
      setShowForm(false);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška pri čuvanju.");
    }
  }

  async function handleArchiveAction(
    id: string,
    action: "soft_delete" | "restore" | "hard_delete",
  ) {
    await updateProviderArchiveState({ data: { id, action } });
    toast.success(
      action === "soft_delete"
        ? "Izvođač je premješten u arhivu."
        : action === "restore"
          ? "Izvođač je vraćen u aktivne."
          : "Izvođač je trajno obrisan.",
    );
    await loadData();
  }

  function exportJsonBackup() {
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), providers }, null, 2)],
      {
        type: "application/json",
      },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `majstori-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleRegenerateRecoveryCodes() {
    const res = await generateRecoveryCodes();
    const text = `Majstori.rs.ba — Jednokratni 2FA kodovi za oporavak:\n\n${res.codes.join("\n")}\n`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "majstori-2fa-recovery-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Novi 2FA kodovi za oporavak su generisani i preuzeti.");
  }

  const activeProviders = providers.filter((p) => !p.deleted_at);
  const archivedProviders = providers.filter((p) => Boolean(p.deleted_at));

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <aside className="flex w-full flex-col bg-sidebar px-4 py-4 text-sidebar-foreground md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
        <div className="flex flex-col items-center gap-2 border-b border-sidebar-border pb-3.5">
          <img
            src="/logo.png"
            alt="Majstori.rs.ba"
            width={1920}
            height={640}
            className="h-auto w-full max-w-[200px] object-contain"
          />
          <small className="block max-w-full truncate text-[11px] text-sidebar-foreground/70">
            {email}
          </small>
        </div>

        <nav className="mt-4 flex flex-wrap gap-1.5 md:flex-col">
          <button
            type="button"
            onClick={() => setTab("admin")}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
              tab === "admin"
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/85 hover:bg-sidebar-accent"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Administracija
          </button>
          <button
            type="button"
            onClick={() => setTab("istaknuti")}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
              tab === "istaknuti"
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/85 hover:bg-sidebar-accent"
            }`}
          >
            <Star className="h-4 w-4" />
            Istaknuti ponuđači
          </button>
          <button
            type="button"
            onClick={() => setTab("statistika")}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
              tab === "statistika"
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/85 hover:bg-sidebar-accent"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            STATISTIKA
          </button>
        </nav>

        <div className="mt-auto space-y-2 border-t border-sidebar-border pt-3">
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2 rounded-lg border border-sidebar-border px-3 py-2 text-xs text-sidebar-foreground/85 hover:bg-sidebar-accent"
          >
            <LogOut className="h-3.5 w-3.5" />
            Odjava
          </button>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <h1 className="font-display text-xl font-bold text-primary">
            {tab === "admin"
              ? "Upravljanje izvođačima i bazom"
              : tab === "istaknuti"
                ? "Istaknuti ponuđači po usluzi"
                : "STATISTIKA — Pregledi i pozivi"}
          </h1>
          {tab === "admin" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportJsonBackup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-accent"
              >
                <Download className="h-3.5 w-3.5" />
                JSON kopija
              </button>
              <button
                type="button"
                onClick={openNewForm}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
                Dodaj majstora
              </button>
            </div>
          )}
        </div>

        <div className="mt-5">
          {tab === "statistika" ? (
            <AdminStatsView />
          ) : tab === "istaknuti" ? (
            loading ? (
              <div className="text-sm text-muted-foreground">Učitavanje evidencije…</div>
            ) : (
              <AdminFeaturedProviders providers={providers} onChanged={loadData} />
            )
          ) : showForm ? (
            <form
              onSubmit={handleSave}
              className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <h2 className="font-display text-base font-bold text-primary">
                  {editing ? `Izmjena: ${editing.name}` : "Novi izvođač"}
                </h2>
              </div>
              <div>
                <label className="block text-xs font-semibold">Naziv majstora / firme *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Vrsta *</label>
                <select
                  value={providerType}
                  onChange={(e) => setProviderType(normalizeProviderType(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  {PROVIDER_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold">Telefon</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Viber</label>
                <input
                  value={viber}
                  onChange={(e) => setViber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">WhatsApp</label>
                <input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">E-mail</label>
                <input
                  type="email"
                  value={pEmail}
                  onChange={(e) => setPEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Web stranica</label>
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Adresa</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Područje rada</label>
                <input
                  value={serviceArea}
                  onChange={(e) => setServiceArea(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Članarina važi do (prazno = neograničeno)
                </label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Brojevi usluga (1–220, odvojeni zarezom)
                </label>
                <input
                  value={serviceNosInput}
                  onChange={(e) => setServiceNosInput(e.target.value)}
                  placeholder="npr. 1, 7, 15, 19"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
                {enteredServices.length > 0 && (
                  <div className="mt-3">
                    <div className="text-xs font-semibold">USLUGE ZA HITNE INTERVENCIJE 0–24</div>
                    <ul className="mt-1.5 flex flex-col gap-1">
                      {enteredServices.map((s) => (
                        <li key={s.service_no}>
                          <label className="flex items-start gap-2 text-xs">
                            <input
                              type="checkbox"
                              checked={emergencyNos.includes(s.service_no)}
                              onChange={(e) =>
                                setEmergencyNos((prev) =>
                                  e.target.checked
                                    ? [...prev, s.service_no]
                                    : prev.filter((n) => n !== s.service_no),
                                )
                              }
                              className="mt-0.5"
                            />
                            <span>
                              {s.service_no}. {s.name} – 0–24
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold">Napomene / opis</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold">Glavna slika (profilna)</label>
                <div className="mt-1 flex items-center gap-3">
                  {photoUrl ? (
                    <img
                      src={photoPreviews[photoUrl] ?? photoUrl}
                      alt="Glavna slika"
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-accent text-[10px] text-muted-foreground">
                      Nema slike
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    aria-label="Glavna slika"
                    onChange={(e) => {
                      void handleMainPhoto(e.target.files);
                      e.target.value = "";
                    }}
                    className="text-xs"
                  />
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl("")}
                      className="text-xs text-destructive"
                    >
                      Ukloni
                    </button>
                  )}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold">
                  Galerija slika ({gallery.length}/{MAX_GALLERY_PHOTOS})
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  aria-label="Galerija slika"
                  disabled={gallery.length >= MAX_GALLERY_PHOTOS}
                  onChange={(e) => {
                    void handleGalleryPhotos(e.target.files);
                    e.target.value = "";
                  }}
                  className="mt-1 text-xs"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Možete odabrati više slika odjednom (držite Ctrl ili Shift).
                </p>
                {gallery.length > 0 && (
                  <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {gallery.map((url, i) => (
                      <div key={url} className="relative">
                        <img
                          src={photoPreviews[url] ?? url}
                          alt={`Slika ${i + 1}`}
                          className="aspect-square w-full rounded-md object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setGallery((g) => g.filter((u) => u !== url))}
                          className="absolute top-0.5 right-0.5 rounded bg-background/90 px-1 text-[10px] font-bold text-destructive"
                          aria-label={`Ukloni sliku ${i + 1}`}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {uploading && <p className="mt-1 text-xs text-secondary">Slanje slika…</p>}
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                >
                  Sačuvaj
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-semibold"
                >
                  Otkaži
                </button>
              </div>
            </form>
          ) : loading ? (
            <div className="text-sm text-muted-foreground">Učitavanje evidencije…</div>
          ) : (
            <div className="space-y-6">
              <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-display text-base font-bold text-primary">
                  Evidencija izvođača ({activeProviders.length})
                </h2>
                {activeProviders.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Nema unesenih izvođača. Kliknite „Dodaj majstora“ za prvi unos.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-border">
                    {activeProviders.map((p) => {
                      const expired =
                        p.membership_expires_at &&
                        new Date(p.membership_expires_at).getTime() <= Date.now();
                      return (
                        <div
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <strong className="text-sm text-primary">{p.name}</strong>
                              {expired && (
                                <span className="rounded bg-destructive/15 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                                  Članarina istekla (skriven javno)
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {p.phone || "Bez telefona"} • {p.service_nos.length} usluga
                              {p.membership_expires_at
                                ? ` • Važi do: ${p.membership_expires_at.slice(0, 10)}`
                                : ""}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEditForm(p)}
                              className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-accent"
                            >
                              Uredi
                            </button>
                            <button
                              type="button"
                              onClick={() => handleArchiveAction(p.id, "soft_delete")}
                              className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 px-2.5 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Arhiviraj
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {archivedProviders.length > 0 && (
                <section className="rounded-xl border border-border bg-card p-5">
                  <h2 className="font-display text-base font-bold text-primary">
                    Arhiva obrisanih ({archivedProviders.length})
                  </h2>
                  <div className="mt-3 divide-y divide-border">
                    {archivedProviders.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <strong className="text-sm text-muted-foreground">{p.name}</strong>
                          <div className="text-xs text-muted-foreground">{p.phone || ""}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleArchiveAction(p.id, "restore")}
                            className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-accent"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Vrati
                          </button>
                          <button
                            type="button"
                            onClick={() => handleArchiveAction(p.id, "hard_delete")}
                            className="rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-destructive-foreground"
                          >
                            Trajno obriši
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
