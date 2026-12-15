# Design note (#124): funding transparency and sponsor links

Status: **BLOCKED on maintainer personally.** No sponsor platform, link, bank or
mobile-money number, or payment destination is proposed or invented here.

## What can ship today, and what cannot

Can ship (docs only, no link): the cost-transparency text below, once the
maintainer fills in **real, verified** figures. Cannot ship: `.github/FUNDING.yml`
or any Sponsor button until one maintainer-verified public URL exists — a
placeholder would publish a broken or wrong payment destination, which #124
explicitly forbids.

`.github/FUNDING.yml.example` in this patch is inert (GitHub ignores the
`.example` suffix). Rename it only in the same commit that inserts the verified URL.

## Maintainer-only steps (cannot be delegated)

1. Choose a sponsor platform and confirm payout eligibility from Bangladesh,
   including tax/bank verification and any minimum-payout/fees — verify on the
   platform's own pages on the day; do not rely on this note for eligibility.
2. Create and verify the account personally; enable 2FA.
3. Supply the single public sponsor URL and confirm it opens the right profile
   in a logged-out browser.
4. Approve the README text below with actual running-cost figures (hosting,
   domain, any backend/email/AI costs from #122 decisions) and review date.

## Draft README section (paste only after steps 1–4; fill every bracket)

> ## Funding and running costs
>
> This is a free, open-source support tool. It is not an emergency or medical
> service, and panic/help features will never be blocked behind payment.
>
> Current running costs are [verified amount + period, e.g. hosting/domain/backend,
> as of YYYY-MM-DD]. Sponsorship would go toward [specific items, in priority
> order]. If costs are fully covered, [maintainer states what happens next].
>
> Sponsor: [maintainer-verified public URL]
>
> No payment details beyond that public link are collected by this project.
> Please never send money to any other account claiming to represent it.

Rules for the final text: calm and non-intrusive; no sponsor prompt inside panic
or emergency flows; no donor perks that gate help features; update figures when
costs change or at least when the review date passes.

## Acceptance mapping (#124)

- Only maintainer-verified sponsor links added → blocked on step 3.
- README explains costs/use of funds → draft above, blocked on step 4 figures.
- No payment details/secrets beyond public links → satisfied by this design.
- Help/panic features remain free → stated in draft; keep as a hard rule.
