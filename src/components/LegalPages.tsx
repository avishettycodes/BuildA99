import { useEffect, useRef } from 'react';
import { ArticleAd } from './AdLayout';
import { ScoringExamples } from './ScoringExamples';
import { ScoringLab } from './ScoringLab';
import { ScoringSources } from './ScoringSources';
import { StrategyStudy } from './StrategyStudy';

import { legalOwner, legalReady, contactEmail, validEmail } from '../lib/legal';

import { pageContent as content } from '../lib/pageContent';

export function LegalPage({ page }: { page: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const article = content[page];
  useEffect(() => {
    if (!article) return;
    const previous = document.title;
    document.title = `${article.title} | Build a 99`;
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    else heading.current?.focus();
    return () => { document.title = previous; };
  }, [article]);
  if (!article) return null;
  return <main className="mx-auto max-w-3xl px-5 py-8 text-white/85">
    <a href="/" className="text-hazard underline">Back to game</a>
    <h1 ref={heading} tabIndex={-1} className="mt-6 font-display text-4xl uppercase">{article.title}</h1>
    <p className="mt-2 text-sm text-white/60">Updated {article.updated ?? 'November 13, 2026'}</p>
    {!legalReady && <p role="status" className="mt-4 rounded-lg border border-amber-400/50 p-4 text-sm">Draft for review. Operator identity and contact details must be completed before public launch.</p>}
    {article.sections.map(([title, text]) => <section key={title} className="mt-6">
      <h2 className="text-xl font-semibold">{title}</h2><p className="mt-2 leading-relaxed">{text}</p>
    </section>)}
    {page === 'strategy-study' && <StrategyStudy />}
    {page === 'ratings-and-scoring' && <><ScoringLab /><ScoringExamples /><ScoringSources /></>}
    {page === 'build-strategy' && <p className="mt-6 leading-relaxed">Want to check a decision against the formula? <a className="text-hazard underline" href="/ratings-and-scoring/#worked-examples">Compare worked trait sheets</a>, then <a className="text-hazard underline" href="/ratings-and-scoring/#scoring-lab">try your own seven ratings in the scoring lab</a>.</p>}
    {article.references && <section className="mt-8">
      <h2 className="text-xl font-semibold">Source records and related tools</h2>
      <ul className="mt-3 space-y-2">{article.references.map(([label, href]) => <li key={href}><a href={href} className="text-hazard underline">{label}</a></li>)}</ul>
    </section>}
    <nav aria-label="Related guides" className="mt-8 flex flex-wrap gap-4 text-hazard underline"><a href="/how-to-play/">How to Play</a><a href="/build-strategy/">Build Strategy</a><a href="/strategy-study/">Strategy Study</a><a href="/ratings-and-scoring/">Ratings &amp; Scoring</a></nav>
    <ArticleAd key={page} />
    <section className="mt-8 border-t border-white/20 pt-5">
      <h2 className="text-xl font-semibold">Operator and contact</h2>
      <p className="mt-2">{legalOwner || 'Operator details pending.'}</p>
      {validEmail ? <a className="text-hazard underline" href={`mailto:${contactEmail}`}>{contactEmail}</a> : <p>Contact address pending.</p>}
      {page === 'privacy-policy' && <p className="mt-3"><a className="text-hazard underline" href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare privacy policy</a> · <a className="text-hazard underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">How Google uses information from partner sites</a> · <a className="text-hazard underline" href="https://myadcenter.google.com/" target="_blank" rel="noreferrer">Google ad personalization controls</a></p>}
    </section>
  </main>;
}
