"use client";

import { useState } from "react";
import { ArrowRight, Plus, X } from "lucide-react";
import { settleUp } from "@/lib/settle";
import { Button, Input } from "../ui";

type Row = { id: number; name: string; buyIn: string; cashOut: string };

const START: Row[] = [
  { id: 1, name: "Ada", buyIn: "200", cashOut: "520" },
  { id: 2, name: "Ben", buyIn: "200", cashOut: "0" },
  { id: 3, name: "Cy", buyIn: "400", cashOut: "250" },
  { id: 4, name: "Di", buyIn: "200", cashOut: "230" },
];

// Work in hundredths so amounts like 12.50 add up exactly.
const toMinor = (value: string) => Math.round((Number(value.replace(",", ".")) || 0) * 100);
const show = (minor: number) =>
  (minor / 100).toLocaleString("en-GB", { minimumFractionDigits: minor % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 });

export function SettleCalculator() {
  const [rows, setRows] = useState<Row[]>(START);
  const [nextId, setNextId] = useState(START.length + 1);

  const update = (id: number, patch: Partial<Row>) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const balances = rows
    .filter((row) => row.name.trim())
    .map((row) => ({ name: row.name.trim(), net: toMinor(row.cashOut) - toMinor(row.buyIn) }));
  const { transfers, imbalance } = settleUp(balances);

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-[1fr_5.5rem_5.5rem_2rem] gap-2 px-0.5 text-[13px] text-muted">
          <span>Player</span>
          <span className="text-right">Bought in</span>
          <span className="text-right">Cashed out</span>
          <span />
        </div>
        {rows.map((row, index) => (
          <div key={row.id} className="grid grid-cols-[1fr_5.5rem_5.5rem_2rem] items-center gap-2">
            <Input
              aria-label={`Player ${index + 1} name`}
              value={row.name}
              onChange={(e) => update(row.id, { name: e.target.value })}
              maxLength={24}
              placeholder="Name"
            />
            <Input
              aria-label={`Bought in by ${row.name || `player ${index + 1}`}`}
              inputMode="decimal"
              value={row.buyIn}
              onChange={(e) => update(row.id, { buyIn: e.target.value })}
              className="tabular px-2.5 text-right"
            />
            <Input
              aria-label={`Cashed out by ${row.name || `player ${index + 1}`}`}
              inputMode="decimal"
              value={row.cashOut}
              onChange={(e) => update(row.id, { cashOut: e.target.value })}
              className="tabular px-2.5 text-right"
            />
            <button
              type="button"
              aria-label={`Remove ${row.name || `player ${index + 1}`}`}
              onClick={() => setRows((current) => current.filter((r) => r.id !== row.id))}
              disabled={rows.length <= 2}
              className="flex size-8 items-center justify-center rounded-lg text-faint hover:bg-raised hover:text-text disabled:opacity-30"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ))}
        <Button
          variant="secondary"
          size="sm"
          className="mt-1 self-start"
          disabled={rows.length >= 20}
          onClick={() => {
            setRows((current) => [...current, { id: nextId, name: "", buyIn: "", cashOut: "" }]);
            setNextId((id) => id + 1);
          }}
        >
          <Plus className="size-4" aria-hidden />
          Add a player
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-line" aria-live="polite">
        <div className="bg-raised px-4 py-3 text-[15px]">
          {imbalance === 0 ? (
            <span className="text-win">The table balances</span>
          ) : (
            <span className="text-gold-bright">
              Off by {show(Math.abs(imbalance))}:{" "}
              {imbalance > 0 ? "more was cashed out than bought in" : "some chips were never cashed out"}. Fix
              the numbers before anyone pays.
            </span>
          )}
        </div>
        {transfers.length === 0 ? (
          <p className="border-t border-line px-4 py-3 text-[15px] text-muted">Nobody owes anything yet.</p>
        ) : (
          <ol data-testid="transfers">
            {transfers.map((transfer, index) => (
              <li key={index} className="flex items-center gap-2 border-t border-line px-4 py-3">
                <span className="min-w-0 truncate font-medium">{transfer.from}</span>
                <ArrowRight className="size-4 shrink-0 text-faint" aria-label="pays" />
                <span className="min-w-0 flex-1 truncate font-medium">{transfer.to}</span>
                <span className="tabular text-[17px] font-semibold">{show(transfer.amount)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
