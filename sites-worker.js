/** Serve known static pages and return a real 404 for unknown document URLs. */
const pages = new Set(['/', '/how-to-play/', '/build-strategy/', '/strategy-study/', '/ratings-and-scoring/', '/about/', '/updates/', '/privacy-policy/', '/cookie-policy/', '/terms-of-use/', '/contact/']);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const productionHost = url.hostname === 'builda99.com' || url.hostname === 'www.builda99.com';
    if (productionHost && (url.protocol !== 'https:' || url.hostname !== 'builda99.com')) {
      url.protocol = 'https:';
      url.hostname = 'builda99.com';
      url.port = '';
      return Response.redirect(url.toString(), 308);
    }
    const path = url.pathname;
    if (pages.has(path) || path.startsWith('/assets/') || ['/ads.txt', '/strategy-study.csv', '/strategy-study.json', '/robots.txt', '/sitemap.xml', '/favicon.svg', '/icons.svg', '/apple-touch-icon.png', '/og.png'].includes(path)) {
      return env.ASSETS.fetch(request);
    }
    if (pages.has(`${path}/`)) {
      url.pathname = `${path}/`;
      return Response.redirect(url.toString(), 308);
    }
    url.pathname = '/404';
    const response = await env.ASSETS.fetch(new Request(url, request));
    return new Response(response.body, { status: 404, headers: response.headers });
  },
};
