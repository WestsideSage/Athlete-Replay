__Athlete Replay — MVP v2__

*Synthesized rewrite based on three independent reviews*

# __0\. How to read this document__

This is a rewrite of the original MVP plan, synthesized from three independent reviews \(Claude, Gemini Pro 3\.1, and ChatGPT\)\. Where the reviews converged, that consensus is now load\-bearing\. Where they diverged, the more disciplined option was chosen\. The goal is operational: enough specificity that this can hand off cleanly to a coding assistant for the actual build\.

The original docs were a mission\. This is a plan\.

# __1\. The core consensus from three reviews__

All three reviewers landed in nearly the same place\. The headline is: the instinct is right, the founder\-market fit is real, and the recruiting\-first sequencing is correct — but the launch story is too broad, the coach side is hand\-waved, the operations are heavier than the docs admit, and there are no success metrics\. Six points showed up in every single review:

- __Narrow the wedge\. __"Women athletes" is a mission, not a launch segment\. Pick a tight niche with acute pain and founder credibility\.
- __Solve the cold start\. __Marketplaces die on the supply side that won't show up\. In recruiting that's the coaches, and there is currently no plan for them\.
- __Start concierge, not platform\. __Manually deliver the first 20 packages before writing a line of marketplace code\. Let the workflow tell you what to productize\.
- __Justify the price\. __$400 is asserted, not justified\. Tension with the mission and tension with incumbent pricing both need a real answer\.
- __Cut the long\-term sprawl\. __Clinics, campus retreats, scholarship funds, storefronts — none of that belongs in the launch pitch\. Park it\.
- __Define success in numbers\. __The pilot needs a kill / scale / pivot bar before it starts, not after\.

# __2\. Repositioning the wedge__

## __2\.1 Launch segment__

The original docs target "women athletes" across school, college, and pro\. The rewrite narrows this dramatically:

__Launch segment: __JUCO women's basketball players in the four\-year transfer window, in the Pacific Northwest \(WA / OR / ID\), in the 2026–2027 recruiting cycle\.

This is the sharpest possible niche the founder can credibly own\. The pain is acute \(the JUCO transfer window is short, chaotic, and badly served by every existing recruiting platform\)\. The founder's lived experience maps directly\. The geography is small enough for personal coach outreach\. And basketball as a sport has well\-defined measurables, film conventions, and a recruiting calendar that the product can hook into\.

"Women athletes everywhere" is the eventual market\. JUCO women's basketball transfers in the PNW is the beachhead\.

## __2\.2 Repositioning statement__

Replace the current pitch language with one sentence:

*Athlete Replay helps JUCO women's basketball players turn the chaos of the transfer window into coach\-ready opportunities through verified profiles, fit\-based packaging, and direct outreach support — built by someone who has lived it\.*

Everything else in the pitch should ladder up to that sentence\. Health and wellbeing, the broader community, NIL, long\-term futures — all of that gets one paragraph at the end of the deck as "where this goes," not as the pitch itself\.

# __3\. The MVP, restated__

## __3\.1 What we are actually building__

Not a marketplace\. Not on day one\. The MVP is a high\-trust concierge service with a thin software layer, structured so the workflow can be progressively productized as it stabilizes\.

Three things exist on day one:

- __The Prospect Package \(concierge\)\. __A founder\-delivered recruiting toolkit for one athlete: film cut\-up, role and fit assessment, Prospect Card, target program list with Best\-Fit reasoning, and a sequenced outreach campaign run through the athlete's own email\.
- __The Athlete Intake App \(lightweight\)\. __A web form that collects everything needed to produce the Prospect Package\. This is the only software that exists at launch\.
- __The Coach Preview Page \(lightweight\)\. __A private, link\-shareable, mobile\-friendly Prospect Card that coaches can open in 30 seconds without creating an account\.

That's it\. No coach portal\. No search\. No discovery\. No community\. No memberships\. No login system for coaches\. The marketplace is what we're building toward — it's not what we launch with\.

## __3\.2 Why this matters__

ChatGPT's review made the sharpest version of this point: the original docs toggle between platform language and service language\. A marketplace implies scale and automation; a recruiting package implies hands\-on support\. At launch, the believable version is the service\. The platform layer earns its existence by being demanded by the workflow, not by being assumed at the start\.

Practically: the founder will deliver the first 15–25 packages by hand\. Every repeated motion in that work becomes a candidate for software\. Every motion that doesn't repeat stays manual\. This is how the product avoids building a coach portal that nobody logs into\.

# __4\. Solving the coach cold\-start problem__

This is the issue every reviewer flagged as the highest\-priority risk, and the original docs do not address it at all\. The MVP rewrite has to\.

## __4\.1 The reframe__

In the concierge model, coaches are not users of a portal — they are recipients of a curated outreach\. They never have to log in to anything\. They get an email from a real athlete \(sent through her own email account, with the founder's behind\-the\-scenes help\) containing a one\-link Coach Preview Page\. The page works on any phone, requires no account, and takes 30 seconds to skim\.

This eliminates the cold\-start problem entirely for the launch phase\. Coach "adoption" is not required\. The product is sold to athletes, the work is done by the founder, and the coach experience is intentionally frictionless because there is no coach product yet\.

## __4\.2 The coach acquisition plan \(for the eventual platform\)__

When and only when the concierge workflow has produced enough Prospect Cards that coaches start asking how to see more of them — that's the signal to build the coach side\. At that point, the acquisition plan is:

- Free for coaches forever\. The athletes are the paying side\. This is non\-negotiable\.
- Personal onboarding by the founder, in person where possible, starting with PNW four\-year programs \(UW, WSU, Gonzaga, Seattle U, Portland, Oregon, Oregon State, plus the relevant D2 and NAIA programs\)\.
- The pitch is not "join our network\." The pitch is "here are five athletes from this cycle who match your stated needs — want to see more like them?"
- First 10 coaches get a public thank\-you, a shoutout in the pitch, and a permanent founding\-coach badge\.

None of that work happens until the athlete\-side concierge has produced real outcomes worth showing\.

# __5\. Verification and trust model__

The original docs use the word "verified" repeatedly without saying what it means\. ChatGPT flagged this as a high\-priority gap\. Here is the concrete model:

__Athletes — what gets verified, by whom, how__

- __Identity\. __Government ID \+ selfie, reviewed manually during the concierge phase\. \(Eventually: third\-party KYC like Stripe Identity or Persona\.\)
- __Enrollment\. __Current school, division, and class year confirmed against an official roster page or coach reference\.
- __Film authenticity\. __Founder reviews film for the obvious red flags \(mismatched jerseys, edited footage, suspicious cut points\)\. For pilot scale this is manual\.
- __Academics\. __Self\-reported GPA and test scores at intake, with a note that academic claims will be confirmed via transcript before any coach outreach goes out\.
- __Intent\. __Athlete signs a one\-page intent statement listing target schools, geographic preferences, and academic priorities\. This becomes the input to the Best\-Fit Profile\.

__Coaches — what gets verified \(Phase 2 only\)__

- Active employment at a verified college program, confirmed via official \.edu email and a phone call from the founder\.
- No third\-party recruiting services or scouts allowed\. Coaches only\.

# __6\. Pricing — revised__

All three reviews flagged the $400 single price as a problem\. It's high relative to incumbents, it sits awkwardly with the mission, and it shuts out the athletes who need this most\. The rewrite splits pricing into a tier system that resolves both tensions:

__Tier__

__Price__

__What's included__

Prospect Package

$249

Full concierge: intake, film review, Prospect Card, Best\-Fit target list, 3\-message outreach sequence, founder QA\. Athlete owns the materials\.

Sponsored Seat

$0 to athlete

Same package, paid for by a club, AAU program, school, or named sponsor\. Two sponsored seats per ten paid seats during the pilot\.

Self\-Serve Card

$49

Athlete fills in the intake themselves and gets the templated Prospect Card and outreach templates without founder review\. Available after the concierge workflow is templated\.

ARN Membership

$9\.99/mo

Deferred to Phase 3\. Not part of launch\. Bundled free for Prospect Package buyers when it ships\.

The drop from $400 to $249 reflects a realistic estimate of what an athlete in the JUCO segment will actually pay for an unproven service from a new founder\. The Sponsored Seat tier resolves the mission tension and creates a B2B sales surface \(clubs, AAU programs\) without forcing the founder to pivot to enterprise\.

# __7\. Unit economics — what's actually sustainable__

The original doc was silent on this\. Here is the back\-of\-envelope so the founder doesn't burn out delivering packages at a loss:

- Estimated founder time per Prospect Package: 4–6 hours \(intake review, film cut, target list research, Prospect Card design, outreach drafting, QA\)\.
- At $249 per package and 5 hours of work, that's roughly $50/hr in gross revenue — viable as a side income, not viable as a full salary\.
- Implication: the concierge phase is for learning, not for living\. The founder needs either \(a\) a small batch \(10–20 packages\) at this level, then \(b\) software that drops package time below 90 minutes, OR \(c\) enough Sponsored Seats from clubs to make volume work\.
- The Self\-Serve Card at $49 is the eventual margin product — software does most of the work, founder reviews only flagged cases\.

# __8\. Data schemas \(for the build\)__

This is the section to hand directly to a coding assistant\. Two schemas matter at launch\.

## __8\.1 Athlete intake schema__

Athlete \{

  id: uuid

  // Identity

  firstName, lastName, dateOfBirth, pronouns

  email, phone

  // Enrollment

  currentSchool, division, classYear, expectedGradDate

  yearsOfEligibilityRemaining

  // Athletic profile

  primaryPosition: enum\('PG','SG','SF','PF','C'\)

  secondaryPosition?: enum\(\.\.\.\)

  height \(in\), weight \(lb\), wingspan?

  dominantHand

  // Performance

  ppg, rpg, apg, spg, bpg, fgPct, threePtPct, ftPct

  statSeason, statSource \(URL or upload\)

  // Film

  filmLinks: \[\{ url, label, season \}\]

  // Academic

  cumulativeGPA, satScore?, actScore?

  intendedMajor, academicPriorities\[\]

  // Intent

  targetDivisions: enum\[\]\('D1','D2','D3','NAIA'\)

  geographicPreferences: string\[\]

  programSizePreference, climateOk, costSensitivity

  // Verification status

  idVerified: bool, transcriptVerified: bool, filmReviewed: bool

  intakeCompletedAt: timestamp

\}

## __8\.2 Program / coach schema \(Phase 2\)__

Program \{

  id: uuid

  schoolName, division, conference, location

  headCoach, recruitingCoordinator

  // Roster needs

  openScholarships, walkOnSpots

  positionsNeeded: enum\[\]

  classYearsRecruiting: int\[\]

  // Style / fit signals

  playStyle: tags\[\]   // 'pace', 'pack\-line\-d', 'motion', etc\.

  academicProfile: \{ avgGPA, avgTestScore, majorsOffered \}

  // Verification

  verifiedCoachEmails: string\[\]

  verifiedAt: timestamp

\}

## __8\.3 The match output \(the thing the package produces\)__

ProspectMatch \{

  athleteId, programId

  fitScore: 1\-100   // computed, not displayed as ranking

  fitReasons: string\[\]   // human\-readable: 'needs PG class of 2027',

                         // 'academic profile aligns', 'in target geo'

  outreachStatus: enum\('not\_sent','drafted','sent','responded','passed'\)

  notes

\}

Note that fitScore is internal — the athlete and coach see fitReasons in plain language\. This honors the "clarity and fit, not ranking" positioning while still giving the system something to sort by\.

# __9\. Tech architecture__

Gemini's recommendation of React \+ heavily\-typed TypeScript is the right call for this kind of schema\-driven product, where the same data shapes appear in intake forms, the Prospect Card, the matching engine, and \(eventually\) the coach search\. Concrete stack:

- __Frontend: __Next\.js \(React\) with TypeScript\. Server components for the Coach Preview Page \(so it loads fast on a coach's phone with no JS overhead\)\.
- __Styling: __Tailwind\. Ship fast, redesign later\.
- __Backend: __Next\.js API routes for the concierge phase; move to a dedicated service only when complexity demands it\.
- __Database: __Postgres \(Supabase or Neon are both fine\)\. Drizzle or Prisma for the ORM\.
- __Auth: __Athlete\-only at launch\. Magic\-link email auth \(Auth\.js or Clerk\)\. No coach auth at all in Phase 1\.
- __File storage: __Supabase Storage or S3 for film uploads, transcripts, ID images\.
- __Email: __Resend or Postmark for transactional\. Outreach emails get drafted in the platform but sent from the athlete's own Gmail / school account, manually, during the concierge phase\. Do not build an email\-sending pipeline yet — it creates spam\-list and deliverability problems\.
- __Payments: __Stripe Checkout\. Single product at launch\.
- __Monitoring: __Sentry from day one\. PostHog for product analytics\.

What is explicitly NOT in the launch stack: search infrastructure \(Elasticsearch, Algolia, etc\.\), recommendation engines, video processing, mobile apps, push notifications, real\-time messaging\. All of that comes after the concierge workflow proves out\.

# __10\. Pilot plan__

## __10\.1 Phases__

__Phase 0 — Discovery \(weeks 1–4\)\. __Founder interviews 12 JUCO women's basketball players in the PNW, plus 6 four\-year coaches\. No product\. The deliverable is a one\-page summary of the most repeated pain points, the most common failure modes of existing platforms, and direct quotes that will end up in the eventual pitch deck\.

__Phase 1 — Concierge \(weeks 5–16\)\. __Build only the Athlete Intake App and the Coach Preview Page\. Take on 10 paying athletes at the $249 tier and 2–4 sponsored seats\. Founder delivers each package by hand\. Every repeated motion gets logged\.

__Phase 2 — Productization \(months 5–8\)\. __Based on what Phase 1 actually surfaced, build the parts of the workflow that should be software\. Likely candidates: the Prospect Card generator, the target program database, the outreach template engine\. Maybe ship the Self\-Serve Card tier\.

__Phase 3 — Coach side and ARN \(months 9–12\)\. __Only if Phase 2 has produced 25\+ documented coach engagements: build the coach preview hub and the ARN community\. Open the membership tier\.

## __10\.2 Success metrics — and the kill bar__

Each phase has a number that says scale, pivot, or kill before the phase begins\.

- __Phase 0 success: __10\+ athlete interviews completed, 3\+ pain points repeated by ≥50% of athletes, 5\+ coach interviews completed\.
- __Phase 1 success: __10 paid Prospect Packages delivered\. ≥40% of packages produce at least one substantive coach response \(defined as a reply that engages with the athlete's profile, not a form rejection\)\. ≥60% of athletes report being "glad they paid" in a post\-package survey\.
- __Phase 1 kill bar: __If fewer than 5 athletes pay $249 in 12 weeks, OR if coach response rate is under 20%, the concierge model isn't working\. Pivot to either a sponsored\-only model or kill the wedge and re\-pick the segment\.
- __Phase 2 success: __Founder time per package drops below 2 hours\. At least one Self\-Serve Card customer who never spoke to the founder\. Repeat referrals from Phase 1 athletes\.
- __Phase 3 success: __First 10 verified coaches in the PNW\. First athlete\-coach match made through coach\-initiated search rather than founder outreach\.

# __11\. What is explicitly out of scope__

Every item below is either deferred indefinitely or removed from the company plan\. This is the most important section of the rewrite\. The original docs lost focus by trying to keep all of these alive simultaneously\.

- Health & wellness clinics \(regional or otherwise\)
- All\-year retreat / campus / resort facilities
- Scholarship fund
- Athlete storefronts and NIL revenue tooling
- LinkedIn\-style network across all stages
- Middle school and elementary tiers \(COPPA exposure, drop entirely\)
- League partnerships with NCAA, WNBA, etc\.
- Independent athlete research funding
- Health and wellbeing pillar in any clinical or telehealth form
- School tours as a customer acquisition channel
- Expansion to other sports before the basketball wedge has produced 50\+ packages
- Expansion outside the PNW before in\-region coach relationships exist

Most of these are good ideas in the abstract\. None of them belong in a launch plan, and several of them \(the middle school tier especially\) belong in a different company entirely\.

# __12\. Working with Sonnet — what to hand over first__

When this rewrite is ready to become code, the order of operations for working with Sonnet should be:

- __First session: __Hand over Section 8 \(data schemas\) and ask Sonnet to scaffold a Next\.js \+ TypeScript \+ Drizzle project with the Athlete and Program schemas, basic migrations, and a typed query layer\. Do not let it generate UI yet\.
- __Second session: __Build the Athlete Intake form against the schema\. Multi\-step form, save\-as\-you\-go, file uploads for film links and transcripts\. This is the most important UI in the entire MVP\.
- __Third session: __Build the Coach Preview Page\. Server\-rendered, mobile\-first, no JS bloat, opens from a signed link with no auth\. This is the second most important UI\.
- __Fourth session: __Stripe Checkout integration for the $249 Prospect Package and a basic admin view where the founder can see all submitted intakes and update their workflow status\.
- __Fifth session and beyond: __Whatever Phase 1 actually surfaced as the next bottleneck\. Resist the urge to plan the next ten sessions in advance — the point of the concierge phase is that the workflow tells you what to build\.

Give Sonnet this whole document as context for the first session\. Tell it explicitly that the marketplace, the search portal, the coach login, and the community features are out of scope for the current build, no matter how natural they seem to suggest\. Scope discipline has to be enforced at the AI level too, not just at the human level\.

# __13\. Bottom line__

The original Athlete Replay docs had a real founder insight wrapped in too much vision\. This rewrite trades the vision for discipline: one segment, one offer, one workflow, one geographic region, one sport, one founder doing the work by hand until the work itself shows what to automate\.

Everything cut from this plan can come back\. None of it has to come back at launch\. The fastest path to the long\-term Athlete Replay vision is a small, sharp, working version of the recruiting wedge — not a bigger version of the pitch\.

