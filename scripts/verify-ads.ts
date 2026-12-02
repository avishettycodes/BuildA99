import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canShowArticleAd, validAdSlot } from '../src/lib/ads';
import { pageContent } from '../src/lib/pageContent';

assert.equal(validAdSlot(' 1234567890 '), '1234567890');
for (const value of [undefined, '', 'ca-pub-1226733358806955', '123', 'not-a-slot']) assert.equal(validAdSlot(value), '');

for (const page of ['build-strategy', 'ratings-and-scoring']) {
  assert(canShowArticleAd(`/${page}/`, '', ''));
  assert(!canShowArticleAd(`/${page}/`, '?debug', ''));
  assert(!canShowArticleAd(`/${page}/`, '', '#privacy-policy'));
}
for (const path of ['/updates/', '/strategy-study/', '/', '/404.html', '/missing/', '/how-to-play/', '/privacy-policy/', '/cookie-policy/', '/terms-of-use/', '/contact/', '/about/']) {
  assert(!canShowArticleAd(path, '', ''));
}
for (const path of ['index.html', '404.html', ...Object.keys(pageContent).map(id => `${id}/index.html`)]) {
  const html = readFileSync(`dist/${path}`, 'utf8');
  assert(!html.includes('pagead2.googlesyndication.com'), `Global advertising on ${path}`);
  if (path !== '404.html') assert(html.includes('google-adsense-account'));
  if (path.includes('/')) {
    const page = pageContent[path.split('/')[0]];
    assert(html.includes(page.title.replaceAll('&', '&amp;')));
    assert(html.includes(page.sections[0][1].slice(0, 30)));
  }
}
assert(readFileSync('dist/404.html', 'utf8').includes('noindex, follow'));
assert(readFileSync('dist/ads.txt', 'utf8').includes('pub-1226733358806955'));
console.log('Ad eligibility and generated content: PASS');

const scoring = readFileSync('dist/ratings-and-scoring/index.html', 'utf8');
assert(scoring.includes('Worked examples from the game engine'));
assert.equal((scoring.match(/<table/g) ?? []).length, 4);
assert(scoring.includes('Overall formula and positional weights'));
assert(readFileSync('dist/privacy-policy/index.html', 'utf8').includes('Cloudflare hosts the public production site'));

const study = readFileSync('dist/strategy-study/index.html', 'utf8');
assert(study.includes('What the experiment found'));
const report = JSON.parse(readFileSync('src/data/strategyStudy.json', 'utf8'));
for (const example of report.examples) assert(study.includes(example.comparison.seed));
assert.equal((study.match(/<table/g) ?? []).length, 3);
assert(study.includes('strategy-study.csv'));
