import { useEffect, useState, useMemo } from "react";
import { ArrowUpDown, Eye, PhoneCall } from "lucide-react";
import { getAdminStats } from "@/lib/admin.functions";

type StatRow = Awaited<ReturnType<typeof getAdminStats>>[number];
type SortKey = "total_views" | "total_calls" | "views_30d" | "calls_30d";

export function AdminStatsView() {
  const [rows, setRows] = useState<StatRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("total_views");
  const [desc, setDesc] = useState(true);

  async function loadStats() {
    setLoading(true);
    try {
      const data = await getAdminStats({
        data: {
          ...(from ? { from } : {}),
          ...(to ? { to } : {}),
        },
      });
      setRows(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStats();
  }, [from, to]);

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => (desc ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]));
  }, [rows, sortBy, desc]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, r) => ({
          views: acc.views + r.total_views,
          calls: acc.calls + r.total_calls,
        }),
        { views: 0, calls: 0 },
      ),
    [rows],
  );

  function toggleSort(key: SortKey) {
    if (sortBy === key) setDesc(!desc);
    else {
      setSortBy(key);
      setDesc(true);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Eye className="h-4 w-4 text-secondary" />
            UKUPNO PREGLEDA PROFILA
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-primary">{totals.views}</div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <PhoneCall className="h-4 w-4 text-secondary" />
            UKUPNO KLIKOVA NA POZOVI
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-primary">{totals.calls}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
        <div>
          <label className="block text-xs font-semibold text-muted-foreground">Period od</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground">Period do</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
          />
        </div>
        {(from || to) && (
          <button
            type="button"
            onClick={() => {
              setFrom("");
              setTo("");
            }}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-accent"
          >
            Resetuj period
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Majstor</th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort("total_views")} className="inline-flex items-center gap-1 font-semibold">
                  Pregledi (uk.) <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort("total_calls")} className="inline-flex items-center gap-1 font-semibold">
                  Pozivi (uk.) <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">7 dana (P / K)</th>
              <th className="px-3 py-3">30 dana (P / K)</th>
              {(from || to) && <th className="px-3 py-3">Izabrani period (P / K)</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                  Učitavanje statistike…
                </td>
              </tr>
            ) : sorted.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                  Još nema registrovanih majstora.
                </td>
              </tr>
            ) : (
              sorted.map((r) => (
                <tr key={r.provider_id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-primary">{r.name}</td>
                  <td className="px-3 py-3 font-semibold">{r.total_views}</td>
                  <td className="px-3 py-3 font-semibold text-secondary">{r.total_calls}</td>
                  <td className="px-3 py-3 text-xs text-muted-foreground">
                    {r.views_7d} / {r.calls_7d}
                  </td>
                  <td className="px-3 py-3 text-xs text-muted-foreground">
                    {r.views_30d} / {r.calls_30d}
                  </td>
                  {(from || to) && (
                    <td className="px-3 py-3 text-xs font-semibold text-primary">
                      {r.views_range} / {r.calls_range}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}