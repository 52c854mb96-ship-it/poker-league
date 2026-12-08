"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeOwnLine, saveOwnLine } from "@/actions/games";
import type { LeagueFormat } from "@/db/schema";
import { cn } from "@/lib/cn";
import { parseAmount, toInputValue } from "@/lib/money";
import { Button, Card, FormMessage, inputClass } from "./ui";

/** Lets a member add or change their own line on an open scoresheet. */
export function OwnLineForm({
  leagueId,
  gameId,
  format,
  currency,
  tracksMoney,
  mine,
}: {
  leagueId: string;
  gameId: string;
  format: LeagueFormat;
  currency: string;
  /** Tournament sheets only ask for prizes when a buy-in was set. */
  tracksMoney: boolean;
  mine: { buyIn: number; cashOut: number; rebuys: number; position: number | null } | null;
}) {
  const router = useRouter();
  const isTournament = format === "tournament";
  const [buyIn, setBuyIn] = useState(mine && !isTournament ? toInputValue(mine.buyIn, currency) : "");
  const [cashOut, setCashOut] = useState(mine?.cashOut ? toInputValue(mine.cashOut, currency) : "");
  const [position, setPosition] = useState(mine?.position ? String(mine.position) : "");
  const [rebuys, setRebuys] = useState(mine ? String(mine.rebuys) : "0");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function save() {
    const parsedBuyIn = isTournament ? 0 : parseAmount(buyIn, currency);
    const parsedCashOut = parseAmount(cashOut, currency);
    const parsedPosition = position.trim() === "" ? null : Number(position);
    const parsedRebuys = Number(rebuys || 0);
    if (parsedBuyIn === null || parsedCashOut === null) {
      setError("Check the amounts you entered.");
      return;
    }
    if (parsedPosition !== null && (!Number.isInteger(parsedPosition) || parsedPosition < 1)) {
      setError("Your finishing position must be a whole number, 1 for the winner.");
      return;
    }
    if (!Number.isInteger(parsedRebuys) || parsedRebuys < 0) {
      setError("Rebuys must be a whole number.");
      return;
    }
    setError("");
    startTransition(async () => {
      const result = await saveOwnLine({
        leagueId,
        gameId,
        buyIn: parsedBuyIn,
        cashOut: parsedCashOut,
        rebuys: parsedRebuys,
        position: isTournament ? parsedPosition : null,
      });
      if (!result.ok) setError(result.error);
      else router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await removeOwnLine(leagueId, gameId);
      if (!result.ok) setError(result.error);
      else router.refresh();
    });
  }

  const field = cn(inputClass, "tabular text-right");

  return (
    <Card className="flex flex-col gap-3 border-gold/40 p-4">
      <p className="font-semibold">{mine ? "Your line" : "Add your result"}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {isTournament ? (
          <>
            <label className="flex flex-col gap-1 text-[13px] text-muted">
              Finishing position
              <input
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                inputMode="numeric"
                placeholder="1 = winner"
                className={field}
              />
            </label>
            {tracksMoney ? (
              <label className="flex flex-col gap-1 text-[13px] text-muted">
                Rebuys
                <input
                  value={rebuys}
                  onChange={(e) => setRebuys(e.target.value)}
                  inputMode="numeric"
                  className={field}
                />
              </label>
            ) : null}
            {tracksMoney ? (
              <label className="col-span-2 flex flex-col gap-1 text-[13px] text-muted">
                Prize won
                <input
                  value={cashOut}
                  onChange={(e) => setCashOut(e.target.value)}
                  inputMode="decimal"
                  placeholder="0"
                  className={field}
                />
              </label>
            ) : null}
          </>
        ) : (
          <>
            <label className="flex flex-col gap-1 text-[13px] text-muted">
              Buy-in
              <input
                value={buyIn}
                onChange={(e) => setBuyIn(e.target.value)}
                inputMode="decimal"
                placeholder="0"
                className={field}
              />
            </label>
            <label className="flex flex-col gap-1 text-[13px] text-muted">
              Cash-out
              <input
                value={cashOut}
                onChange={(e) => setCashOut(e.target.value)}
                inputMode="decimal"
                placeholder="0"
                className={field}
              />
            </label>
          </>
        )}
      </div>
      <FormMessage>{error}</FormMessage>
      <div className="flex gap-2">
        <Button onClick={save} disabled={pending} className="flex-1">
          {pending ? "Saving…" : mine ? "Update my line" : "Add my line"}
        </Button>
        {mine ? (
          <Button variant="ghost" onClick={remove} disabled={pending}>
            Remove
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
