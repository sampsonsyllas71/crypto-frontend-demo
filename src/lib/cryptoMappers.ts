import type { MarketRow } from "../data/markets";

export type ApiCryptocurrency = {
  _id: string;
  slug: string;
  name: string;
  symbol: string;
  price: number;
  image: string;
  change24h: number;
  marketCap?: string;
  volume?: string;
  createdAt?: string;
};

function formatUsd(n: number): string {
  if (n >= 1) {
    return n.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
}

export function mapApiCryptoToRow(c: ApiCryptocurrency): MarketRow {
  const trend: MarketRow["trend"] = c.change24h >= 0 ? "up" : "down";
  const sign = c.change24h >= 0 ? "+" : "";
  return {
    id: c.slug,
    name: c.name,
    symbol: c.symbol,
    price: formatUsd(c.price),
    change: `${sign}${c.change24h.toFixed(2)}%`,
    trend,
    marketCap: c.marketCap?.trim() || "—",
    volume: c.volume?.trim() || "—",
    icon: c.image,
  };
}
