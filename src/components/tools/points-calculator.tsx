"use client";

import { useState } from "react";
import { ordinal, tournamentPoints } from "@/lib/scoring";
import { Field, Input } from "../ui";

export function PointsCalculator() {
  const [players, setPlayers] = useState("6");
  const count = Math.min(30, Math.max(2, Math.floor(Number(players) || 2)));

  return (
    <>
      <Field
        label="Players at the table"
        htmlFor="points-players"
        hint="Between 2 and 30. Last place earns 1 point, each place above earns one more, and the winner gets 2 extra."
      >
        <Input
          id="points-players"
          type="number"
          inputMode="numeric"
          min={2}
          max={30}
          value={players}
          onChange={(e) => setPlayers(e.target.value)}
          className="max-w-32"
        />
      </Field>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
        {Array.from({ length: count }, (_, i) => {
          const points = tournamentPoints(i + 1, count);
          return (
            <li
              key={i}
              className={
                i === 0
                  ? "leader-row flex items-baseline justify-between rounded-xl border border-gold/40 px-4 py-2.5"
                  : "flex items-baseline justify-between rounded-xl border border-line px-4 py-2.5"
              }
            >
              <span className="text-[15px] text-muted">{ordinal(i + 1)}</span>
              <span className={i === 0 ? "tabular text-[19px] font-semibold text-gold" : "tabular text-[19px] font-semibold"}>
                {points}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
