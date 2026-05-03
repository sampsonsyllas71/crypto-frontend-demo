import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/common/Container";
import SectionHeader from "../components/common/SectionHeader";
import MarketTable from "../components/crypto/MarketTable";
import AddCryptoForm from "../components/crypto/AddCryptoForm";
import type { MarketRow } from "../data/markets";
import { marketRows as fallbackRows } from "../data/markets";
import { apiFetch, parseJson } from "../lib/api";
import {
  mapApiCryptoToRow,
  type ApiCryptocurrency,
} from "../lib/cryptoMappers";
import { useAuth } from "../context/AuthContext";

type TabId = "all" | "gainers" | "new";

const tabs: { id: TabId; label: string; path: string }[] = [
  { id: "all", label: "All assets", path: "/crypto" },
  { id: "gainers", label: "Top gainers", path: "/crypto/gainers" },
  { id: "new", label: "New listings", path: "/crypto/new" },
];

function Explore() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabId>("all");
  const [rows, setRows] = useState<MarketRow[]>(fallbackRows);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const spec = tabs.find((t) => t.id === tab);
    if (!spec) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(spec.path);
      const data = await parseJson<{ success?: boolean; data?: ApiCryptocurrency[] }>(
        res
      );
      if (!res.ok || !data.success || !Array.isArray(data.data)) {
        setRows(fallbackRows);
        setError("Could not load live markets. Showing sample data.");
        return;
      }
      setRows(data.data.map(mapApiCryptoToRow));
    } catch {
      setRows(fallbackRows);
      setError("Could not reach the API. Showing sample data.");
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-12 pb-20">
      <section className="bg-transparent">
        <Container className="space-y-6 pt-6">
          <SectionHeader
            eyebrow="Explore"
            title="Discover crypto assets"
            subtitle="Compare prices, market caps, and price changes across tradable cryptocurrencies from the API."
          />
          <div className="flex flex-wrap gap-3">
            {tabs.map((item) => (
              <button
                key={item.id}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  tab === item.id
                    ? "border-[#0052ff] bg-[#0052ff]/10 font-semibold text-[#0052ff]"
                    : "border-slate-200 text-slate-600 hover:border-[#0052ff]/30 hover:text-slate-900"
                }`}
                type="button"
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {error ? <p className="text-sm text-amber-700">{error}</p> : null}
          {loading ? (
            <p className="text-sm text-slate-500">Loading markets…</p>
          ) : null}
        </Container>
      </section>

      <section>
        <Container className="space-y-10">
          <MarketTable
            rows={rows}
            title={
              tab === "all"
                ? "All assets"
                : tab === "gainers"
                  ? "Top gainers"
                  : "New listings"
            }
          />
          {user ? (
            <AddCryptoForm onCreated={load} />
          ) : (
            <p className="text-center text-sm text-slate-500">
              <Link to="/login" className="font-semibold text-[#0052ff]">
                Sign in
              </Link>{" "}
              to add a new cryptocurrency to the database.
            </p>
          )}
        </Container>
      </section>
    </div>
  );
}

export default Explore;
