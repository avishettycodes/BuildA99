import { useState } from 'react';
import { ATTRIBUTE_LABELS, ATTRIBUTE_SETS } from '../data/types';
import type { AttributeKey, Position } from '../data/types';
import { computeOverall, WEIGHTS } from '../lib/scoring';
import type { Build } from '../lib/scoring';
import { fivePointChanges, LAB_POSITIONS, positionExtremes, uniformBuild } from '../lib/scoringExamples';

export function ScoringLab() {
  const [position, setPosition] = useState<Position>('QB');
  const [build, setBuild] = useState<Build>(() => uniformBuild('QB'));
  const result = computeOverall(position, build);
  const changes = fivePointChanges(position, build);
  const { primary } = positionExtremes(position);
  function setRating(key: AttributeKey, value: number) {
    if (Number.isFinite(value)) setBuild(previous => ({ ...previous, [key]: Math.max(0, Math.min(99, Math.round(value))) }));
  }
  return <section aria-labelledby="scoring-lab" className="mt-10 rounded-xl border border-hazard/30 bg-turf-900 p-4 sm:p-6">
    <h2 id="scoring-lab" className="scroll-mt-24 font-display text-3xl uppercase">Try the scoring lab</h2>
    <p className="mt-3 leading-relaxed">Change one trait at a time and see how much it moves the grade. This calculator calls the same overall function as a finished game build. It does not spend a daily attempt, simulate a career or change your saved players.</p>
    <fieldset className="mt-5">
      <legend className="text-sm font-semibold">Position</legend>
      <div className="mt-2 flex flex-wrap gap-2">{LAB_POSITIONS.map(value => <button key={value} type="button" aria-pressed={position === value} onClick={() => { setPosition(value); setBuild(uniformBuild(value)); }} className={`rounded border px-4 py-2 font-display text-lg ${position === value ? 'border-hazard bg-hazard text-turf-950' : 'border-white/20'}`}>{value}</button>)}</div>
    </fieldset>
    <div className="mt-5 flex flex-wrap gap-2 text-sm">
      <button type="button" onClick={() => setBuild(uniformBuild(position))} className="rounded border border-white/25 px-3 py-2">Reset all to 90</button>
      <button type="button" onClick={() => setBuild({ ...uniformBuild(position), [primary]: 60 })} className="rounded border border-white/25 px-3 py-2">Set {ATTRIBUTE_LABELS[primary].toLowerCase()} to 60</button>
      <button type="button" onClick={() => setRating(primary, 75)} className="rounded border border-white/25 px-3 py-2">Set {ATTRIBUTE_LABELS[primary].toLowerCase()} to 75</button>
    </div>
    <div className="mt-6 grid gap-5 sm:grid-cols-2">{ATTRIBUTE_SETS[position].map(key => <div key={key}>
      <div className="flex items-baseline justify-between gap-3"><label htmlFor={`lab-${key}`} className="text-sm font-semibold">{ATTRIBUTE_LABELS[key]}</label><output htmlFor={`lab-${key}`} className="font-mono text-lg tabular-nums">{build[key]}</output></div>
      <input id={`lab-${key}`} type="range" min="0" max="99" step="1" value={build[key] ?? 0} onChange={event => setRating(key, Number(event.target.value))} className="mt-2 h-8 w-full accent-[#ffd400]" />
      <p className="text-xs text-white/65">Position weight: {WEIGHTS[position][key]?.toFixed(2)}</p>
    </div>)}</div>
    <div className="mt-6 rounded-lg border border-white/15 bg-white/5 p-4" aria-live="polite" aria-atomic="true">
      <div className="flex flex-wrap items-baseline gap-3"><output aria-label="Calculated overall" className="font-display text-5xl text-hazard">{result.overall}</output><span className="font-display text-xl uppercase">{position} overall</span></div>
      <p className="mt-2 text-sm">Weighted mean {result.weightedMean.toFixed(1)} · Weak-link anchor {result.weakAnchor.toFixed(1)}</p>
      <p className="mt-2 text-sm leading-relaxed">The largest weighted weakness is {ATTRIBUTE_LABELS[result.weakest.attribute].toLowerCase()} at {result.weakest.value}. This can differ from the lowest raw rating on your sheet.</p>
    </div>
    <h3 className="mt-6 text-lg font-semibold">What would five more points change?</h3>
    <p className="mt-2 text-sm leading-relaxed text-white/65">Each row changes only that trait from the current sheet. Improvements stop at 99. A zero can be a rounding effect. This compares grades, not the chance of finding a player with that rating.</p>
    <ul className="mt-3 divide-y divide-white/10">{changes.map(change => <li key={change.key} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><span>{ATTRIBUTE_LABELS[change.key]}: {change.from} → {change.to}</span><span className="font-mono font-semibold">+{change.gain} overall</span></li>)}</ul>
  </section>;
}
