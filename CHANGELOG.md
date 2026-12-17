# Changelog

Notable changes to Panic Support Website are recorded here. This file follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Dates below identify
when changes landed in the repository, not when they were deployed.

## [Unreleased]

### Added

- 2026-12-16: Added email verification for email/password accounts and a Google
  sign-in option. Guest Panic Mode is still available without an account.
- 2026-12-16: Added a public About page in English and Bangla, available to
  guests.
- 2026-12-16: Added a sitemap and richer page metadata so search engines and
  link previews can describe the site.
- 2026-12-15: Added a Bangla language toggle and an optional device PIN lock.
- 2026-12-14: Added backup restoration and account deletion in Settings, and an
  exposure hierarchy builder in Practice Studio.

### Changed

- 2026-12-16: Added an ESLint setup for contributors to check TypeScript and
  React code with `npm run lint`.

### Fixed

- 2026-12-16: Google sign-in now uses a redirect rather than relying on the
  popup flow.
- 2026-12-16: The map offers manual location entry when browser location is
  unavailable and a Google Maps fallback when the embedded map cannot load.
