# Design note (#127): prayer-aware gentle routine support (exploration)

Status: **EXPLORATION ONLY — no code, no content approved.**
Caveat: this draft is based on the recorded issue summary (opt-in only for
practicing Muslim users, separate from general motivational content, never shown
by default). Re-read #127 live and reconcile before implementing anything.

## Current state

Faith Corner already provides a separate optional tab with verified Qur'an/dua
content kept apart from general notes, hourly timed reflections
(`src/lib/timedQuotes.ts`, AlQuran Cloud + offline fallback), and an opt-in,
local-only, off-by-default check-in reminder (`src/hooks/useCheckInReminder.ts`,
open-tab only). There are **no prayer times, no calculation method/madhab setting,
and no prayer-aware routine** today. CSP allows `api.alquran.cloud` only.

## Principles (non-negotiable)

- Off by default; explicit opt-in inside Faith Corner/Settings; one-tap off that
  deletes stored prayer settings.
- Never shown to users who did not opt in; never mixed into general motivational
  content, panic flow, or emergency flow.
- Gentle, non-guilt language. No streaks, scores, missed-prayer tracking, or
  religious ruling/fatwa content. Times are labelled "calculated, may differ from
  your local mosque — follow your local timetable."
- No precise location stored or sent anywhere by default (see options).
- Verified sources only for any religious text, same bar as existing Faith Corner.

## Options for prayer times

| Option | How | Trade-offs |
|---|---|---|
| A. On-device calculation library | Bundle a maintained prayer-calculation library (verify licence/maintenance before adopting); user picks city or enters coordinates once, stored locally only | Works offline, no API/CSP change, no location leaves device; bundle size (#123 sensitivity — lazy-load with Faith Corner); accuracy depends on chosen method |
| B. Prayer-times API (e.g. Aladhan-style) | Fetch by city/coordinates; add host to CSP `connect-src` | No bundle cost; sends location/city to a third party, needs privacy disclosure, offline fallback, and API reliability/terms check |
| C. Manual times | User enters their mosque's five times; app only displays/uses those | Most locally accurate and private; highest user effort; times drift across the year unless re-entered |

Recommendation: **A with manual override (C)**, city-level input preferred over
GPS; if GPS is offered at all, round coordinates before storage and never sync
them to Firestore. Avoid B unless bundle size proves prohibitive — location
privacy matters more here than convenience.

## Decisions the maintainer must make

1. Scope: (i) display next prayer + countdown in Faith Corner only,
   (ii) plus gentle routine suggestions around prayer times,
   (iii) plus reminders. Recommend shipping (i) first; (iii) last, reusing the
   existing opt-in reminder pattern and stating open-tab limits honestly.
2. Calculation method default and choices offered (e.g. Muslim World League,
   Karachi, ISNA — maintainer/qualified reviewer to confirm what is appropriate
   for the target users), and Asr madhab setting (Hanafi/Shafi'i) with a plain-
   language explanation. This is a religious-accuracy decision, not a code one.
3. Location model: city picker vs manual coordinates vs GPS; storage local-only
   vs account sync (recommend local-only, excluded from export/admin views).
4. Content: who writes/reviews routine suggestions; source-verification process
   for any dua/text; Bangla/English coverage.
5. Notification copy and timing offsets if reminders are in scope; quiet behaviour
   during Panic Mode (recommend: suppress entirely).

## Acceptance sketch (confirm against live #127)

- Opted-out users see no prayer UI anywhere; opted-in users see it only in the
  agreed surface(s).
- Times match the chosen method's reference for a test city/date in unit tests,
  including Asr madhab difference and midnight/DST edge cases.
- Turning the feature off removes stored settings; no location in Firestore,
  analytics, or logs.
- `npm run build` passes; Faith Corner lazy-loading preserved.
