__Athlete Replay — MVP v2__

*Synthesized rewrite based on three independent reviews*

# __0\. How to read this document__

This is a rewrite of the original MVP plan, synthesized from three independent reviews \(Claude, Gemini Pro 3\.1, and ChatGPT\)\. Where the reviews converged, that consensus is now load\-bearing\. Where they diverged, the more disciplined option was chosen\. The goal is operational: enough specificity that this can hand off cleanly to a coding assistant for the actual build\.

The original docs were a mission\. This is a plan\.

## __0\.1 Revision note \(2026\-04\-16\)__

This revision folds in `docs/Additional_MVP_docs.rtf`, which introduced four first\-class concepts and a specific search philosophy that the earlier synthesis did not have vocabulary for\. The terminology shifts are:

- The paid deliverable is now called a __Prospect Evaluation__ \(the service\); its artifact is the __Prospect Card__ \(evaluator\-authored, athlete\-owned\)\. "Prospect Package" stays as a pricing\-tier label but is no longer used as a product\-object name\.
- __Prospect Network__ — the eventual opt\-in recruiting surface where coaches pull rather than get pushed\. Phase 3\+\. Coaches do not log in during Phase 1\.
- __Program Database \+ Best\-Fit list__ — athlete\-facing directory of programs plus a private shortlist each athlete maintains\. Phase 2\.
- Program profiles are mostly __free\-text__ with character caps, not tag trees\. Search is a small __synonym dictionary__ plus 3\-layer matching, not a classification engine or fit score\.

One explicit reversal from the prior draft: __fit scores are out\.__ The internal `fitScore` field in the old §8\.3 is removed\. Fit is expressed through reasons in the coach\-readable copy, never as a number\.

## __0\.2 Implementation status note \(2026\-04\-16\)__

The repository has already completed the Phase A schema reconciliation that this document originally described as future work:

- `programs` has been migrated to the revised free\-text shape in §8\.3
- `prospect_cards` now exists
- `outreach_records` now exists and replaces the old `ProspectMatch` idea
- query layers and test coverage exist for all three objects

What has __not__ happened yet:

- the athlete intake UI is still a narrow early version, not the full multi\-step draft flow described for Session 2
- there is still no evaluator authoring UI for Prospect Cards
- there is still no Coach Preview Page
- coach search / coach login / Prospect Network remain out of scope for the current build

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

*Note on scope\-creep pressure:* `Additional_MVP_docs.rtf` features a use case for a high\-school senior with no offers \(Lani Holloway, §11\)\. That athlete is in the eventual market but not in the launch segment\. The product vocabulary \(Prospect Card, Prospect Network\) will be the same for HS athletes eventually — but Phase 1 runs on JUCO transfers only, and the kill bar \(§10\.2\) is counted against that segment\.

## __2\.2 Repositioning statement__

Replace the current pitch language with one sentence:

*Athlete Replay helps JUCO women's basketball players turn the chaos of the transfer window into coach\-ready opportunities through verified profiles, fit\-based packaging, and direct outreach support — built by someone who has lived it\.*

Everything else in the pitch should ladder up to that sentence\. Health and wellbeing, the broader community, NIL, long\-term futures — all of that gets one paragraph at the end of the deck as "where this goes," not as the pitch itself\.

# __3\. The MVP, restated__

## __3\.1 What we are actually building__

Not a marketplace\. Not on day one\. The MVP is a high\-trust concierge service with a thin software layer, structured so the workflow can be progressively productized as it stabilizes\.

Three things exist on day one:

- __The Prospect Evaluation \(concierge service\)\. __A founder\-delivered review of one athlete: intake, film cut\-up, role and fit assessment, Prospect Card authoring, target program list with Best\-Fit reasoning, and a sequenced outreach campaign run through the athlete's own email\. Commercially this is sold as the __Prospect Package__ pricing tier \(§6\)\.
- __The Athlete Intake App \(lightweight\)\. __A web form that collects everything needed to prepare a Prospect Evaluation\. Self\-authored by the athlete\. This is the only software the athlete directly uses at launch\.
- __The Coach Preview Page \(lightweight\)\. __A private, link\-shareable, mobile\-friendly render of a single Prospect Card that coaches can open in 30 seconds without creating an account\.

That's it\. No coach portal\. No search\. No discovery\. No community\. No memberships\. No login system for coaches\. The marketplace — what later becomes the __Prospect Network__ \(§9\.2\) — is what we're building toward\. It is not what we launch with\.

## __3\.2 Two objects, different authorship__

The Athlete Intake App and the Prospect Card are different objects with different ownership and visibility rules, even though they describe the same person:

- __Athlete account__ — self\-authored\. Identity, enrollment, stats, film links, academic info, intent\. The athlete can edit it any time\. Not visible to coaches directly\.
- __Prospect Card__ — evaluator\-authored, internally QA'd\. Role, impact, fit language, contextual season notes, linked film\. Owned by the athlete \(they can retire it\), but the *content* is written by a Prospect Evaluator, not the athlete\. The Card is the only object ever surfaced to coaches\.

This separation is what keeps the product's trust promise honest: coaches are reading neutral, evaluator\-written language, not athlete self\-description\.

## __3\.3 Why this matters__

ChatGPT's review made the sharpest version of this point: the original docs toggle between platform language and service language\. A marketplace implies scale and automation; a recruiting service implies hands\-on support\. At launch, the believable version is the service\. The platform layer earns its existence by being demanded by the workflow, not by being assumed at the start\.

Practically: the founder will deliver the first 15–25 Prospect Evaluations by hand\. Every repeated motion in that work becomes a candidate for software\. Every motion that doesn't repeat stays manual\. This is how the product avoids building a coach portal that nobody logs into\.

# __4\. Solving the coach cold\-start problem__

This is the issue every reviewer flagged as the highest\-priority risk, and the original docs do not address it at all\. The MVP rewrite has to\.

## __4\.1 The reframe__

In the concierge model, coaches are not users of a portal — they are recipients of a curated outreach\. They never have to log in to anything\. They get an email from a real athlete \(sent through her own email account, with the founder's behind\-the\-scenes help\) containing a one\-link Coach Preview Page\. The page works on any phone, requires no account, and takes 30 seconds to skim\.

This eliminates the cold\-start problem entirely for the launch phase\. Coach "adoption" is not required\. The product is sold to athletes, the work is done by the founder, and the coach experience is intentionally frictionless because there is no coach product yet\.

## __4\.2 From push to pull \(the eventual Prospect Network\)__

When and only when the concierge workflow has produced enough Prospect Cards that coaches start asking how to see more of them — that's the signal to open the __Prospect Network__ \(defined in §9\.2\), where coaches pull instead of waiting to get pushed\. At that point, the acquisition rules are:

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
- __Film authenticity\. __The Prospect Evaluator reviews film for the obvious red flags \(mismatched jerseys, edited footage, suspicious cut points\)\. Internal QA re\-reviews before the Card is published\. For pilot scale this is all manual — founder is also the evaluator\.
- __Academics\. __Self\-reported GPA and test scores at intake, with a note that academic claims will be confirmed via transcript before any coach outreach goes out\.
- __Intent\. __Athlete signs a one\-page intent statement listing target schools, geographic preferences, and academic priorities\. This becomes the input to the Best\-Fit list\.

__Coaches — what gets verified \(Phase 3\, when the Prospect Network opens\)__

- Active employment at a verified college program, confirmed via official \.edu email and a phone call from the founder\.
- No third\-party recruiting services or scouts allowed\. Coaches only\.

# __6\. Pricing — revised__

All three reviews flagged the $400 single price as a problem\. It's high relative to incumbents, it sits awkwardly with the mission, and it shuts out the athletes who need this most\. The rewrite splits pricing into a tier system that resolves both tensions:

__Tier__

__Price__

__What's included__

Prospect Package

$249

Full Prospect Evaluation: intake review, film review, Prospect Card authoring, Best\-Fit target list, 3\-message outreach sequence, internal QA\. Athlete owns the resulting Card\.

Sponsored Seat

$0 to athlete

Same Evaluation, paid for by a club, AAU program, school, or named sponsor\. Two sponsored seats per ten paid seats during the pilot\.

Self\-Serve Card

$49

Athlete fills in the intake themselves and gets the templated Prospect Card and outreach templates without evaluator review\. Available after the concierge workflow is templated\.

ARN Membership

$9\.99/mo

Deferred to Phase 4\. Not part of launch\. Bundled free for Prospect Package buyers when it ships\.

The drop from $400 to $249 reflects a realistic estimate of what an athlete in the JUCO segment will actually pay for an unproven service from a new founder\. The Sponsored Seat tier resolves the mission tension and creates a B2B sales surface \(clubs, AAU programs\) without forcing the founder to pivot to enterprise\.

*Re\-evaluation eligibility:* A Prospect Evaluation is repeatable, but only on meaningful context change — transfer to a new program, permanent role change, the end of a full competitive season, or reopening recruiting after a pause\. This keeps Card content anchored to real signal and prevents the product from turning into a subscription film\-review service\.

# __7\. Unit economics — what's actually sustainable__

The original doc was silent on this\. Here is the back\-of\-envelope so the founder doesn't burn out delivering packages at a loss:

- Estimated evaluator time per Prospect Evaluation: 4–6 hours \(intake review, film cut, target list research, Prospect Card design, outreach drafting, QA\)\.
- At $249 per Evaluation and 5 hours of work, that's roughly $50/hr in gross revenue — viable as a side income, not viable as a full salary\.
- Implication: the concierge phase is for learning, not for living\. The founder needs either \(a\) a small batch \(10–20 Evaluations\) at this level, then \(b\) software that drops Evaluation time below 90 minutes, OR \(c\) enough Sponsored Seats from clubs to make volume work\.
- The Self\-Serve Card at $49 is the eventual margin product — software does most of the work, evaluator reviews only flagged cases\.

# __8\. Data schemas \(for the build\)__

This is the section to hand directly to a coding assistant\. Three object shapes matter at launch: the self\-authored __Athlete account__, the evaluator\-authored __Prospect Card__, and the __Program__ record\. A fourth — the coach\-side __OutreachRecord__ — replaces the old `ProspectMatch` and drops the fit\-score idea entirely\.

## __8\.1 Athlete account \(self\-authored\)__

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

  // Performance — athlete\-reported \(see open question below\)

  ppg, rpg, apg, spg, bpg, fgPct, threePtPct, ftPct

  statSeason, statSource \(URL or upload\)

  // Film \(athlete\-provided; evaluator decides which links land on the Card\)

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

*Open question — deferred to Session 2:* Performance stats \(ppg / rpg / shooting percentages\) are currently athlete\-reported on this object\. `Additional_MVP_docs.rtf` implies the Prospect Card is the single source of truth for anything shown to coaches\. A reasonable split is: stats live on the Athlete account as self\-reported; the evaluator includes them on the Card \(or overrides them\) only after review\. Lock the decision when the intake form gets built\.

## __8\.2 Prospect Card \(evaluator\-authored\)__

ProspectCard \{

  id: uuid

  athleteId: uuid   // FK

  evaluatorId: uuid

  // Evaluator\-authored narrative

  primaryRole: text       // 'defensive\-minded guard / connector'

  impactSummary: text     // how the athlete creates value

  filmPatterns: text      // what shows up consistently on film

  fitIndicators: text     // high\-level fit language

  seasonContext: text\[\]   // role changes, usage shifts, injury notes

  // Film \(curated subset of the athlete's filmLinks\)

  filmLinks: \[\{ url, label, season \}\]

  // Publication \+ visibility

  visibility: enum\('draft','active','inactive'\)

      // draft     = authored, pre\-QA

      // active    = published and visible in the Prospect Network

      // inactive  = signed / committed / paused by the athlete

  qaReviewedAt: timestamp?

  publishedAt: timestamp?

  // Audit

  createdAt, updatedAt

\}

The athlete owns the Card in the sense that they can retire it \(toggle `visibility='inactive'`\) at any time\. They cannot edit the evaluator\-authored fields\. If the content is wrong, the Card gets re\-evaluated, not self\-edited\.

## __8\.3 Program__

The new source doc argues hard against rigid tag systems\. Coaches will not fill out taxonomies correctly \(see §9\.1\)\. The Program schema keeps a small structured core for hard filters and moves everything identity\-shaped into free\-text with character caps:

Program \{

  id: uuid

  schoolName, level, conference, location, region

  headCoach, recruitingCoordinator

  // Structured — used for hard filters

  transferOpenness: enum\('yes','selective','no'\)

  recruitingStatus: enum\('active','not\_recruiting'\)

  openScholarships, walkOnSpots

  classYearsRecruiting: int\[\]

  // Free\-text — searchable, with character caps

  programIdentity: text       // max 250

  programValues: text         // max 150

  playerTypes: text           // max 200

  rolesNeeded: text           // max 200

  recruitNotes: text          // max 250

  // Academic profile — structured

  academicProfile: \{ avgGPA, avgTestScore, majorsOffered\[\] \}

  // Verification \(Phase 3\)

  verifiedCoachEmails: string\[\]

  verifiedAt: timestamp

\}

The previous draft had `positionsNeeded: enum[]` and `playStyle: tags[]` as first\-class fields\. Both are now folded into `rolesNeeded` and `programIdentity` as free\-text\. The rationale: low coach completion rates on tag trees, and "defense\-first" / "pack\-line" / "we hang our hat on defense" all describe the same thing — synonym mapping handles it, a tag tree cannot\.

## __8\.4 OutreachRecord \(replaces ProspectMatch\)__

OutreachRecord \{

  athleteId, programId

  fitReasons: string\[\]   // human\-readable: 'needs PG class of 2027',

                         // 'academic profile aligns', 'in target geo'

  outreachStatus: enum\('not\_sent','drafted','sent','responded','passed'\)

  notes

\}

Three deliberate differences from the old `ProspectMatch`:

- __No `fitScore`\.__ `Additional_MVP_docs.rtf` is explicit that there is no score, no ranking, no ceiling language\. Fit is expressed as reasons in plain English, full stop\.
- __No auto\-classification\.__ The record is populated by the founder \(or, later, by a coach acting in the Prospect Network\), not by a matching engine\.
- __Renamed__ from `ProspectMatch` to `OutreachRecord` to stop implying a computed match\. This object is a coach\-side log, not a system verdict\.

*Downstream:* this repository has already rewritten the old `ProspectMatch` TODO and implemented `OutreachRecord` in the schema/query layer\. Keep future work focused on workflow and UI, not redoing the naming cleanup\.

# __9\. Search, matching, and the Prospect Network__

This section exists because `Additional_MVP_docs.rtf` specifies a concrete search philosophy that the prior synthesis didn't\. None of it ships in Phase 1 — but locking the shape now prevents the Phase 2/3 builds from drifting into a tag engine or a fit\-score service\.

## __9\.1 Search model \(for the eventual Prospect Network\)__

Three\-layer search, in order:

- __Exact phrase match\.__ Highest precision\. "pass\-first PG" hits programs or Cards that literally contain that phrase\.
- __Mapped synonym match\.__ A small synonym dictionary bridges phrasing differences\. "defense\-first" → "defensive\-minded"; "JUCO transfers welcome" → "JUCO friendly"; "lengthy wing" → "long, versatile wing"\.
- __Keyword fallback\.__ Broad, lowest precision, catches loose phrasing\.

Synonym dictionary scope at MVP: 20–40 groups per sport, covering __roles, identity terms, and common recruiting language__ \(JUCO\-friendly, leadership, development\-focused\)\. __Not__ tactics or schemes\. The dictionary is invisible\: the coach's text is stored as\-typed, and the dictionary only affects search results\.

A `Find athletes like this` action on a Program profile uses that program's `rolesNeeded` \+ `programIdentity` as a query string and returns Prospect Cards whose indexed text matches\. No classification happens to the program or the Card\.

__Explicit non\-goals\.__ No fit scores\. No auto\-labeling\. No AI\-driven classification\. No "Athlete Replay assigns identity" to either side\.

## __9\.2 Prospect Network opt\-in model__

The Prospect Network is the opt\-in surface that replaces the "push by email" workflow once supply and demand are real\.

- __Athletes opt in__ by publishing their Prospect Card \(`visibility='active'`\)\. They opt out by toggling `inactive`\. Signed athletes toggle `inactive` and the Card disappears from Network search immediately; the Card itself persists for the athlete's records\.
- __Programs opt in__ by completing a Program profile and flagging `recruitingStatus='active'`\. Only opted\-in programs can access the searchable Student\-Athlete Database\.
- Only opt\-in athletes appear to opt\-in programs\. Both sides are required\.
- The Network surfaces __Prospect Cards only__\. The raw Athlete account \(self\-authored\) is never exposed\.

## __9\.3 Program Database \+ Best\-Fit list__

An athlete\-facing directory of programs exists independently of Prospect Network opt\-in, so athletes can explore before making themselves visible\.

- Athletes browse Program profiles using the same search model \(§9\.1\)\.
- Athletes save programs to a private __Best\-Fit list__ with optional notes\.
- The Best\-Fit list is never visible to coaches\. It exists to guide the athlete's own outreach\.

# __10\. Tech architecture__

Gemini's recommendation of React \+ heavily\-typed TypeScript is the right call for this kind of schema\-driven product, where the same data shapes appear in intake forms, the Prospect Card, the matching engine, and \(eventually\) the coach search\. Concrete stack:

- __Frontend: __Next\.js \(React\) with TypeScript\. Server components for the Coach Preview Page \(so it loads fast on a coach's phone with no JS overhead\)\.
- __Styling: __Tailwind\. Ship fast, redesign later\.
- __Backend: __Next\.js API routes for the concierge phase; move to a dedicated service only when complexity demands it\.
- __Database: __Postgres \(Supabase or Neon are both fine; Session 1 picked Neon\)\. Drizzle for the ORM\.
- __Auth: __Athlete\-only at launch\. Magic\-link email auth \(Auth\.js or Clerk\)\. No coach auth at all in Phase 1\.
- __File storage: __Supabase Storage or S3 for film uploads, transcripts, ID images\.
- __Email: __Resend or Postmark for transactional\. Outreach emails get drafted in the platform but sent from the athlete's own Gmail / school account, manually, during the concierge phase\. Do not build an email\-sending pipeline yet — it creates spam\-list and deliverability problems\.
- __Payments: __Stripe Checkout\. Single product at launch\.
- __Monitoring: __Sentry from day one\. PostHog for product analytics\.
- __Search \(Phase 2\+\): __Postgres full\-text \+ a small in\-app synonym dictionary is sufficient for MVP scale\. Do not reach for Algolia or Elasticsearch until the Prospect Network has real usage\.

What is explicitly NOT in the launch stack: search infrastructure \(Elasticsearch, Algolia, etc\.\), recommendation engines, video processing, mobile apps, push notifications, real\-time messaging\. All of that comes after the concierge workflow proves out\.

# __11\. Use cases \(illustrative\)__

These two scenarios, compressed from `Additional_MVP_docs.rtf`, anchor the vocabulary to real journeys\. Lani is in the eventual market; Jordan is in the launch segment\.

__Lani Holloway — HS senior, no offers \(eventual market, not Phase 1\)\.__ Lani creates an Athlete account, requests a Prospect Evaluation, and submits 6 senior\-season full\-game films\. The evaluator determines she's not a high\-volume scorer but a defensive\-minded connector guard\. Her Prospect Card describes that in college\-readable language\. She browses the Program Database, saves JUCO / NAIA / D3 programs to her Best\-Fit list, drafts outreach grounded in her Card's language \("defensive\-minded guard who adds value through on\-ball defense and decision\-making"\), and then toggles her Card `active` in the Prospect Network\. A JUCO coach searching for defensive guards discovers her, initiates contact, and the conversation starts with role and development rather than hype\.

__Jordan Reyes — NWAC transfer \(the Phase 1 target\)\.__ Jordan's path is non\-linear: Bellevue CC redshirt year, Bellevue CC first playing year, Lane CC second playing year, targeting a 4\-year transfer\. She selects films across both programs \(early and late\-season at each\) to show role growth and transfer adaptability\. The Prospect Card presents her as a rotation guard with defensive reliability and leadership — with clear NWAC\-to\-NCAA eligibility context baked in\. She opts into the Prospect Network signaling 2026–2027 availability\. A D2 coach searching for experienced guards with AA graduation finds her Card, already understands why she transferred and what role fits, and reaches out without requiring her to explain her history from scratch\. When she signs, she toggles `inactive` and the Card disappears from the Network\.

Both cases are deliberately optimistic\. The point is not prediction — it's locking the object model: athlete account, Prospect Card, Program Database, Best\-Fit list, Prospect Network\.

# __12\. Pilot plan__

## __12\.1 Phases__

__Phase 0 — Discovery \(weeks 1–4\)\. __Founder interviews 12 JUCO women's basketball players in the PNW, plus 6 four\-year coaches\. No product\. The deliverable is a one\-page summary of the most repeated pain points, the most common failure modes of existing platforms, and direct quotes that will end up in the eventual pitch deck\.

__Phase 1 — Concierge \(weeks 5–16\)\. __Build only the Athlete Intake App and the Coach Preview Page\. Take on 10 paying athletes at the $249 tier and 2–4 sponsored seats\. Founder delivers each Prospect Evaluation by hand — self\-authored Athlete account in, evaluator\-authored Prospect Card out, outreach sent via the athlete's email\. Every repeated motion gets logged\.

__Phase 2 — Productization \(months 5–8\)\. __Based on what Phase 1 actually surfaced, build the parts of the workflow that should be software\. Likely candidates: the __Prospect Card authoring UI__ \(evaluator\-only\), the __Program Database \+ Best\-Fit list__ \(athlete\-facing\), the outreach template engine, and a v0 synonym dictionary\. Maybe ship the Self\-Serve Card tier\.

__Phase 3 — Prospect Network \(months 9–12\)\. __Only if Phase 2 has produced 25\+ documented coach engagements: open the coach side of the Prospect Network \(opt\-in coach accounts, Student\-Athlete Database search, Active/Inactive toggle enforcement, synonym dictionary v1\)\. This is when coaches first log in\.

__Phase 4 — ARN membership\. __Only after the Prospect Network has real usage\. Defer indefinitely if earlier phases don't clear their kill bars\.

## __12\.2 Success metrics — and the kill bar__

Each phase has a number that says scale, pivot, or kill before the phase begins\.

- __Phase 0 success: __10\+ athlete interviews completed, 3\+ pain points repeated by ≥50% of athletes, 5\+ coach interviews completed\.
- __Phase 1 success: __10 paid Prospect Evaluations delivered\. ≥40% of Evaluations produce at least one substantive coach response \(defined as a reply that engages with the athlete's profile, not a form rejection\)\. ≥60% of athletes report being "glad they paid" in a post\-Evaluation survey\.
- __Phase 1 kill bar: __If fewer than 5 athletes pay $249 in 12 weeks, OR if coach response rate is under 20%, the concierge model isn't working\. Pivot to either a sponsored\-only model or kill the wedge and re\-pick the segment\.
- __Phase 2 success: __Evaluator time per Evaluation drops below 2 hours\. At least one Self\-Serve Card customer who never spoke to the founder\. Repeat referrals from Phase 1 athletes\.
- __Phase 3 success: __First 10 verified coaches in the PNW\. First athlete\-coach match made through coach\-initiated Prospect Network search rather than founder push\-outreach\.

# __13\. What is explicitly out of scope__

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
- Expansion to other sports before the basketball wedge has produced 50\+ Evaluations
- Expansion outside the PNW before in\-region coach relationships exist
- __Prospect Network coach\-side search and accounts — out of scope for Phase 1 despite extensive specification in `Additional_MVP_docs.rtf`\. __It is a Phase 3 object\.
- __AI\-driven classification, fit scoring, or auto\-labeling__ of athletes or programs\. Not a phase deferral — this is a permanent non\-goal per the search model in §9\.1\.

Most of these are good ideas in the abstract\. None of them belong in a launch plan, and several of them \(the middle school tier especially\) belong in a different company entirely\.

# __14\. Working with Sonnet — session handoff__

Order of operations for working with Sonnet:

- __Session 1 — COMPLETE\.__ Next\.js 15 \+ TypeScript \+ Drizzle \+ Neon scaffold landed\. The later Phase A reconciliation is also complete: `programs` now matches the revised free\-text model, `prospect_cards` and `outreach_records` exist, and the old `ProspectMatch` framing is gone from the schema/query layer\.
- __Session 2 — next up\.__ Build the Athlete Intake form against the revised schema split \(§8\.1 self\-authored, §8\.2 Prospect Card is evaluator\-only and not in the athlete\-facing intake\)\. Multi\-step form, save\-as\-you\-go, file uploads for film links and transcripts\. This is the most important UI in the entire MVP\.
- __Session 3 — Prospect Card authoring UI \(evaluator\-only\)\.__ Internal tool for the founder / future evaluators to write Cards against submitted intakes, with a draft → QA → published flow matching §8\.2 `visibility`\.
- __Session 4 — Coach Preview Page\.__ Server\-rendered, mobile\-first, no JS bloat, opens from a signed link with no auth\. This is the second most important UI, and it renders only a Prospect Card, never the raw Athlete account\.
- __Session 5 — Stripe Checkout__ for the $249 Prospect Package tier and a basic admin view where the founder can see all submitted intakes and update their workflow status\.
- __Session 6\+ — whatever Phase 1 surfaces\.__ Resist the urge to plan the next ten sessions in advance\.

Give Sonnet this whole document as context for each session\. Tell it explicitly that the Prospect Network, coach login, AI classification, and fit scoring are out of scope for the current build, no matter how natural they seem to suggest\. Scope discipline has to be enforced at the AI level too, not just at the human level\.

# __15\. Bottom line__

The original Athlete Replay docs had a real founder insight wrapped in too much vision\. This rewrite trades the vision for discipline: one segment, one offer, one workflow, one geographic region, one sport, one founder doing the work by hand until the work itself shows what to automate\. The 2026\-04\-16 revision adds named object vocabulary \(Prospect Evaluation, Prospect Card, Prospect Network, Program Database, Best\-Fit list\) and a concrete search philosophy — but the spine is unchanged\. Phase 1 is still Athlete Intake \+ Coach Preview Page \+ founder\-delivered Evaluations, and everything else is scoped out until the workflow earns it\.

Everything cut from this plan can come back\. None of it has to come back at launch\. The fastest path to the long\-term Athlete Replay vision is a small, sharp, working version of the recruiting wedge — not a bigger version of the pitch\.
