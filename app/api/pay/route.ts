import { NextResponse } from "next/server";
import { DEPOSIT_RATE, hourlyRateFor } from "@/lib/pricing";

export async function POST(req: Request) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  // Test keys only: this is a school project and must never take real money.
  if (!key?.startsWith("sk_test_")) {
    return NextResponse.json({ error: "Test payments are not set up yet." }, { status: 503 });
  }

  const b = await req.json().catch(() => null);
  const hours = Number(b?.hours);
  const rate = hourlyRateFor(String(b?.mode), String(b?.slug), String(b?.category));
  const email = String(b?.email ?? "");
  if (!rate || !(hours >= 0.5 && hours <= 100) || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Check your aircraft, hours and email." }, { status: 400 });
  }

  // The price is worked out here so it cannot be changed in the browser.
  const depositUsd = Math.round(rate * hours * DEPOSIT_RATE);
  const ngnPerUsd = Number(process.env.NGN_PER_USD) || 1500; // demo rate

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      amount: depositUsd * ngnPerUsd * 100, // kobo
      currency: "NGN",
      callback_url: `${new URL(req.url).origin}/booking/confirm`,
      metadata: {
        name: String(b.name ?? "").slice(0, 80),
        route: `${String(b.from ?? "").slice(0, 60)} to ${String(b.to ?? "").slice(0, 60)}`,
        date: String(b.date ?? "").slice(0, 10),
        hours,
        depositUsd,
      },
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data?.authorization_url) {
    return NextResponse.json({ error: "Could not start the payment." }, { status: 502 });
  }
  return NextResponse.json({ url: json.data.authorization_url });
}
