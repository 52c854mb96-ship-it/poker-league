import { countryName } from "./countries";
import { formatMoney } from "./money";

/**
 * What a country's law says about friends playing poker for money at home,
 * for the countries we have read the official sources for. A league shows the
 * entry for the country it is played in; everywhere else gets a general
 * notice. Every statement here must be traceable to a linked source, and
 * docs/COMPLIANCE.md records what was read and when.
 */
export type LocalRules = {
  /** ISO 3166-1 alpha-2 code. */
  country: string;
  /** Last part of the public page's address, e.g. /local-rules/sweden. */
  slug: string;
  /** The date the sources were last read. */
  checked: string;
  /** Whether friends may play for money at home, in one sentence. */
  summary: string;
  /** The conditions, each short enough to read at the table. */
  conditions: string[];
  /** Numbers the scoresheet can compare a game against. */
  limits: {
    maxPlayers?: number;
    /** The most one player may put in during one gathering. */
    maxStake?: { minor: number; currency: string };
  };
  /** Points the official texts leave open or that deserve care. */
  caveats: string[];
  minimumAge: number | null;
  helpline: { name: string; detail: string; href: string } | null;
  sources: { label: string; href: string }[];
  /** A longer article about this country, where there is one. */
  guide?: string;
  /**
   * Set where a regular league for money is likely to fall foul of the law.
   * The league then opens the rules by default and suggests playing for points.
   */
  pointsOnly?: boolean;
};

const RULES: LocalRules[] = [
  {
    country: "NO",
    slug: "norway",
    checked: "2026-12-08",
    summary:
      "Friends may play poker for money at home without a licence, but only inside fixed limits.",
    conditions: [
      "Play in a private home. Workplaces, pubs, clubs and hotel rooms do not count.",
      "At most 20 players in one gathering, with nobody swapped in for players who leave.",
      "At most 1,000 kr staked per player per gathering, rebuys included.",
      "Everyone at the table is 18 or older.",
      "Nobody is paid to run the game or to deal, and it is not organised as an event or a club.",
      "No play on credit.",
      "At a real table. The exception does not cover games on digital platforms.",
    ],
    limits: { maxPlayers: 20, maxStake: { minor: 1000 * 100, currency: "NOK" } },
    caveats: [
      "The rules are written about single gatherings. They do not mention leagues or seasons, and we have found no official guidance on a recurring league among friends.",
      "The regulator recommends tournament form with one buy-in and no rebuys, as advice rather than a rule.",
    ],
    minimumAge: 18,
    helpline: {
      name: "Hjelpelinjen",
      detail: "800 800 40, weekdays 09:00 to 18:00",
      href: "https://hjelpelinjen.no/",
    },
    sources: [
      {
        label: "Lotteritilsynet: Vilkår for private pokerlag",
        href: "https://lottstift.no/for-spillere/poker-i-norge/vilkar-for-private-pokerlag/",
      },
      {
        label: "Pengespilloven, sections 7 and 22",
        href: "https://lovdata.no/dokument/NL/lov/2022-03-18-12",
      },
      {
        label: "Pengespillforskriften, sections 13 and 36",
        href: "https://lovdata.no/dokument/SF/forskrift/2022-11-17-1978",
      },
    ],
    guide: "/guides/home-poker-in-norway",
  },
  {
    country: "SE",
    slug: "sweden",
    checked: "2026-12-08",
    summary:
      "No licence is needed for poker among friends when the game is private, not organised, not online and played for low amounts. The law gives no figures.",
    conditions: [
      "A private setting, among people who are close to each other.",
      "No organised or professional character.",
      "Low amounts. The law sets no figure. The government’s own example is a card game at a family dinner with symbolic stakes.",
      "At a real table, not online.",
    ],
    limits: {},
    caveats: [
      "All four conditions must be met. If one fails, the game needs a licence, and running a game without one is an offence under the Gambling Act.",
      "No official source says whether a regular league with a leaderboard counts as “organised”. The official examples, a family dinner and games within the family or among close relatives, are narrower than a standing league among friends.",
      "There is no fixed amount for “low amounts” and no maximum number of players.",
      "The 18-year limit in the Gambling Act is written for games that need a licence. We found no stated age rule for private games. Poker League is for adults in any case.",
    ],
    minimumAge: null,
    helpline: {
      name: "Stödlinjen",
      detail: "020-81 91 00, weekdays, free and anonymous",
      href: "https://stodlinjen.se/",
    },
    sources: [
      {
        label: "Spellagen (2018:1138), chapter 3, section 4",
        href: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/spellag-20181138_sfs-2018-1138/",
      },
      {
        label: "Spelinspektionen: Kortspel",
        href: "https://www.spelinspektionen.se/spelare/spelform/Kortspel/",
      },
      {
        label: "Spelinspektionen: När krävs det inte licens?",
        href: "https://www.spelinspektionen.se/spelare/spelform/nar-kravs-det-inte-licens/",
      },
    ],
  },
  {
    country: "DK",
    slug: "denmark",
    checked: "2026-12-08",
    summary:
      "Games played privately for small amounts fall outside the Gambling Act, so friends may play poker at home without a licence. The law gives no figures.",
    conditions: [
      "A private home, for entertainment, with family or a small group of friends.",
      "Small amounts. The law sets no figure.",
      "A closed circle. A home that lets in a random circle of people can count as a public place.",
      "Nobody makes a living from the game or from promoting it.",
      "Not in a pub, restaurant or other place open to the public, and not as a club that takes payment for taking part.",
    ],
    limits: {},
    caveats: [
      "No official source addresses a regular league among friends. The Criminal Code is aimed at gambling run as a business, in public places, or in associations that are open to anyone or charge for taking part.",
      "There is no fixed amount for “small amounts” and no maximum number of players.",
      "The limits you may have seen, such as a 400 kr. buy-in and a 20,000 kr. prize pool, apply to licensed public poker tournaments, not to private games.",
      "You must be 18 for most gambling in Denmark. We found no stated age rule for private games. Poker League is for adults in any case.",
    ],
    minimumAge: null,
    helpline: {
      name: "StopSpillet",
      detail: "70 22 28 25, Monday to Thursday 9 to 21, Friday 9 to 17, free and confidential",
      href: "https://www.stopspillet.dk/",
    },
    sources: [
      {
        label: "Spilleloven (the Gambling Act), section 2(3)",
        href: "https://www.retsinformation.dk/eli/lta/2025/1182",
      },
      {
        label: "Straffeloven (the Criminal Code), sections 203 and 204",
        href: "https://www.retsinformation.dk/eli/lta/2025/1294",
      },
      {
        label: "Spillemyndigheden: Spil der ikke kræver en tilladelse",
        href: "https://spillemyndigheden.dk/virksomheder-og-foreninger/spil-der-kraever-en-tilladelse/spil-der-ikke-kraever-en-tilladelse",
      },
      {
        label: "Spillemyndigheden: Offentlige pokerturneringer",
        href: "https://spillemyndigheden.dk/virksomheder-og-foreninger/spil-der-kraever-en-tilladelse/offentlige-pokerturneringer",
      },
    ],
  },
  {
    country: "GB",
    slug: "united-kingdom",
    checked: "2026-12-08",
    summary:
      "In England, Wales and Scotland friends may play poker for money in private without a licence, as long as nobody charges for it and the public cannot walk in.",
    conditions: [
      "No charge for taking part: no entry or admission fee, and no rake or other cut from stakes or winnings. The buy-in itself is not a charge.",
      "Nobody makes a profit from running the game, not even for charity.",
      "Not in a place the public has access to.",
      "Players play each other on equal terms, with no bank.",
      "The Gambling Act sets no limit on stakes, prizes or the number of players for private gaming.",
    ],
    limits: {},
    caveats: [
      "Northern Ireland has its own law, the Betting, Gaming, Lotteries and Amusements (Northern Ireland) Order 1985. It also prohibits any charge or levy on a game and gaming in public places. We found no official guidance on home poker there.",
      "No official source addresses a regular league among friends. The Gambling Commission warns that people who join a “club” only to get into a game are likely to still count as members of the public.",
      "Whether money held back from each night for an end-of-season prize counts as a stake or as a deduction is not addressed officially. Paying for food or trophies out of buy-ins risks counting as a charge.",
      "The Act’s under-18 offences do not apply to private gaming. Poker League is for adults in any case.",
    ],
    minimumAge: null,
    helpline: {
      name: "National Gambling Helpline",
      detail:
        "0808 8020 133, free, day and night (England and Scotland). Wales: 0808 2819 265. Northern Ireland: 08000 886 725",
      href: "https://www.gamcare.org.uk/",
    },
    sources: [
      {
        label: "Gambling Act 2005, Schedule 15 (private gaming and betting)",
        href: "https://www.legislation.gov.uk/ukpga/2005/19/schedule/15",
      },
      {
        label: "Gambling Act 2005, section 296",
        href: "https://www.legislation.gov.uk/ukpga/2005/19/section/296",
      },
      {
        label: "Gambling Commission: Private gambling and gaming",
        href: "https://www.gamblingcommission.gov.uk/public-and-players/guide/page/private-gambling-and-gaming",
      },
      {
        label: "Gambling Commission: Poker as private gaming",
        href: "https://www.gamblingcommission.gov.uk/guidance/guidance-to-licensing-authorities/part-29-poker-as-private-gaming",
      },
      {
        label: "Betting, Gaming, Lotteries and Amusements (Northern Ireland) Order 1985, Part III",
        href: "https://www.legislation.gov.uk/nisi/1985/1204/part/III/chapter/I",
      },
    ],
  },  {
    country: "DE",
    slug: "germany",
    checked: "2026-12-08",
    summary:
      "German criminal law treats gambling in a closed group as public, and so as an offence without a permit, when the group gambles habitually. A league that plays for money on a regular schedule should assume this applies. Play for points.",
    conditions: [
      "Organising a public game of chance without a permit is an offence, and so is taking part in one (Criminal Code, sections 284 and 285).",
      "Games in clubs or closed groups that gamble habitually count as public.",
      "The authorities treat poker played for a stake as a game of chance.",
      "Poker with no stake, where the only prize is the honour of winning, is not gambling.",
    ],
    limits: {},
    caveats: [
      "No official source says whether a group of friends that meets regularly is such a closed group. On the wording, a fixed group that plays for money on a schedule is what the rule describes, so we do not treat a money league as outside it.",
      "There is no confirmed safe threshold for small stakes. Authorities and courts have taken different positions.",
      "A single game among friends that is not open to others is outside the wording of these sections, but no official source says so in those terms.",
      "Minors may not take part in public gambling. Poker League is for adults in any case.",
    ],
    minimumAge: null,
    helpline: {
      name: "BIÖG-Beratungstelefon zur Glücksspielsucht",
      detail:
        "0800 1 37 27 00, Monday to Thursday 10 to 22, Friday to Sunday 10 to 18, free and anonymous",
      href: "https://www.check-dein-spiel.de/",
    },
    sources: [
      {
        label: "Strafgesetzbuch (Criminal Code), section 284",
        href: "https://www.gesetze-im-internet.de/stgb/__284.html",
      },
      {
        label: "Strafgesetzbuch (Criminal Code), section 285",
        href: "https://www.gesetze-im-internet.de/stgb/__285.html",
      },
      {
        label: "Glücksspielstaatsvertrag 2021, section 3",
        href: "https://www.gesetze-bayern.de/Content/Document/StVGlueStV2021-3",
      },
      {
        label: "Gemeinsame Glücksspielbehörde der Länder: Was sind öffentliche Glücksspiele?",
        href: "https://www.gluecksspiel-behoerde.de/de/fuer-spielende/informationen-fuer-spielende-faqs/faq-gluecksspielarten",
      },
    ],
    pointsOnly: true,
  },
];

const BY_COUNTRY = new Map(RULES.map((rules) => [rules.country, rules]));

/** Every country with checked rules, sorted by name. */
export const LOCAL_RULES: LocalRules[] = [...RULES].sort((a, b) =>
  countryName(a.country).localeCompare(countryName(b.country)),
);

/** The checked rules for a country, or null when we have not read them. */
export function rulesFor(country: string | null): LocalRules | null {
  return (country && BY_COUNTRY.get(country)) || null;
}

export function rulesBySlug(slug: string): LocalRules | null {
  return RULES.find((rules) => rules.slug === slug) ?? null;
}

/** The page that explains a country's rules; the overview when unchecked. */
export function rulesHref(country: string | null): string {
  const rules = rulesFor(country);
  return rules ? `/local-rules/${rules.slug}` : "/local-rules";
}

/** Shown wherever a league has a country we have not checked. */
export function uncheckedNotice(country: string | null): string {
  const where = country ? countryName(country) : "your country";
  return `We have not checked the rules for ${where}. Laws on playing cards for money differ between countries, and sometimes between regions. Find out what applies where you play before money goes on the table.`;
}

/**
 * A line for the scoresheet when a game goes past a number in the local
 * rules. It is a reminder, never a block: the app records what happened and
 * does not police the game. Stakes are only compared when the league keeps
 * score in the currency the limit is written in.
 */
export function sheetReminder(
  country: string | null,
  sheet: {
    currency: string;
    /** The most any one player put in, in minor units. */
    largestStake: number;
    players: number;
  },
): string | null {
  const rules = rulesFor(country);
  if (!rules) return null;
  const { maxPlayers, maxStake } = rules.limits;
  const stakeLimit = maxStake && maxStake.currency === sheet.currency ? maxStake : null;
  const stake = stakeLimit ? formatMoney(stakeLimit.minor, stakeLimit.currency) : "";

  const overStake = stakeLimit !== null && sheet.largestStake > stakeLimit.minor;
  const overPlayers = maxPlayers !== undefined && sheet.players > maxPlayers;
  if (!overStake && !overPlayers) return null;

  const over = [
    overStake ? `more than ${stake} staked by one player` : null,
    overPlayers ? `more than ${maxPlayers} players` : null,
  ].filter(Boolean);
  const allowed = [
    stakeLimit ? `${stake} per player per gathering` : null,
    maxPlayers !== undefined ? `${maxPlayers} players` : null,
  ].filter(Boolean);
  return `This sheet has ${over.join(" and ")}. In ${countryName(rules.country)}, private poker for money is only allowed up to ${allowed.join(" and ")}.`;
}
