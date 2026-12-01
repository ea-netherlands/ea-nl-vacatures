/**
 * Listings no source carries, added by a curator from the page's URL. Read by
 * the `manual` adapter (../ingest/adapters/manual.ts); after the fetch they go
 * through stage one, the classifier and review like everything else.
 *
 * Add one here (or, without a deploy, with `src/scripts/add-listing.ts`). Give
 * only what the page does not reliably say itself: the title, who runs it,
 * where it is held. The page's own text is fetched and handed to the
 * classifier, so duration and pay need not be repeated. Removing an entry
 * stops it being refreshed; it does not take the listing off the board.
 */

import type { ManualListing } from '../ingest/adapters/manual'

/** EA Netherlands' own forms, as on ean-website's src/components/jobs/paths.ts */
const HIRING_FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLSeyqG01QY-2A3hSJGBK9DW2cIJokn-67mJw35zOoWCeSjVn8w/viewform'
const INCUBATOR_FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLScKAcj7_KeSNYtfX0AxyTiQklbafuYzMoDvgDUbRpX-a792ag/viewform'

export const MANUAL_LISTINGS: ManualListing[] = [
  {
    // On none of 80,000 Hours, Probably Good or EA Opportunities as of
    // 18 October 2026. Three months of one-to-one sessions alongside a
    // full-time job, at no cost; the page names no venue, and a programme
    // run as fortnightly check-ins is not one you travel for — hence Remote.
    // Rolling: starts November, then takes new participants monthly.
    url: 'https://steadrise.org/executive-catalyst',
    title: 'Executive Catalyst: Ops & Strategy',
    employerName: 'SteadRise',
    kind: 'programme',
    location: 'Remote',
    addedOn: '2026-10-18',
  },
  {
    // Not on the board from any source as of 9 November 2026. Europe's first
    // AI governance incubator: co-founder matching, a two-week sprint in
    // Brussels, a remote build phase, a London showcase, then a funding
    // runway (March to August 2027). Paid, at €4,000 a month, and well under
    // six months of programme, so NL-eligible wherever it is held. Needs the
    // right to work in Europe; Talos does not sponsor visas.
    url: 'https://www.talosnetwork.org/talos-incubator-europe',
    title: 'Talos Incubator Europe: found an AI governance organisation',
    employerName: 'Talos Network',
    kind: 'programme',
    applyUrl: 'https://www.guidedtrack.com/programs/dfepjzo/run',
    location: 'Remote (Europe), with sprints in Brussels and London',
    deadline: '2026-12-06',
    pay: '€4,000 per month',
    summary:
      'Incubator for founders of new AI governance organisations in Europe: co-founder matching, ~3 months building full-time on a stipend, then pitching for seed funding.',
    addedOn: '2026-11-09',
  },
  {
    // Careers for Animals asked EA Netherlands to share this call; added
    // 30 November 2026. Teams of three or four each run a half-day career
    // event (about 80 attendees) in their city in mid-June 2027, at about
    // 4 hours a week from mid-January to mid-July. The Netherlands is one of
    // five places; the others are kept in the location because the page
    // names them together. The €2,500 stipend is per team, not per person,
    // so it stays out of `pay`. A role, not a cohort you join to retrain:
    // hence job, not programme.
    url: 'https://www.careersforanimals.net/call/',
    title: 'Local organiser: run a Careers for Animals event in your city (2027)',
    employerName: 'Careers for Animals',
    kind: 'job',
    applyUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSdA93yfXzIK3RPBJhBvgKGyowQO-t8xQQyMB4ktP5XKJziH3w/viewform',
    location: 'Netherlands, Berlin, Brussels, London or the Rhine-Ruhr region',
    country: 'NL',
    deadline: '2026-12-22',
    summary:
      'Open call for local teams to organise a half-day Careers for Animals event in mid-June 2027: about 4 hours a week per person from mid-January to mid-July 2027. Event costs are covered, and each team gets a €2,500 stipend.',
    addedOn: '2026-11-30',
  },
  {
    // Careers for Animals asked EA Netherlands to share this; added
    // 30 November 2026. The role description is a PDF on Google Drive
    // (drive.google.com/file/d/1oxPsGnCH6n1ROV478Ay1QCRrxt7kWVFL), which this
    // adapter cannot read — it gets only Drive's viewer page — and the
    // organisation's site has no page for the volunteer roles. So the
    // summary carries the PDF's facts, and the page read is the homepage.
    // Both volunteer roles share that page and one apply form; the `role`
    // query keeps their external ids apart. The PDF names no location (the
    // flexibility it mentions is about hours), so none is given. The
    // allowance is €5.75 an hour, the Dutch maximum volunteer allowance; it
    // is left out of `pay`, where it would show as a salary.
    url: 'https://www.careersforanimals.net/?role=event-formats',
    title: 'Volunteer: generalist for new and online event formats',
    employerName: 'Careers for Animals',
    kind: 'job',
    applyUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSf2HvnI6aV-7KVrKd5hmpU6CP1HXJudomrbho6HfjmWu4GxCA/viewform',
    deadline: '2026-12-22',
    summary:
      "Volunteer role on Careers for Animals' international team, at least 3 hours a week at flexible times: research and shape a new event format (such as an online event, or one for a specific audience) for the second cohort in autumn 2027, write its playbook and materials, and support local organisers who run it. Volunteer allowance of €5.75 an hour. Careers for Animals runs in-person career events for people who want to help animals, after two editions in the Netherlands.",
    addedOn: '2026-11-30',
  },
  {
    // The second of the two volunteer roles in the same PDF; see the entry
    // above for why the homepage is the page read and why no location or
    // pay is given. Added 30 November 2026.
    url: 'https://www.careersforanimals.net/?role=promotion',
    title: 'Volunteer: promotion and social media',
    employerName: 'Careers for Animals',
    kind: 'job',
    applyUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSf2HvnI6aV-7KVrKd5hmpU6CP1HXJudomrbho6HfjmWu4GxCA/viewform',
    deadline: '2026-12-22',
    summary:
      "Volunteer role on Careers for Animals' international team, at least 3 hours a week at flexible times: write the LinkedIn and Instagram strategy and a promotion timeline per cohort, create and schedule posts for the main account, give local organisers ready-to-use promotion material, and help with the newsletter. Promotion for the first cohort starts around March 2027. Volunteer allowance of €5.75 an hour. Careers for Animals runs in-person career events for people who want to help animals, after two editions in the Netherlands.",
    addedOn: '2026-11-30',
  },

  // EA Netherlands' own 2027 hiring round, added 1 December 2026 at James's
  // request: no source carries our roles, so the board never showed them.
  // All seven point at the hiring page (or the incubator page); a `role`
  // query keeps their external ids apart, as for Careers for Animals, because
  // the page anchors are stripped when the URL is canonicalised. Facts are
  // from the page's copy (ean-website src/components/jobs/hiring-copy.en.ts
  // and incubator-copy.en.ts) as of PR #176. The board cannot parse hourly
  // rates, so freelance pay is in the summary, not `pay`. Pay for part-time
  // roles is the full-time figure, pro rata, as the page states it.
  {
    url: 'https://effectiefaltruisme.nl/en/join-our-team?role=events-and-community-manager',
    title: 'Events and community manager',
    employerName: 'EA Netherlands',
    kind: 'job',
    applyUrl: HIRING_FORM,
    location: 'Amsterdam, Netherlands (hybrid)',
    country: 'NL',
    deadline: '2026-12-14',
    pay: '€3,750–4,250 per month',
    summary:
      "Lead EA Netherlands' two 2027 conferences (EA Summit: Amsterdam on 10 April, about 200 people, and EAGxAmsterdam on 2–4 July, 500+ people) with the budget and the EAGx team, and run the community all year: the Amsterdam co-working office, unconferences, bridge events and online channels. 0.6–0.8 FTE, a 1-year contract from January or February 2027 with a view to extending; about €3,750–4,250 gross a month full-time, pro rata, plus 8% holiday allowance, or €35–45 an hour as a freelancer. Needs the right to work in the Netherlands. Rolling review.",
    addedOn: '2026-12-01',
  },
  {
    url: 'https://effectiefaltruisme.nl/en/join-our-team?role=eagx-and-summit-lead',
    title: 'EAGx and Summit lead (freelance)',
    employerName: 'EA Netherlands',
    kind: 'job',
    applyUrl: HIRING_FORM,
    location: 'Amsterdam, Netherlands (hybrid)',
    country: 'NL',
    deadline: '2026-12-14',
    summary:
      "Temporary freelance role leading EA Netherlands' two 2027 conferences and nothing else: EA Summit: Amsterdam (10 April, about 200 people) and EAGxAmsterdam (2–4 July, 500+ people), with support from the co-directors and CEA's EAGx team. Set goals, hold the budget, pick and lead the EAGx team and volunteers, run venue and suppliers. About 0.6–1.0 FTE, January to August 2027, at €22–28 an hour. The alternative to the events and community manager role: one person leads the conferences. Needs the right to work in the Netherlands. Rolling review.",
    addedOn: '2026-12-01',
  },
  {
    url: 'https://effectiefaltruisme.nl/en/join-our-team?role=eagx-team',
    title: 'EAGxAmsterdam 2027 team: production, content, admissions, communications or volunteers (freelance)',
    employerName: 'EA Netherlands',
    kind: 'job',
    applyUrl: HIRING_FORM,
    location: 'Amsterdam, Netherlands (hybrid)',
    country: 'NL',
    deadline: '2026-12-14',
    summary:
      'Five freelance roles running EAGxAmsterdam 2027 (2–4 July, 500+ people) with the conference lead: production (venue, AV, catering, about 250 hours), content (programme, speakers, about 270–300 hours), admissions (application review, about 180 hours), communications (promotion, social, ads, media, about 220 hours) and volunteers (about 50–60 hours). About February to July 2027, at €22–28 an hour. Needs the right to work in the Netherlands. Rolling review.',
    addedOn: '2026-12-01',
  },
  {
    url: 'https://effectiefaltruisme.nl/en/join-our-team?role=education-and-careers-officer',
    title: 'Education and careers officer',
    employerName: 'EA Netherlands',
    kind: 'job',
    applyUrl: HIRING_FORM,
    location: 'Amsterdam, Netherlands (hybrid)',
    country: 'NL',
    deadline: '2027-01-17',
    pay: '€3,750–4,250 per month',
    summary:
      'Run the EA Netherlands programmes that introduce people to effective altruism and help them into high-impact careers (the EA fellowship and career programmes). 0.6 FTE from January to the end of June 2027, extension depending on funding; about €3,750–4,250 gross a month full-time, pro rata, plus 8% holiday allowance, or €35–45 an hour as a freelancer. Needs the right to work in the Netherlands. Rolling review.',
    addedOn: '2026-12-01',
  },
  {
    url: 'https://effectiefaltruisme.nl/en/join-our-team?role=junior-generalist',
    title: 'Junior generalist',
    employerName: 'EA Netherlands',
    kind: 'job',
    applyUrl: HIRING_FORM,
    location: 'Amsterdam, Netherlands (hybrid)',
    country: 'NL',
    deadline: '2027-01-17',
    pay: '€24,000–28,000 per year',
    summary:
      "Work with EA Netherlands' co-directors on whatever matters most that month; suits someone early in their career who learns fast. 0.4–0.8 FTE for 6 to 12 months; €24,000–28,000 a year at 0.8 FTE, pro rata, plus 8% holiday allowance. Needs the right to work in the Netherlands. Rolling review.",
    addedOn: '2026-12-01',
  },
  {
    url: 'https://effectiefaltruisme.nl/en/incubator?role=incubator-lead',
    title: 'Incubator lead (if funded)',
    employerName: 'EA Netherlands',
    kind: 'job',
    applyUrl: INCUBATOR_FORM,
    location: 'Netherlands',
    country: 'NL',
    deadline: '2026-12-14',
    pay: '€6,000–7,000 per month',
    summary:
      "EA Netherlands is applying to Coefficient Giving (funding application due 18 December, decision expected by the end of April 2027) to start an incubator that launches new organisations and projects from the Netherlands, from policy to growth. It is looking for a lead with significant experience in the fields it would incubate in. Employed, full-time for 2–3 years if funded, at about €6,000–7,000 gross a month plus 8% holiday allowance. The same form also takes interest in incubator staff, founder and adviser roles. Rolling review.",
    addedOn: '2026-12-01',
  },
  {
    url: 'https://effectiefaltruisme.nl/en/join-our-team?role=office-and-community-volunteer',
    title: 'Volunteer: office and community',
    employerName: 'EA Netherlands',
    kind: 'job',
    location: 'Amsterdam, Netherlands',
    country: 'NL',
    summary:
      "Volunteer role keeping EA Netherlands' Amsterdam co-working office running: welcome co-workers and help organise meetups and unconferences. 1–2 days a week from December 2026, with a €200 monthly volunteer allowance. Apply by email to info@effectiefaltruisme.nl and office@effectiefaltruisme.nl; rolling, no deadline.",
    addedOn: '2026-12-01',
  },
]
