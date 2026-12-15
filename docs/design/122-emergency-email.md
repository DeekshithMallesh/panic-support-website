# Design note (#122): reliable emergency email alerts

Status: **PROPOSED — not agreed, not implemented.** No paid service, secret, or
sender identity in this document is approved. Maintainer must fill §7 before code.

## 1. Problem and current state

Today the emergency flow prepares a `mailto:` link; the user must review and send
from their own mail app (`src/components/EmergencyNotification.tsx`). Call,
WhatsApp, SMS, share, and copy already work and **remain the fallback forever**.
This note covers only adding optional server-sent email for signed-in users who
saved trusted contacts and explicitly confirm each send.

## 2. Non-negotiables (from #122)

- No email API key / SMTP credential in frontend, repo, issues, or PRs.
- Recipients only from the user's own saved trusted contacts — never arbitrary
  addresses supplied in the request (that would turn the app into a spam relay).
- Explicit per-alert confirmation; honest success/failure; `mailto:` fallback kept.
- Abuse/rate-limit protection; no journal/health/precise-location data unless the
  user explicitly includes it for that alert.
- Copy still directs users to local emergency services for immediate danger;
  this is not an emergency service and delivery is never guaranteed.

## 3. Options to compare (verify current pricing/limits on decision day)

Do not copy prices from this draft — record the verified figures, date, and source
URL in §7 when choosing.

| Option | Shape | Main costs/risks to verify |
|---|---|---|
| A. Firebase Cloud Functions (callable) + transactional email provider | Reuses existing Firebase Auth/Firestore; secret in Secret Manager | Blaze plan requirement for outbound calls; function + provider free-tier limits; sender-domain verification (SPF/DKIM/DMARC); budget alerts |
| B. Other serverless host + same provider | Separate auth verification (Firebase ID token) and deploy pipeline | Extra account/secret surface; CORS/App Check equivalent; free-tier sleep/limits |
| C. Keep `mailto:` only (do nothing) | Zero cost, zero secrets | Fails #122's goal; panic-time friction remains |

Recommendation: **A, if and only if the maintainer accepts a billing-enabled
Firebase project with a hard budget alert.** Otherwise C until funding (#124) or a
verified free tier makes A safe. No implementation should start on an assumed
free tier.

## 4. Proposed flow (Option A)

1. User opens trusted-circle outreach, picks contacts, reviews the exact message.
   Location toggle defaults **OFF** (fixing today's default-on + auto-geolocation);
   turning it on is the explicit per-alert choice.
2. Confirm dialog restates recipients, message, location inclusion, and
   "not an emergency service — call local emergency services if in danger."
3. Client calls `sendEmergencyEmail({ contactIds, templateId, note, symptoms,
   location? , idempotencyKey })` — **contact IDs only, no email addresses**.
4. Function: verifies auth (+ App Check), loads
   `users/{uid}/settings/trustedContacts` server-side, resolves IDs to saved
   emails, rejects unknown IDs, enforces limits (§5), sends via provider with
   `Reply-To` = user's verified email, returns per-contact result.
5. UI shows honest state: sent / failed per contact, with one-tap `mailto:`,
   call, WhatsApp, SMS fallback. Never claim "delivered" — only "handed to the
   email provider" unless delivery webhooks are later added.

## 5. Abuse, privacy, and safety controls

- Rate limits (maintainer to set numbers, §7): per-user sends/hour and /day,
  per-recipient cap, global daily cap tied to provider quota, cooldown after send.
- Idempotency key per confirmation so double-taps/retries cannot double-send.
- Server-side validation: message length cap, template allowlist, strip/escape
  user text, no attachments, no HTML injection into the email body.
- Logs: store only timestamp, uid hash, recipient count, provider message id,
  result code. **Never log message body, symptoms, note, or location.**
  Define retention + deletion in §7; include send-log in "delete my data" scope.
- Disclosure: saved contacts are plaintext in Firestore (local cache encryption
  does not change server visibility) and the email provider will process recipient
  addresses + message. Say so in Settings/privacy copy before enabling.
- Sender identity: verified domain the maintainer owns; no spoofing the user's
  address as `From`. Bounce/complaint handling and provider acceptable-use review
  are maintainer tasks.
- Kill switch: remote config / env flag to disable sending instantly, falling back
  to `mailto:`.

## 6. Testing / acceptance mapping

- Unit: recipient resolution (unknown ID rejected), limit + idempotency logic,
  message building with/without location.
- Emulator/integration: unauthenticated call rejected; another user's contacts
  unreachable; provider failure surfaces honestly; fallback still works.
- `npm run build` + existing test suite pass; no secret in client bundle
  (grep build output) or repo history.
- Manual: send to maintainer's own test inbox only — never test on real contacts.

## 7. Maintainer decisions required before any code

- [ ] Accept/reject billing-enabled backend; monthly cap + budget-alert threshold
- [ ] Provider choice with verified free-tier/price figures, date, source
- [ ] Sender domain + From name/address; SPF/DKIM/DMARC setup done personally
- [ ] Rate-limit numbers (per user / recipient / global) and cooldown
- [ ] Log retention period; privacy-copy wording approval
- [ ] Confirm location default-off change ships even if backend is deferred
