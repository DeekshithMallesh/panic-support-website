# Audio licensing inventory (#3)

Status: **provenance not yet documented — do not assume the MIT licence
in `LICENSE` covers the audio files below.** This file records what is
known from the repository itself so the maintainer can fill in the
missing provenance; it does not grant or claim any rights.

## Bundled meditation audio (`src/assets/audio/`)

| File | Duration | Size | Script | ID3 comment |
| --- | --- | --- | --- | --- |
| `calm-breathing.mp3` | 208.1 s | 1.6 MB | `scripts/calm-breathing.txt` | `AI Generated` |
| `grounding-meditation.mp3` | 261.7 s | 2.0 MB | `scripts/grounding-meditation.txt` | `AI Generated` |
| `muscle-relaxation.mp3` | 219.1 s | 1.7 MB | `scripts/muscle-relaxation.txt` | `AI Generated` |

Known from the repo: the spoken scripts are checked in under `scripts/`
and embedded as transcripts in `src/data/meditations.ts`; the MP3s are
64 kbps / 24 kHz mono with an ID3 comment reading "AI Generated".

Still needed from the maintainer before this can be closed:

- [ ] Which generator/service and voice produced each file?
- [ ] Which plan was active at generation time, and do that plan's terms
      allow redistribution in a public MIT-licensed repository and use
      on the public website (commercial use included or not)?
- [ ] Any required attribution wording, to be added here and in the app.
- [ ] If the terms do not allow redistribution: regenerate on a plan
      that does, replace with a self-recorded voice, or remove the files
      and keep the transcript/speech-synthesis fallback.

## Streamed recitation audio (not bundled)

Faith Corner streams Qur'an recitation (Mishary Rashid Alafasy) from
third-party hosts; no audio is copied into this repository:

- `download.quranicaudio.com` — `src/data/faith.ts`, `src/components/FaithCorner.tsx`
- `audio.qurancdn.com` — `src/data/faith.ts`
- `cdn.islamic.network` — `src/lib/timedQuotes.ts` (host allow-listed there)

Still needed:

- [ ] Confirm each host's terms allow hotlinking/streaming from a public
      website, and record the source/attribution requirement here.
- [ ] Keep the CSP `media-src` list in `firebase.json` in sync with the
      hosts above; do not add a host without recording it here.

## Synthesized sounds

Calm Games soundscapes are generated in code with the Web Audio API
(`src/components/CalmGames.tsx`) and the spoken exercises use the
browser's speech synthesis; no third-party recordings are involved.
