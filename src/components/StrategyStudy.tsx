import { ATTRIBUTE_LABELS, ERA_LABELS } from '../data/types';
import { strategyStudy as study, studyTotals, unchangedMedians } from '../lib/strategyStudy';
import type { StudyPick } from '../lib/studyTypes';

const percent = (count: number, total: number) => `${(count * 100 / total).toFixed(1)}%`;
const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}`;
const number = (value: number) => value.toLocaleString('en-US');

function Pick({ pick }: { pick: StudyPick }) {
  return <><span className="block font-semibold">{pick.player}</span><span className="mt-1 block text-white/65">{ATTRIBUTE_LABELS[pick.attribute]}: {pick.value}</span></>;
}

export function StrategyStudy() {
  return <>
    <section aria-labelledby="study-findings" className="mt-8">
      <h2 id="study-findings" className="text-2xl font-semibold">What the experiment found</h2>
      <p className="mt-3 leading-relaxed">We ran {number(study.totalPairs)} paired comparisons through the actual game store: {number(study.totalPairs * 2)} bot builds. In every pair, two different picking strategies received exactly the same seven franchises in the same order. Both saw the ratings and used zero rerolls, isolating the effect of which trait they picked.</p>
      <dl className="mt-5 grid gap-3 sm:grid-cols-3">{([
        ['Forecast finished higher', studyTotals.higher],
        ['Same overall', studyTotals.tied],
        ['Forecast finished lower', studyTotals.lower],
      ] as const).map(([label, count]) => <div key={label} className="rounded-lg border border-white/15 bg-white/5 p-4"><dt className="text-sm text-white/65">{label}</dt><dd className="mt-2 font-display text-3xl text-hazard">{number(count)} <span className="text-base text-white/65">({percent(count, study.totalPairs)})</span></dd></div>)}</dl>
      <p className="mt-4 leading-relaxed">The median overall stayed unchanged in {unchangedMedians} of the {study.cases.length} league/position groups. Forecasting helped some builds, but it did not consistently improve every run. These are measured outcomes of two specific algorithms, not observed player win rates or a promise about your next game.</p>
    </section>

    <section className="mt-10" aria-labelledby="study-strategies">
      <h2 id="study-strategies" className="text-2xl font-semibold">The two strategies</h2>
      <h3 className="mt-4 text-lg font-semibold">Largest available rating</h3>
      <p className="mt-2 leading-relaxed">Look at every legal player/empty-trait pair in the current room and take the highest raw rating. Ties use player ID order followed by the game’s trait order. This strategy sees the current room and the open slots. It does not forecast future ratings.</p>
      <h3 className="mt-4 text-lg font-semibold">Forecast-aware picking</h3>
      <p className="mt-2 leading-relaxed">For every still-open trait, find the best available rating in each unvisited franchise, then take the median of those franchise maxima. Fill the unfinished sheet with these estimates. Test every legal pick in the current room against that hypothetical finished sheet, and take the pick with the highest overall from the real scoring engine.</p>
      <p className="mt-2 leading-relaxed">Ties use the sum of the displayed weighted mean and weak-link anchor, then the larger raw rating, then player ID and trait order. The strategy knows the dataset, but never sees the future draw order. A median is only an estimate: several desirable future traits can depend on the same franchise or on franchises that will never appear.</p>
    </section>

    <section className="mt-10" aria-labelledby="study-results">
      <h2 id="study-results" className="text-2xl font-semibold">Results by league and position</h2>
      <p className="mt-3 leading-relaxed">Each row contains {number(study.pairsPerCase)} paired runs. Higher/tied/lower compare forecast-aware overall to largest-rating overall within the same seed. The range under each median is the 10th–90th percentile of final overall, not a confidence interval.</p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-white/15" role="region" aria-label="Strategy experiment results, scroll horizontally" tabIndex={0}>
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Eight equal-sized groups comparing two strategies on the same seven franchise draws</caption>
          <thead className="bg-white/5"><tr>{['League / position', 'Largest-rating median', 'Forecast median', 'Mean paired change', 'Higher / tied / lower'].map(label => <th scope="col" key={label} className="min-w-32 p-3 align-top">{label}</th>)}</tr></thead>
          <tbody>{study.cases.map(item => <tr key={`${item.era}-${item.position}`} className="border-t border-white/10">
            <th scope="row" className="p-3 font-semibold">{ERA_LABELS[item.era]} {item.position}</th>
            <td className="p-3 tabular-nums"><strong>{item.largest.median}</strong><span className="block text-xs text-white/65">p10–p90: {item.largest.p10}–{item.largest.p90}</span></td>
            <td className="p-3 tabular-nums"><strong>{item.forecast.median}</strong><span className="block text-xs text-white/65">p10–p90: {item.forecast.p10}–{item.forecast.p90}</span></td>
            <td className="p-3 tabular-nums">{signed(item.meanDifference)}</td>
            <td className="whitespace-nowrap p-3 tabular-nums">{item.higher} / {item.tied} / {item.lower}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="mt-10" aria-labelledby="study-replays">
      <h2 id="study-replays" className="text-2xl font-semibold">Two real seven-pick comparisons</h2>
      <p className="mt-3 leading-relaxed">These are legal bot runs using the game’s player cards. We selected the largest advantage and largest disadvantage after comparing all {number(study.totalPairs)} pairs. They are extremes, not representative runs. Publishing both makes the failure mode visible.</p>
      {study.examples.map(({ label, comparison: item }) => <article key={label} className="mt-6 rounded-xl border border-white/15 p-4 sm:p-5">
        <h3 className="text-xl font-semibold">{label}</h3>
        <p className="mt-2 text-sm text-white/65">{ERA_LABELS[item.era]} {item.position} · Seed <code className="break-all">{item.seed}</code></p>
        <p className="mt-3 text-lg">Largest rating: <strong>{item.largest.overall} overall</strong> · Forecast: <strong>{item.forecast.overall} overall</strong></p>
        <p className="mt-2 text-sm text-white/65">Lowest raw trait: {item.largest.weakest} for largest-rating picking; {item.forecast.weakest} for forecast-aware picking.</p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label={`${label} pick sequence, scroll horizontally`} tabIndex={0}>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Both strategies see the same franchises in this order</caption>
            <thead><tr><th scope="col" className="min-w-28 p-2">Spin / franchise</th><th scope="col" className="min-w-40 p-2">Largest-rating pick</th><th scope="col" className="min-w-40 p-2">Forecast-aware pick</th></tr></thead>
            <tbody>{item.largest.picks.map((pick, index) => <tr key={index} className="border-t border-white/10"><th scope="row" className="p-2 font-normal">{index + 1}. {pick.team}</th><td className="p-2"><Pick pick={pick} /></td><td className="p-2"><Pick pick={item.forecast.picks[index]} /></td></tr>)}</tbody>
          </table>
        </div>
      </article>)}
    </section>

    <section className="mt-10" aria-labelledby="study-lessons">
      <h2 id="study-lessons" className="text-2xl font-semibold">What to do with the result</h2>
      <h3 className="mt-4 text-lg font-semibold">A smaller number can leave a stronger build</h3>
      <p className="mt-2 leading-relaxed">In the advantage example, both strategies started with Drew Brees’s 99 accuracy and Eli Manning’s 96 clutch. At Minnesota, largest-rating picking took Daunte Culpepper’s 96 arm strength. The forecast chose Fran Tarkenton’s 92 mobility. Largest-rating picking reached the Rams with mobility still empty and finished with Vince Ferragamo’s 58. The forecast had already secured mobility and could use Norm Van Brocklin’s 97 deep ball instead.</p>
      <h3 className="mt-4 text-lg font-semibold">A forecast can leave exactly the same hole</h3>
      <p className="mt-2 leading-relaxed">In the disadvantage example, largest-rating picking secured Kyler Murray’s 96 mobility immediately. The forecast took Kurt Warner’s 96 accuracy instead, planning around typical future mobility. It also reached the Rams with mobility still empty and took Ferragamo’s 58. Largest-rating picking had pocket presence open and could finish with Warner’s 92. Both strategies can strand a slot; the forecast does not know which remaining franchises will be drawn.</p>
      <p className="mt-3 leading-relaxed">For play, use the forecast idea as a question: which empty slot would be hardest to fill if the next room were unhelpful? Do not treat its choice as an instruction to reject every larger rating. The tied medians and forecast losses show why that rule would overstate the evidence. This study says nothing about the best time to reroll, Hard mode knowledge or a low-overall daily objective.</p>
    </section>

    <section className="mt-10" aria-labelledby="study-method">
      <h2 id="study-method" className="text-2xl font-semibold">Method, reproduction and limits</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
        <li>Published {study.published}. Current-player snapshot: {study.rosterDate}. This is a dated experiment, not live roster advice.</li>
        <li>Four positions and two leagues, with {number(study.pairsPerCase)} deterministic seeds per group. Seeds are <code className="break-all">{study.version}:league:position:index</code>, with index 0–{study.pairsPerCase - 1}.</li>
        <li>All runs use Normal mode with ratings visible. Neither strategy spends a reroll. Every pick is submitted to the actual game store, which must accept it. Each run fills seven traits from seven different franchises without reusing a player card.</li>
        <li>Mean is the arithmetic average; median averages the two middle values. Percentiles use the nearest-rank method. Counts and means come from final rounded overall values.</li>
        <li>Career simulation, yards, awards, human behavior and real football performance are outside this experiment. The forecast is a one-step approximation, not an optimal strategy.</li>
        <li>Results depend on this roster snapshot, the positional formula, tie rules and seed set. We did not tune the strategies to improve the published results or claim these seeds describe every possible draw.</li>
      </ul>
      <p className="mt-4 text-sm text-white/65">Input and method SHA-256: <code className="break-all">{study.inputsHash}</code></p>
      <div className="mt-4 flex flex-wrap gap-4 text-hazard underline"><a href="/strategy-study.csv" download>Download all {number(study.totalPairs)} paired results (CSV)</a><a href="/strategy-study.json" download>Download summary and full replays (JSON)</a><a href="https://github.com/avishettycodes/BuildA99/blob/main/scripts/strategy-study.ts" target="_blank" rel="noreferrer">Read the experiment code</a></div>
      <p className="mt-4 leading-relaxed">To reproduce this historical report, check out the <a className="text-hazard underline" href="https://github.com/avishettycodes/BuildA99/commits/main/src/data/strategyStudy.json" target="_blank" rel="noreferrer">Git revision that published it</a>, install dependencies with <code>npm ci</code>, then run <code>npm run study:reproduce</code>. The check compares every result and both replay sequences. Later game updates can change the input hash and require the historical revision.</p>
      <p className="mt-3 leading-relaxed">You can also <a className="text-hazard underline" href="/ratings-and-scoring/#scoring-lab">test the finished trait sheets in the scoring lab</a>. Found a reproducibility problem? <a className="text-hazard underline" href="/contact/">Send the seed and position</a> so it can be investigated.</p>
    </section>
  </>;
}
