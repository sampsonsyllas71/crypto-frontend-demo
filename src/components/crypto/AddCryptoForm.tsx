import { useState } from "react";
import Button from "../common/Button";
import { apiFetch, parseJson } from "../../lib/api";

type Props = {
  onCreated: () => void;
};

function AddCryptoForm({ onCreated }: Props) {
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [change24h, setChange24h] = useState("");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      const res = await apiFetch("/crypto", {
        method: "POST",
        body: JSON.stringify({
          name,
          symbol,
          price: Number(price),
          image,
          change24h: Number(change24h),
        }),
      });
      const data = await parseJson<{ success?: boolean; message?: string }>(res);
      if (!res.ok || !data.success) {
        setMessage({
          type: "err",
          text:
            (typeof data.message === "string" && data.message) ||
            "Could not add cryptocurrency.",
        });
        return;
      }
      setMessage({ type: "ok", text: data.message || "Added successfully." });
      setName("");
      setSymbol("");
      setPrice("");
      setImage("");
      setChange24h("");
      onCreated();
    } catch {
      setMessage({ type: "err", text: "Network error. Is the API running?" });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
      <h3 className="text-lg font-semibold text-slate-900">Add cryptocurrency</h3>
      <p className="mt-1 text-sm text-slate-600">
        Signed-in users can POST new assets to the catalog (stored in MongoDB).
      </p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="block text-sm text-slate-600 sm:col-span-2">
          Name
          <input
            required
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="block text-sm text-slate-600">
          Symbol
          <input
            required
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
          />
        </label>
        <label className="block text-sm text-slate-600">
          Price (USD)
          <input
            required
            type="number"
            step="any"
            min={0}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>
        <label className="block text-sm text-slate-600 sm:col-span-2">
          Image URL
          <input
            required
            type="url"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://…"
          />
        </label>
        <label className="block text-sm text-slate-600 sm:col-span-2">
          24h change (%)
          <input
            required
            type="number"
            step="any"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
            value={change24h}
            onChange={(e) => setChange24h(e.target.value)}
            placeholder="e.g. 2.5 or -1.2"
          />
        </label>
        {message ? (
          <p
            className={`text-sm sm:col-span-2 ${
              message.type === "ok" ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {message.text}
          </p>
        ) : null}
        <div className="sm:col-span-2">
          <Button variant="primary" type="submit" disabled={pending}>
            {pending ? "Saving…" : "Add asset"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddCryptoForm;
