# Compliance notes (Norway)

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

**Open:** whether the Act covers a private individual's free, ad-funded site
is not settled in the text. Publishing the details anyway is the safe choice
and is also what an ad network's reviewers look for.

## Poker

**Rule.** Pengespilloven § 22 and pengespillforskriften § 36 b allow poker for
money without a licence in a private home, with at most 20 players, at most
1,000 kroner staked per player per gathering, and no professional character.
Not on digital platforms, no paid helper, 18-year limit (§ 7; § 13 of the
regulation).
[Act](https://lovdata.no/dokument/NL/lov/2022-03-18-12),
[regulation](https://lovdata.no/dokument/SF/forskrift/2022-11-17-1978),
[Lotteritilsynet](https://lottstift.no/for-spillere/poker-i-norge/vilkar-for-private-pokerlag/).

What the site does:

- It keeps score only. No game is played on it and it moves no money. This is
  stated on the landing page, in the terms and on `/about`.
- Accounts are for people aged 18 and over (sign-up, terms, footer).
- `/guides/home-poker-in-norway` summarises the conditions with links to the
  sources, and says plainly what is not settled.
- The scoresheet shows a reminder when a sheet in kroner passes 1,000 kr for
  one player or 20 players. It informs; it does not block.
- `/responsible-play` gives ground rules and the Hjelpelinjen contact details.
- The terms forbid using the service to run poker as a business or to promote
  gambling services. The site links to no gambling operators.

**Open, and only Lotteritilsynet can answer:**

- Whether a scorekeeping website could be seen as helping to offer gambling,
  or as a "digital platform" in the sense of § 22. Nothing published addresses
  tools of this kind either way.
- Whether a recurring league among the same friends stays clear of
  "profesjonelt preg", given the regulator's wording against poker "med
  arrangør".

A short written question to Lotteritilsynet before public promotion would
settle both.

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
