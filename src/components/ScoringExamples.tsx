import { ATTRIBUTE_LABELS } from '../data/types';
import { LAB_POSITIONS, positionExtremes, scoringExamples } from '../lib/scoringExamples';

export function ScoringExamples() {
  return <section aria-labelledby="worked-examples" className="mt-10">
    <h2 id="worked-examples" className="scroll-mt-24 font-display text-3xl uppercase">Worked examples from the game engine</h2>
    <p className="mt-3 leading-relaxed">These are controlled trait sheets. Every unmentioned trait is 90. They show what the formula does, without a lucky spin or a random career affecting the comparison. They do not promise that a particular franchise sequence can produce the same sheet.</p>
    {LAB_POSITIONS.map(position => {
      const examples = scoringExamples(position);
      const { primary, secondary } = positionExtremes(position);
      return <section key={position} className="mt-6">
        <h3 className="text-xl font-semibold">{position}: {ATTRIBUTE_LABELS[primary].toLowerCase()} versus {ATTRIBUTE_LABELS[secondary].toLowerCase()}</h3>
        <div className="mt-3 overflow-x-auto rounded-lg border border-white/15">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{position} scoring comparison. Mean and anchor are shown to one decimal; overall is rounded by the engine.</caption>
            <thead className="bg-white/5"><tr><th scope="col" className="min-w-48 p-3">Trait sheet</th><th scope="col" className="p-3">Weighted mean</th><th scope="col" className="p-3">Weak-link anchor</th><th scope="col" className="p-3">Overall</th></tr></thead>
            <tbody>{examples.map(example => <tr key={example.name} className="border-t border-white/10">
              <th scope="row" className="p-3 font-normal">{example.name}</th>
              <td className="p-3 tabular-nums">{example.result.weightedMean.toFixed(1)}</td>
              <td className="p-3 tabular-nums">{example.result.weakAnchor.toFixed(1)}</td>
              <td className="p-3 font-semibold tabular-nums">{example.result.overall}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-white/65">Repairing {ATTRIBUTE_LABELS[primary].toLowerCase()} from 60 to 75 raises this {position} from {examples[1].result.overall} to {examples[2].result.overall} overall. Moving the same 60 to {ATTRIBUTE_LABELS[secondary].toLowerCase()} instead produces {examples[3].result.overall} overall. A lower positional weight reduces the penalty; it does not remove it.</p>
      </section>;
    })}
    <p className="mt-5 text-sm leading-relaxed text-white/65">The engine rounds overall from its full-precision inputs. Recalculating it from the one-decimal columns can differ at a rounding boundary. These examples update with the game’s scoring code.</p>
  </section>;
}
