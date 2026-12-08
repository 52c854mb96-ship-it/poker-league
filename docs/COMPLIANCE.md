# Compliance notes

The site will be run by a Norwegian company, so cookies, privacy, marketing
and the operator details follow Norwegian law. The rules for the poker games
themselves are those of the country a league plays in; see "Poker, country by
country".

What the law asks for, what the site does about it, and what is still open.
Sources were read on 8 December 2026. This is an engineering record, not
legal advice: for anything marked open, ask the authority named.

## Cookies

**Rule.** Ekomloven § 3-15 (in force 1 January 2025): storing or reading
information on a user's device needs prior information (what, why, who) and
consent to the GDPR standard. Exempt: what is strictly necessary to deliver a
service the user asked for.
[Lovdata](https://lovdata.no/dokument/NL/lov/2024-12-13-76/KAPITTEL_3).
Nkom decides what the rule covers; Datatilsynet supervises consent.

**Guidance.** Datatilsynet, "Samtykke til bruk av informasjonskapsler"
(3 April 2025),
[datatilsynet.no](https://www.datatilsynet.no/personvern-pa-ulike-omrader/internett-og-apper/bruk-av-informasjonskapsler-og-andre-sporingsteknologier/):

| Guidance | What the site does |
|---|---|
| With only exempt cookies you neither need nor should have a banner | No banner while `NEXT_PUBLIC_OPTIONAL_COOKIES` is empty |
| A reject option in the same layer as accept, comparable in size, colour and placement | "Only necessary" and "Accept all" sit side by side with identical styling (tested) |
| Pre-ticked boxes or switches are invalid | Every optional switch starts off (tested) |
| Scrolling or browsing on is never consent | The banner stays until answered and stores nothing (tested) |
| Withdrawing must be as easy as giving; a permanent link is recommended | "Cookie settings" in every footer; the banner says so |
| Say which cookies, why and who | `/cookies` lists every cookie; a test checks that signing in sets nothing else |

The choice is remembered for 180 days. No Norwegian guidance gives a period;
this is a cautious pick.

## Privacy

**Rule.** GDPR via personopplysningsloven. Datatilsynet's list of what a
privacy notice must contain:
[datatilsynet.no](https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/informasjon-og-apenhet/hva-skal-virksomheten-gi-informasjon-om/).

`/privacy` covers each item: controller and contact, each kind of data with
its purpose and legal basis, specific retention periods, named processors,
transfers outside the EEA, the data subject rights, and the right to complain
to Datatilsynet.

**Open, for the operator:**

- Set the operator name, address and contact email (see README). Until then
  the pages say the details will be published before launch.
- Accept the data processing agreements offered by Railway and Resend, and
  check each on [dataprivacyframework.gov](https://www.dataprivacyframework.gov/).
  The policy says transfers rest on the EU-US Data Privacy Framework where the
  provider is certified, otherwise on standard contractual clauses. That must
  be true for the providers actually used.
- The EU-US adequacy decision was upheld by the General Court in September
  2025 and is under appeal (C-703/25 P). Watch Datatilsynet's news for changes.

## Who is behind the site

**Rule.** Ehandelsloven § 8: a service provider must give name, address,
email, and organisation number and VAT status where registered, "enkelt og
direkte tilgjengelig". [Lovdata](https://lovdata.no/dokument/NL/lov/2003-05-23-35).

`/about`, `/terms` and `/privacy` show these once configured.

The operator will be a Norwegian AS, which the Act covers without doubt. The
details stay unset until the owner provides them.

## Poker, country by country

Norwegian rules are not applied to everyone. Each league has a country and the
league shows that country's rules.

**How a league gets its country.** From the IANA time zone of the device that
creates it (`Europe/Oslo` gives Norway), looked up in a table generated from
the tz database (`src/lib/time-zone-countries.ts`). Nobody is asked for their
location and no IP address is looked up, so no extra personal data is
processed. Admins can correct the country in league settings. Leagues created
before this existed fall back to their stored time zone.

**What the country changes.**

- The currency a new league starts in.
- A summary of the local rules above the scoresheet, with a link to a public
  page that lists the official sources (`/local-rules/<country>`).
- A reminder on the scoresheet when a game passes a number in those rules. It
  informs; it does not block.
- Where a regular money league is likely not allowed (Germany), the summary is
  open by default and suggests a points-only league.
- Every other country gets a notice that we have not checked its rules.

**Asking people to follow their own law.** Sign-up, creating a league and
joining a league each say that you agree to keep your games within the law
that applies where you play. The terms say the same.

**What every league gets, whatever the country.**

- The site keeps score only. No game is played on it and it moves no money.
  This is stated on the landing page, in the terms and on `/about`.
- Accounts are for people aged 18 and over (sign-up, terms, footer).
- `/responsible-play` gives ground rules and the helpline for each checked
  country.
- The terms forbid using the service to run poker as a business or to promote
  gambling services. The site links to no gambling operators.

### Countries checked on 8 December 2026

The entries live in `src/lib/rules.ts`. Only statements found in an official
source are in them; anything the sources leave open is listed as a caveat on
the public page. Re-read the sources before relying on an entry, and at least
once a year.

| Country | Rule in short | Main sources |
| --- | --- | --- |
| Norway | Allowed in a private home, at most 20 players, at most 1,000 kr per player per gathering, no professional character, 18+, no credit, no paid helper, not on digital platforms. | [Pengespilloven](https://lovdata.no/dokument/NL/lov/2022-03-18-12) §§ 7, 22; [pengespillforskriften](https://lovdata.no/dokument/SF/forskrift/2022-11-17-1978) §§ 13, 36 b; [Lotteritilsynet](https://lottstift.no/for-spillere/poker-i-norge/vilkar-for-private-pokerlag/) |
| Sweden | No licence needed when private, among people who are close, not organised or professional, not online, and for low amounts. No figures. | [Spellagen](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/spellag-20181138_sfs-2018-1138/) 3 kap. 4 § 2; [Spelinspektionen](https://www.spelinspektionen.se/spelare/spelform/Kortspel/) |
| Denmark | Games played privately for small amounts are outside the Gambling Act. The Criminal Code targets gambling as a business and in public places. No figures. | [Spilleloven](https://www.retsinformation.dk/eli/lta/2025/1182) § 2(3); [straffeloven](https://www.retsinformation.dk/eli/lta/2025/1294) §§ 203, 204; [Spillemyndigheden](https://spillemyndigheden.dk/virksomheder-og-foreninger/spil-der-kraever-en-tilladelse/spil-der-ikke-kraever-en-tilladelse) |
| United Kingdom | England, Wales and Scotland: private gaming is exempt if there is no charge for taking part and no public access. No stake or player limits. Northern Ireland has its own Order. | [Gambling Act 2005](https://www.legislation.gov.uk/ukpga/2005/19/schedule/15) s. 296 and Schedule 15; [Gambling Commission](https://www.gamblingcommission.gov.uk/public-and-players/guide/page/private-gambling-and-gaming) |
| Germany | Unlicensed public gambling is an offence for organisers and players, and habitual gambling in closed groups counts as public. A regular money league should assume it is covered. | [StGB § 284](https://www.gesetze-im-internet.de/stgb/__284.html), [§ 285](https://www.gesetze-im-internet.de/stgb/__285.html); [GlüStV 2021 § 3](https://www.gesetze-bayern.de/Content/Document/StVGlueStV2021-3) |

Things to re-check:

- Norway: pengespillforskriften § 36 was amended on 8 September 2026. The
  limits above match both Lovdata and Lotteritilsynet's page as of December
  2026; what the amendment changed was not looked into.
- Denmark: an amending act takes effect on 1 January 2027. It leaves § 2(3)
  alone but renumbers other sections.
- Sweden: a 2025 ministry memorandum proposes changes to the scope of the
  Gambling Act. Nothing enacted was found.
- Germany: a 2023 ministry paper proposed repealing §§ 284 to 287. Not enacted.
- United Kingdom: helpline coverage changed in 2026 (Wales has its own line).

### Open questions

No regulator in any of the five countries has published anything on recurring
leagues among friends, or on scorekeeping tools. For Norway, where the company
will sit, only Lotteritilsynet can answer:

- Whether a scorekeeping website could be seen as helping to offer gambling
  (§ 4), as a "digital platform" in the sense of § 22, or as a paid helper.
- Whether a recurring league among the same friends stays clear of
  "profesjonelt preg", given the regulator's wording against poker "med
  arrangør".
- Whether marketing the scoreboard could count as marketing gambling (§ 6).

A draft enquiry is in [lotteritilsynet-henvendelse.md](lotteritilsynet-henvendelse.md).
Lotteritilsynet asks for concrete questions by email to
postmottak@lottstift.no and states a processing time of up to one month. It
offers guidance, not binding advance rulings.

The equivalent questions for the other countries (does the site count as
"promotion" in Sweden, or as "providing facilities" in Germany or Great
Britain) have not been researched. They matter most if the site is marketed
in those countries.

## Marketing

- Pengespilloven § 6 forbids marketing gambling that is not permitted in
  Norway. When ads are switched on, block the gambling categories in the ad
  network's settings. `/about` already promises this.
- Markedsføringsloven § 8: marketing must be clearly identifiable as such.
  Forbrukertilsynet's social media guide says "Reklame" or "Annonse" is always
  clear enough and must be visible without searching or scrolling.
  [Guide](https://www.forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/someveiledning).
- Ehandelsloven § 9: it must be clear on whose behalf marketing is done.
- AI-generated video: the EU AI Act's labelling duty (article 50) does not yet
  apply generally in Norway, according to Nkom (10 August 2026), with a
  Norwegian bill aimed at spring 2027. It can still apply when content is used
  in the EU, and the platforms have their own labelling rules.
  [Nkom](https://nkom.no/ki/regulering/nye-krav-til-ki-merking-i-eu--hva-betyr-dette-for-norge).

## Advertising and consent, when ads are added

Google requires a consent tool it has certified for personalised ads in the
EEA. With a self-built banner, only non-personalised or limited ads are
eligible. Google's own consent message (AdSense, Privacy & messaging) is
certified and needs no code beyond the AdSense tag.
[Google](https://support.google.com/adsense/answer/13554116).

So there are two ways to switch ads on:

1. **Google's consent message.** Eligible for all ad types. Turn on its "Do
   not consent" option so refusing is one click on the first screen, and point
   the footer's "Cookie settings" at
   `googlefc.callbackQueue.push(googlefc.showRevocationMessage)`. Our own
   banner then stays off for ads.
2. **Our own banner** (`NEXT_PUBLIC_OPTIONAL_COOKIES=ads`). Simpler and fully
   under our control, but limited to non-personalised or limited ads.

Either way: ads on public pages only, never in the signed-in app. Google does
not allow ads on screens without publisher content.
