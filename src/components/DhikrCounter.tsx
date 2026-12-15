/**
 * Opt-in dhikr counter (issue #126). Rendered only inside the Islamic
 * comfort area after the user has opted in (see IslamicComfortContext).
 *
 * Gentle by design: no streaks, scores, guilt, or failure states. The
 * target is optional, counting past it is fine, and stopping early is
 * fine. Presented only as a faith practice some users may find
 * comforting — no medical benefit is claimed. Counts live in memory
 * only; nothing is saved or shared.
 */
import { useState } from 'react';
import { DHIKR_PHRASES, DHIKR_SOURCE } from '../data/faith';
import { Card } from './ui';

type Target = 0 | 33;

export default function DhikrCounter() {
  const [phraseId, setPhraseId] = useState(DHIKR_PHRASES[0].id);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [target, setTarget] = useState<Target>(0);

  const phrase =
    DHIKR_PHRASES.find((p) => p.id === phraseId) ?? DHIKR_PHRASES[0];
  const count = counts[phrase.id] ?? 0;
  const reachedTarget = target > 0 && count >= target;

  const tap = () =>
    setCounts((cur) => ({ ...cur, [phrase.id]: (cur[phrase.id] ?? 0) + 1 }));

  const reset = () =>
    setCounts((cur) => ({ ...cur, [phrase.id]: 0 }));

  return (
    <Card className="mb-8">
      <p className="mb-3 text-sm leading-relaxed text-mist-500">
        A quiet counter for remembrance, at your own pace. There is no score
        and nothing to keep up — stop whenever you like.
      </p>

      <div
        className="mb-4 flex flex-wrap gap-1.5"
        role="group"
        aria-label="Choose a dhikr phrase"
      >
        {DHIKR_PHRASES.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={phrase.id === p.id}
            onClick={() => setPhraseId(p.id)}
            className={`min-h-11 rounded-full border px-3.5 py-2 text-sm font-medium ${
              phrase.id === p.id
                ? 'border-glow-400 bg-glow-500/20 text-glow-300'
                : 'border-night-700 text-mist-300'
            }`}
          >
            {p.transliteration}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={tap}
        aria-label={`Count ${phrase.transliteration}. Current count ${count}. Tap to add one.`}
        className="flex min-h-44 w-full flex-col items-center justify-center gap-2 rounded-3xl border border-glow-400/35 bg-glow-500/10 px-4 py-6 text-center active:bg-glow-500/20"
      >
        <span
          dir="rtl"
          lang="ar"
          className="font-arabic text-4xl leading-[1.9] text-mist-50"
        >
          {phrase.arabic}
        </span>
        <span className="text-base font-medium text-mist-100">
          {phrase.transliteration}
        </span>
        <span className="text-sm text-mist-500">{phrase.meaning}</span>
        <span
          aria-live="polite"
          className="font-display text-5xl text-glow-300"
        >
          {count}
          {target > 0 && (
            <span className="text-2xl text-mist-500"> / {target}</span>
          )}
        </span>
        <span className="text-xs text-mist-500">Tap anywhere here to count</span>
      </button>

      {reachedTarget && (
        <p role="status" className="mt-3 text-sm leading-relaxed text-glow-300">
          You reached {target}. Rest, switch phrase, or keep counting —
          either is fine.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-mist-500">
          Gentle target (optional):
        </span>
        {(
          [
            { value: 0 as Target, label: 'No target' },
            { value: 33 as Target, label: '33' },
          ]
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={target === option.value}
            onClick={() => setTarget(option.value)}
            className={`min-h-11 rounded-full border px-3.5 py-2 text-sm font-medium ${
              target === option.value
                ? 'border-glow-400 bg-glow-500/20 text-glow-300'
                : 'border-night-700 text-mist-300'
            }`}
          >
            {option.label}
          </button>
        ))}
        <button
          type="button"
          onClick={reset}
          disabled={count === 0}
          className="ml-auto min-h-11 rounded-full border border-night-700 px-3.5 py-2 text-sm font-medium text-mist-300 disabled:opacity-50"
        >
          Reset count
        </button>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-mist-500">
        Source: {DHIKR_SOURCE.label}.{' '}
        <a
          href={DHIKR_SOURCE.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-glow-300 underline decoration-glow-300/40 underline-offset-2"
        >
          View source
        </a>
      </p>
    </Card>
  );
}
