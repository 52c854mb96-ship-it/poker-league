"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Minus, Plus, X } from "lucide-react";
import { saveGame, type GameInput } from "@/actions/games";
import type { LeagueFormat } from "@/db/schema";
import { cn } from "@/lib/cn";
import { formatMoney, parseAmount, toInputValue } from "@/lib/money";
import { rulesHref, sheetReminder } from "@/lib/rules";
import { tournamentCost, tournamentPoints } from "@/lib/scoring";
import { Avatar, Badge, Button, Card, Field, FormMessage, Input, inputClass } from "./ui";

export type SheetPlayer = { id: string; name: string; isGuest: boolean; image?: string | null };

export type SheetInitial = {
  gameId: string;
  playedOn: string;
  note: string;
  status: "open" | "final";
  buyIn: number | null;
  lines: {
    playerId: string;
    name: string;
    isGuest: boolean;
    buyIn: number;
    cashOut: number;
    rebuys: number;
  }[];
};

type Row = {
  key: string;
  playerId?: string;
  name: string;
  isGuest: boolean;
  buyIn: string;
  cashOut: string;
  rebuys: number;
};

const pointsLabel = (points: number) => `${points} pt${points === 1 ? "" : "s"}`;

let keyCounter = 0;
const nextKey = () => `row-${++keyCounter}`;

/**
 * The shared scoresheet. One person can fill in the whole table, or save it
 * as an open sheet so everyone adds their own line.
 */
export function ScoresheetForm({
  leagueId,
  format,
  currency,
  country,
  today,
  players,
  initial,
}: {
  leagueId: string;
  format: LeagueFormat;
  currency: string;
  /** ISO code of the country the league plays in; picks the local limits. */
  country: string | null;
  today: string;
  players: SheetPlayer[];
  initial?: SheetInitial;
}) {
  const router = useRouter();
  const isTournament = format === "tournament";
  const editing = Boolean(initial);

  const [playedOn, setPlayedOn] = useState(initial?.playedOn ?? today);
  const [note, setNote] = useState(initial?.note ?? "");
  const [standardBuyIn, setStandardBuyIn] = useState(
    initial?.buyIn ? toInputValue(initial.buyIn, currency) : "",
  );
  const [rows, setRows] = useState<Row[]>(
    () =>
      initial?.lines.map((line) => ({
        key: nextKey(),
        playerId: line.playerId,
        name: line.name,
        isGuest: line.isGuest,
        buyIn: isTournament ? "" : toInputValue(line.buyIn, currency),
        cashOut: line.cashOut ? toInputValue(line.cashOut, currency) : "",
        rebuys: line.rebuys,
      })) ?? [],
  );
  const [guestName, setGuestName] = useState("");
  const [error, setError] = useState("");
  const [duplicateGameId, setDuplicateGameId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [savingAs, setSavingAs] = useState<"open" | "final">("final");

  const onSheet = new Set(rows.map((r) => r.playerId).filter(Boolean));
  const available = players.filter((p) => !onSheet.has(p.id));

  const tournamentBuyIn = isTournament ? parseAmount(standardBuyIn, currency) : null;
  const tracksMoney = !isTournament || Boolean(tournamentBuyIn);

  const totals = useMemo(() => {
    let moneyIn = 0;
    let moneyOut = 0;
    let invalid = false;
    let largestStake = 0;
    for (const row of rows) {
      const out = parseAmount(row.cashOut, currency);
      const paid = isTournament
        ? tournamentCost(tournamentBuyIn ?? 0, row.rebuys)
        : parseAmount(row.buyIn, currency);
      if (out === null || paid === null) invalid = true;
      moneyIn += paid ?? 0;
      moneyOut += out ?? 0;
      largestStake = Math.max(largestStake, paid ?? 0);
    }
    return { moneyIn, moneyOut, imbalance: moneyOut - moneyIn, invalid, largestStake };
  }, [rows, currency, isTournament, tournamentBuyIn]);
  const reminder = sheetReminder(country, {
    currency,
    largestStake: totals.largestStake,
    players: rows.length,
  });

  function update(key: string, patch: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function addPlayer(player: SheetPlayer) {
    setRows((current) => [
      ...current,
      {
        key: nextKey(),
        playerId: player.id,
        name: player.name,
        isGuest: player.isGuest,
        buyIn: isTournament ? "" : standardBuyIn,
        cashOut: "",
        rebuys: 0,
      },
    ]);
  }

  function addGuest() {
    const name = guestName.trim();
    if (!name) return;
    const lower = name.toLowerCase();
    if (rows.some((r) => r.name.toLowerCase() === lower)) {
      setError(`${name} is already on the sheet.`);
      return;
    }
    const known = players.find((p) => p.name.toLowerCase() === lower);
    if (known) {
      addPlayer(known);
    } else {
      setRows((current) => [
        ...current,
        {
          key: nextKey(),
          name,
          isGuest: true,
          buyIn: isTournament ? "" : standardBuyIn,
          cashOut: "",
          rebuys: 0,
        },
      ]);
    }
    setGuestName("");
    setError("");
  }

  function move(index: number, direction: -1 | 1) {
    setRows((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const copy = [...current];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  function submit(status: "open" | "final", allowDuplicateDate = false) {
    setSavingAs(status);
    setError("");
    setDuplicateGameId(null);

    if (isTournament && tournamentBuyIn === null) {
      setError("The buy-in is not a valid amount.");
      return;
    }
    if (status === "final" && rows.length < 2) {
      setError("Add at least two players before saving results.");
      return;
    }

    const lines: GameInput["lines"] = [];
    for (const [index, row] of rows.entries()) {
      const buyIn = isTournament ? 0 : parseAmount(row.buyIn, currency);
      const cashOut = parseAmount(row.cashOut, currency);
      if (buyIn === null || cashOut === null) {
        setError(`Check the amounts for ${row.name}.`);
        return;
      }
      lines.push({
        playerId: row.playerId,
        guestName: row.playerId ? undefined : row.name,
        buyIn,
        cashOut: tracksMoney ? cashOut : 0,
        rebuys: isTournament ? row.rebuys : 0,
        position: isTournament ? index + 1 : null,
      });
    }

    startTransition(async () => {
      const result = await saveGame({
        leagueId,
        gameId: initial?.gameId,
        playedOn,
        note,
        status,
        buyIn: isTournament ? tournamentBuyIn || null : null,
        lines,
        allowDuplicateDate,
      });
      if (!result.ok) {
        setError(result.error);
        setDuplicateGameId(result.duplicateGameId ?? null);
        return;
      }
      router.push(`/leagues/${leagueId}/sessions/${result.gameId}`);
      router.refresh();
    });
  }

  const amountProps = {
    inputMode: "decimal" as const,
    autoComplete: "off",
    placeholder: "0",
    className: cn(inputClass, "tabular text-right"),
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-[11rem_1fr]">
        <Field label="Date" htmlFor="playedOn">
          <Input
            id="playedOn"
            type="date"
            value={playedOn}
            max={today}
            onChange={(event) => setPlayedOn(event.target.value)}
            required
          />
        </Field>
        <Field label="Note (optional)" htmlFor="note">
          <Input
            id="note"
            value={note}
            maxLength={120}
            placeholder="At Jonas's place"
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
      </div>

      <Field
        label={isTournament ? "Buy-in (optional)" : "Standard buy-in (optional)"}
        htmlFor="standardBuyIn"
        hint={
          isTournament
            ? "Leave empty to track points only. Fill it in to also record prizes and net results."
            : "Pre-fills the buy-in for each player you add. Change any line for top-ups."
        }
        className="sm:max-w-xs"
      >
        <input
          id="standardBuyIn"
          value={standardBuyIn}
          onChange={(event) => setStandardBuyIn(event.target.value)}
          {...amountProps}
          className={cn(inputClass, "tabular")}
        />
      </Field>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">
          {isTournament ? "Who played? Add in finishing order, winner first" : "Who played?"}
        </h2>
        {available.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {available.map((player) => (
              <button
                key={player.id}
                type="button"
                onClick={() => addPlayer(player)}
                className="flex min-h-10 items-center gap-2 rounded-full border border-line-strong bg-raised py-1 pl-1.5 pr-3.5 text-sm font-medium transition-colors hover:border-gold/60 hover:text-gold-bright"
              >
                <Avatar name={player.name} seed={player.id} image={player.image} size={26} />
                {player.name}
                {player.isGuest ? <span className="text-xs text-faint">guest</span> : null}
              </button>
            ))}
          </div>
        ) : players.length > 0 ? (
          <p className="text-sm text-muted">Everyone in the league is on the sheet.</p>
        ) : null}
        <div className="flex gap-2 sm:max-w-sm">
          <Input
            value={guestName}
            onChange={(event) => setGuestName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addGuest();
              }
            }}
            maxLength={40}
            placeholder="Add a guest by name"
            aria-label="Guest name"
          />
          <Button variant="secondary" onClick={addGuest} disabled={!guestName.trim()}>
            Add
          </Button>
        </div>
      </section>

      {rows.length > 0 ? (
        <Card className="overflow-hidden">
          <ol>
            {rows.map((row, index) => {
              const paid = isTournament
                ? tournamentCost(tournamentBuyIn ?? 0, row.rebuys)
                : parseAmount(row.buyIn, currency);
              const out = parseAmount(row.cashOut, currency);
              const net = paid !== null && out !== null ? out - paid : null;

              return (
                <li
                  key={row.key}
                  className="flex flex-col gap-3 border-b border-line px-4 py-3.5 last:border-b-0"
                >
                  <div className="flex items-center gap-2.5">
                    {isTournament ? (
                      <span
                        className={cn(
                          "tabular flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                          index === 0 ? "bg-gold text-ink" : "border border-line-strong text-muted",
                        )}
                      >
                        {index + 1}
                      </span>
                    ) : (
                      <Avatar
                        name={row.name}
                        seed={row.playerId ?? row.name}
                        image={players.find((p) => p.id === row.playerId)?.image}
                        size={30}
                      />
                    )}
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="truncate font-medium">{row.name}</span>
                      {row.isGuest ? <Badge className="shrink-0">Guest</Badge> : null}
                    </span>
                    {isTournament ? (
                      <>
                        <span className="tabular mr-1 text-sm text-muted">
                          {pointsLabel(tournamentPoints(index + 1, rows.length))}
                        </span>
                        <IconButton
                          label={`Move ${row.name} up`}
                          disabled={index === 0}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp className="size-4" />
                        </IconButton>
                        <IconButton
                          label={`Move ${row.name} down`}
                          disabled={index === rows.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown className="size-4" />
                        </IconButton>
                      </>
                    ) : net !== null ? (
                      <span
                        className={cn(
                          "tabular text-[15px] font-semibold",
                          net > 0 && "text-win",
                          net < 0 && "text-loss",
                          net === 0 && "text-muted",
                        )}
                      >
                        {formatMoney(net, currency, { signed: true })}
                      </span>
                    ) : (
                      <span className="text-sm text-loss">Check amounts</span>
                    )}
                    <IconButton
                      label={`Remove ${row.name}`}
                      onClick={() => setRows((c) => c.filter((r) => r.key !== row.key))}
                    >
                      <X className="size-4" />
                    </IconButton>
                  </div>

                  {!isTournament ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="flex flex-col gap-1 text-[13px] text-muted">
                        Buy-in
                        <input
                          value={row.buyIn}
                          aria-label={`Buy-in for ${row.name}`}
                          aria-invalid={parseAmount(row.buyIn, currency) === null}
                          onChange={(e) => update(row.key, { buyIn: e.target.value })}
                          {...amountProps}
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[13px] text-muted">
                        Cash-out
                        <input
                          value={row.cashOut}
                          aria-label={`Cash-out for ${row.name}`}
                          aria-invalid={out === null}
                          onChange={(e) => update(row.key, { cashOut: e.target.value })}
                          {...amountProps}
                        />
                      </label>
                    </div>
                  ) : tracksMoney ? (
                    <div className="grid grid-cols-2 items-end gap-2.5">
                      <div className="flex flex-col gap-1 text-[13px] text-muted">
                        Rebuys
                        <div className="flex min-h-11 items-center justify-between rounded-xl border border-line-strong px-1.5">
                          <IconButton
                            label={`One rebuy fewer for ${row.name}`}
                            disabled={row.rebuys === 0}
                            onClick={() => update(row.key, { rebuys: row.rebuys - 1 })}
                          >
                            <Minus className="size-4" />
                          </IconButton>
                          <span className="tabular text-base font-medium text-text">{row.rebuys}</span>
                          <IconButton
                            label={`One more rebuy for ${row.name}`}
                            disabled={row.rebuys >= 50}
                            onClick={() => update(row.key, { rebuys: row.rebuys + 1 })}
                          >
                            <Plus className="size-4" />
                          </IconButton>
                        </div>
                      </div>
                      <label className="flex flex-col gap-1 text-[13px] text-muted">
                        Prize
                        <input
                          value={row.cashOut}
                          aria-label={`Prize for ${row.name}`}
                          aria-invalid={out === null}
                          onChange={(e) => update(row.key, { cashOut: e.target.value })}
                          {...amountProps}
                        />
                      </label>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>

          {tracksMoney ? (
            <div className="tabular flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line-strong bg-raised px-4 py-3 text-sm">
              <span className="text-muted">
                {isTournament ? "Prize pool" : "Bought in"}{" "}
                <span className="font-medium text-text">{formatMoney(totals.moneyIn, currency)}</span>
                <span className="mx-2 text-faint">·</span>
                {isTournament ? "Paid out" : "Cashed out"}{" "}
                <span className="font-medium text-text">{formatMoney(totals.moneyOut, currency)}</span>
              </span>
              {totals.invalid ? (
                <span className="text-loss">Some amounts are not valid</span>
              ) : totals.imbalance === 0 ? (
                <span className="font-medium text-win">The table balances</span>
              ) : (
                <span className="font-medium text-gold-bright">
                  Off by {formatMoney(Math.abs(totals.imbalance), currency)}:{" "}
                  {totals.imbalance > 0 ? "more paid out than put in" : "money left on the table"}
                </span>
              )}
            </div>
          ) : null}
        </Card>
      ) : (
        <Card className="border-dashed px-5 py-8 text-center text-[15px] text-muted">
          Tap a player above to add them to the sheet.
        </Card>
      )}

      {reminder ? (
        <FormMessage tone="info">
          {reminder}{" "}
          <Link href={rulesHref(country)} target="_blank" className="underline underline-offset-2">
            See the rules
          </Link>
          .
        </FormMessage>
      ) : null}

      {error ? (
        <FormMessage tone={duplicateGameId ? "info" : "error"}>
          {error}
          {duplicateGameId ? (
            <span className="mt-2 flex flex-wrap items-center gap-3">
              <Link
                href={`/leagues/${leagueId}/sessions/${duplicateGameId}`}
                className="font-medium underline"
              >
                Open that session
              </Link>
              <button
                type="button"
                className="font-medium underline"
                onClick={() => submit(savingAs, true)}
              >
                This was a second game, log it anyway
              </button>
            </span>
          ) : null}
        </FormMessage>
      ) : null}

      <div className="flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-start">
        <Button onClick={() => submit("final")} disabled={pending}>
          {pending && savingAs === "final"
            ? "Saving…"
            : editing && initial?.status === "final"
              ? "Save changes"
              : editing
                ? "Save and finalise"
                : "Save results"}
        </Button>
        {!editing || initial?.status === "open" ? (
          <Button variant="secondary" onClick={() => submit("open")} disabled={pending}>
            {pending && savingAs === "open"
              ? "Saving…"
              : editing
                ? "Save, keep open"
                : "Save as open sheet"}
          </Button>
        ) : null}
      </div>
      {!editing || initial?.status === "open" ? (
        <p className="-mt-2 text-[13px] leading-snug text-muted sm:text-right">
          An open sheet lets each player add their own line. It counts on the
          leaderboard once it is finalised.
        </p>
      ) : null}
    </div>
  );
}

function IconButton({
  label,
  children,
  ...props
}: {
  label: string;
  children: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-line hover:text-text disabled:pointer-events-none disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  );
}
