"use client";

import { useState } from "react";
import { MAX_PAID_PLACES, splitPrizePool, suggestPaidPlaces } from "@/lib/payouts";
import { ordinal } from "@/lib/scoring";
import { Field, Input, Select } from "../ui";

const whole = (value: string) => Math.max(0, Math.floor(Number(value) || 0));
const show = (amount: number) => amount.toLocaleString("en-GB");

export function PayoutCalculator() {
  const [players, setPlayers] = useState("9");
  const [buyIn, setBuyIn] = useState("200");
  const [rebuys, setRebuys] = useState("0");
  const [places, setPlaces] = useState("auto");
  const [roundTo, setRoundTo] = useState("10");

  const count = whole(players);
  const pool = (count + whole(rebuys)) * whole(buyIn);
  const suggested = suggestPaidPlaces(count);
  const paid = Math.min(places === "auto" ? suggested : Number(places), Math.max(1, count));
  const payouts = splitPrizePool(pool, paid, Number(roundTo));

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Field label="Players" htmlFor="payout-players">
          <Input id="payout-players" type="number" inputMode="numeric" min={2} max={200} value={players} onChange={(e) => setPlayers(e.target.value)} />
        </Field>
        <Field label="Buy-in" htmlFor="payout-buyin">
          <Input id="payout-buyin" type="number" inputMode="decimal" min={0} value={buyIn} onChange={(e) => setBuyIn(e.target.value)} />
        </Field>
        <Field label="Rebuys in total" htmlFor="payout-rebuys">
          <Input id="payout-rebuys" type="number" inputMode="numeric" min={0} value={rebuys} onChange={(e) => setRebuys(e.target.value)} />
        </Field>
        <Field label="Places paid" htmlFor="payout-places">
          <Select id="payout-places" value={places} onChange={(e) => setPlaces(e.target.value)}>
            <option value="auto">Suggested ({suggested})</option>
            {Array.from({ length: MAX_PAID_PLACES }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Round prizes to" htmlFor="payout-round">
          <Select id="payout-round" value={roundTo} onChange={(e) => setRoundTo(e.target.value)}>
            {[1, 5, 10, 50, 100].map((step) => (
              <option key={step} value={step}>
                {step}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="overflow-hidden rounded-xl border border-line" aria-live="polite">
        <div className="flex items-baseline justify-between bg-raised px-4 py-3">
          <span className="text-[15px] text-muted">Prize pool</span>
          <span className="tabular font-display text-[24px]" data-testid="prize-pool">{show(pool)}</span>
        </div>
        <ol>
          {payouts.map((payout) => (
            <li key={payout.place} className="flex items-center gap-3 border-t border-line px-4 py-3">
              <span className="w-12 font-medium">{ordinal(payout.place)}</span>
              <span className="tabular flex-1 text-sm text-muted">{payout.share}%</span>
              <span className="tabular text-[17px] font-semibold text-win">{show(payout.amount)}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
