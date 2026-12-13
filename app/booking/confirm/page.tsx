import Link from "next/link";

export const dynamic = "force-dynamic";

async function verify(reference: string) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !reference) return null;
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  return res.ok && json?.data?.status === "success" ? json.data : null;
}

export default async function Confirm({ searchParams }: { searchParams: { reference?: string } }) {
  const tx = await verify(searchParams.reference ?? "");
  const m = tx?.metadata ?? {};
  const rows = tx
    ? [
        ["Reference", tx.reference],
        ["Name", m.name],
        ["Route", m.route],
        ["Date", m.date || "To be confirmed"],
        ["Flight hours", m.hours],
        ["Deposit paid", `₦${(tx.amount / 100).toLocaleString()} ($${Number(m.depositUsd).toLocaleString()})`],
      ]
    : [];

  return (
    <section className="max-w-xl mx-auto px-6 pt-36 pb-24">
      <div className="glass-2 glass-edge rounded-3xl p-8 sm:p-10">
        <h1 className="font-display text-3xl text-pearl">
          {tx ? "Deposit received." : "Payment not confirmed."}
        </h1>
        {!tx && <p className="text-silver-light/70 mt-3">We could not verify this payment. Please try again.</p>}
        <dl className="mt-6 space-y-3 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-white/10 pb-2">
              <dt className="text-silver/60">{k}</dt>
              <dd className="text-pearl text-right break-all">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-silver/60 mt-6">School project. Test payment only; no real flight is booked.</p>
        <Link href="/charter" className="inline-block mt-6 text-sm text-gold">Back to charter</Link>
      </div>
    </section>
  );
}
