import { relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------- */
/* Accounts (managed by Better Auth)                                           */
/* -------------------------------------------------------------------------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/* -------------------------------------------------------------------------- */
/* Pictures                                                                    */
/* -------------------------------------------------------------------------- */

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

/**
 * Small pictures (profile and league pictures), resized in the browser before
 * upload and stored in the database. Served from /api/images/[id].
 */
export const image = pgTable("image", {
  id: uuid("id").primaryKey().defaultRandom(),
  data: bytea("data").notNull(),
  contentType: text("content_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* -------------------------------------------------------------------------- */
/* Leagues                                                                     */
/* -------------------------------------------------------------------------- */

export type LeagueFormat = "cash" | "tournament";
export type SessionPolicy = "members" | "admins";

export const league = pgTable("league", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** A short line shown under the name, e.g. "Thursdays at Jonas's". */
  tagline: text("tagline"),
  /** Path of the league picture, e.g. /api/images/<id>. */
  image: text("image"),
  format: text("format").$type<LeagueFormat>().notNull(),
  /** ISO 4217 code. Display only: the platform never moves money. */
  currency: text("currency").notNull(),
  /** IANA time zone, used to decide which calendar day "today" is. */
  timezone: text("timezone").notNull().default("UTC"),
  /**
   * ISO 3166-1 code of the country the league plays in. Decides which local
   * rules are shown. Null on older leagues, which fall back to the time zone.
   */
  country: text("country"),
  inviteCode: text("invite_code").notNull().unique(),
  /** Who may start a session: any member, or admins only. */
  sessionPolicy: text("session_policy")
    .$type<SessionPolicy>()
    .notNull()
    .default("members"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PlayerRole = "admin" | "member" | "guest";
export type PlayerStatus = "active" | "left" | "removed";

/**
 * A person's identity inside one league. Results point here, not at the
 * account, so guests (no account), members who leave, and deleted accounts
 * all keep their history.
 */
export const leaguePlayer = pgTable(
  "league_player",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leagueId: uuid("league_id")
      .notNull()
      .references(() => league.id, { onDelete: "cascade" }),
    /** Null for guests and for players whose account was deleted. */
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    displayName: text("display_name").notNull(),
    role: text("role").$type<PlayerRole>().notNull().default("member"),
    status: text("status").$type<PlayerStatus>().notNull().default("active"),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (table) => [
    index("league_player_league_idx").on(table.leagueId),
    index("league_player_user_idx").on(table.userId),
    uniqueIndex("league_player_league_user_uq")
      .on(table.leagueId, table.userId)
      .where(sql`${table.userId} is not null`),
  ],
);

export const season = pgTable(
  "season",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leagueId: uuid("league_id")
      .notNull()
      .references(() => league.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** Inclusive calendar dates (YYYY-MM-DD) in the league's time zone. */
    startsOn: date("starts_on", { mode: "string" }).notNull(),
    endsOn: date("ends_on", { mode: "string" }).notNull(),
    /** Set once the end date has passed and final standings were recorded. */
    closedAt: timestamp("closed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("season_league_idx").on(table.leagueId, table.startsOn)],
);

export type GameStatus = "open" | "final";

/** One game night: the shared scoresheet. */
export const game = pgTable(
  "game",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leagueId: uuid("league_id")
      .notNull()
      .references(() => league.id, { onDelete: "cascade" }),
    seasonId: uuid("season_id")
      .notNull()
      .references(() => season.id, { onDelete: "cascade" }),
    playedOn: date("played_on", { mode: "string" }).notNull(),
    note: text("note"),
    /** Open sheets accept lines from members and do not count yet. */
    status: text("status").$type<GameStatus>().notNull().default("final"),
    /** Tournament buy-in in minor units; null when no money is tracked. */
    buyIn: integer("buy_in"),
    createdByPlayerId: uuid("created_by_player_id").references(
      () => leaguePlayer.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("game_league_idx").on(table.leagueId, table.playedOn),
    index("game_season_idx").on(table.seasonId),
  ],
);

/** One player's line on a scoresheet. All money is in minor units. */
export const gameResult = pgTable(
  "game_result",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    gameId: uuid("game_id")
      .notNull()
      .references(() => game.id, { onDelete: "cascade" }),
    playerId: uuid("player_id")
      .notNull()
      .references(() => leaguePlayer.id, { onDelete: "cascade" }),
    /** Cash: total bought in. Tournament: buy-in x (1 + rebuys). */
    buyIn: integer("buy_in").notNull().default(0),
    /** Cash: amount cashed out. Tournament: prize won. */
    cashOut: integer("cash_out").notNull().default(0),
    /** Tournament finishing position, 1 = winner. */
    position: integer("position"),
    rebuys: integer("rebuys").notNull().default(0),
    /** Stored so leaderboards are a plain SUM. */
    net: integer("net").notNull().default(0),
    points: integer("points").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("game_result_game_player_uq").on(table.gameId, table.playerId),
    index("game_result_player_idx").on(table.playerId),
  ],
);

export type ActivityType =
  | "league_created"
  | "member_joined"
  | "member_left"
  | "member_removed"
  | "role_changed"
  | "guest_linked"
  | "season_created"
  | "season_updated"
  | "season_ended"
  | "game_logged"
  | "game_opened"
  | "game_line_added"
  | "game_finalised"
  | "game_edited"
  | "game_deleted"
  | "invite_regenerated";

export const activity = pgTable(
  "activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leagueId: uuid("league_id")
      .notNull()
      .references(() => league.id, { onDelete: "cascade" }),
    /** Name is copied so the feed still reads after a player is merged. */
    actorName: text("actor_name"),
    type: text("type").$type<ActivityType>().notNull(),
    data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("activity_league_idx").on(table.leagueId, table.createdAt)],
);

/* -------------------------------------------------------------------------- */
/* Relations                                                                   */
/* -------------------------------------------------------------------------- */

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  players: many(leaguePlayer),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const leagueRelations = relations(league, ({ many }) => ({
  players: many(leaguePlayer),
  seasons: many(season),
  games: many(game),
}));

export const leaguePlayerRelations = relations(leaguePlayer, ({ one, many }) => ({
  league: one(league, {
    fields: [leaguePlayer.leagueId],
    references: [league.id],
  }),
  user: one(user, { fields: [leaguePlayer.userId], references: [user.id] }),
  results: many(gameResult),
}));

export const seasonRelations = relations(season, ({ one, many }) => ({
  league: one(league, { fields: [season.leagueId], references: [league.id] }),
  games: many(game),
}));

export const gameRelations = relations(game, ({ one, many }) => ({
  league: one(league, { fields: [game.leagueId], references: [league.id] }),
  season: one(season, { fields: [game.seasonId], references: [season.id] }),
  createdBy: one(leaguePlayer, {
    fields: [game.createdByPlayerId],
    references: [leaguePlayer.id],
  }),
  results: many(gameResult),
}));

export const gameResultRelations = relations(gameResult, ({ one }) => ({
  game: one(game, { fields: [gameResult.gameId], references: [game.id] }),
  player: one(leaguePlayer, {
    fields: [gameResult.playerId],
    references: [leaguePlayer.id],
  }),
}));
