import assert from 'node:assert/strict';
import worker from '../sites-worker.js';

const assetRequests = [];
const env = { ASSETS: { fetch: async request => {
  assetRequests.push(request.url);
  return new Response(new URL(request.url).pathname);
} } };

for (const origin of ['http://builda99.com', 'http://www.builda99.com', 'https://www.builda99.com']) {
  const response = await worker.fetch(new Request(`${origin}/ratings-and-scoring/?source=review`), env);
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), 'https://builda99.com/ratings-and-scoring/?source=review');
}
assert.equal(assetRequests.length, 0, 'Canonical redirects should happen before asset lookup');
for (const path of ['/updates/', '/ratings-and-scoring/', '/strategy-study/', '/strategy-study.json', '/strategy-study.csv']) assert.equal((await worker.fetch(new Request(`https://builda99.com${path}`), env)).status, 200);
assert.equal((await worker.fetch(new Request('https://builda99.com/missing/'), env)).status, 404);
const preview = await worker.fetch(new Request('https://builda99.preview.workers.dev/'), env);
assert.equal(preview.status, 200, 'Do not redirect preview domains to production');
const slash = await worker.fetch(new Request('https://builda99.com/build-strategy?source=review'), env);
assert.equal(slash.status, 308);
assert.equal(slash.headers.get('location'), 'https://builda99.com/build-strategy/?source=review');
console.log('HTTPS, canonical host, query preservation, previews and 404 routing: PASS');
