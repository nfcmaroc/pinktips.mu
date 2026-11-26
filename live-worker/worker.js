// Pink Tips: "is she live on TikTok?" Cloudflare Worker "pinktips-live" (readable copy of what is deployed).
// Address: https://pinktips-live.cachets-maroc.workers.dev/   Answer: {"live":true|false,"ok":true|false}
// Remembered 60 s, so TikTok is asked at most once a minute. ok:false = TikTok did not return the profile page,
// and the site then shows nothing. It reads the public profile page: roomId is "" offline, a number while live.
const USER = 'pink_tips_mrw';
const HEAD = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };

export default {
  async fetch(request, env, ctx) {
    const cache = caches.default;
    const key = new Request('https://pinktips-live.invalid/state');
    const hit = await cache.match(key);
    if (hit) return new Response(await hit.text(), { headers: HEAD });
    let live = false, ok = false;
    try {
      const r = await fetch('https://www.tiktok.com/@' + USER, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9' } });
      const t = r.status === 200 ? await r.text() : '';
      const i = t.indexOf('__UNIVERSAL_DATA_FOR_REHYDRATION__');
      if (i > 0) {
        const a = t.indexOf('>', i) + 1;
        const b = t.indexOf('</script>', a);
        const u = JSON.parse(t.slice(a, b))['__DEFAULT_SCOPE__']['webapp.user-detail'].userInfo.user;
        live = !!u.roomId;
        ok = true;
      }
    } catch (e) {}
    const body = JSON.stringify({ live, ok });
    ctx.waitUntil(cache.put(key, new Response(body, { headers: { 'Cache-Control': 'max-age=' + (ok ? 60 : 20) } })));
    return new Response(body, { headers: HEAD });
  },
};
