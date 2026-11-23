import { ROSTER_UPDATED } from '../data/current/rosterUpdates';

export function ScoringSources() {
  return <section aria-labelledby="scoring-sources" className="mt-10">
    <h2 id="scoring-sources" className="text-xl font-semibold">Method, sources and limits</h2>
    <p className="mt-3 leading-relaxed">The calculator and worked examples use Build a 99’s own positional scoring engine. They measure the game model, not a real player’s ability. No career outcomes or success rates have been sampled for these examples.</p>
    <p className="mt-3 leading-relaxed">All-Time cards are hand-authored game ratings. Current cards use a separate source model with derived categories, leader overrides and documented estimates for missing players. The current roster snapshot is dated {ROSTER_UPDATED}; it is not a live feed. The source fixture records which inputs are estimates.</p>
    <ul className="mt-3 space-y-2 text-hazard underline">
      <li><a href="https://github.com/avishettycodes/BuildA99/blob/main/src/lib/scoring.ts" target="_blank" rel="noreferrer">Overall formula and positional weights</a></li>
      <li><a href="https://github.com/avishettycodes/BuildA99/blob/main/scripts/current-rating-model.ts" target="_blank" rel="noreferrer">Current-rating transformations and leader model</a></li>
      <li><a href="https://github.com/avishettycodes/BuildA99/tree/main/scripts/fixtures" target="_blank" rel="noreferrer">Dated rating inputs and source fixtures</a></li>
    </ul>
    <p className="mt-3 text-sm leading-relaxed text-white/65">Found a mismatch between the formula and the game? <a className="text-hazard underline" href="/contact/">Send a report</a> with the position and all seven trait values so the result can be reproduced.</p>
  </section>;
}
