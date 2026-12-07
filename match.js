/* ByteSync answer matching.
   Shared by the game (index.html) and the prompt tools (tools/*.mjs), so a prompt that
   passes validation in the tools is matched exactly the same way in the game.
   Sets window.LT_MATCH in the browser, globalThis.LT_MATCH elsewhere. */
(function (g) {
  const ORDER = ['edge', 'deep', 'tail', 'solid', 'buzz', 'hot'];

  // Lowercase, drop accents and punctuation; keep a few symbols that change meaning (B+ tree, A*, C#).
  const norm = s => {
    let t = String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    if (t === '_') return 'underscore';
    t = t.replace(/^-+(xx:[+-]?)?/, '').replace(/=.*$/, '')
      .replace(/\+/g, 'plus').replace(/\*/g, 'star').replace(/#/g, 'sharp').replace(/&/g, 'and');
    return t.replace(/[^a-z0-9]/g, '');
  };

  // Looser keys: without filler words, and without a trailing plural s.
  const STOP = /\b(the|an|a|algorithm|algorithms|pattern|protocol|problem|method|class|interface|policy)\b/g;
  const keysOf = s => {
    const out = new Set();
    for (const v of [norm(s), norm(String(s).toLowerCase().replace(STOP, ' '))]) {
      if (!v) continue;
      out.add(v);
      if (v.length > 3 && v.endsWith('s')) out.add(v.slice(0, -1));
    }
    return out;
  };

  // One prompt in data.js format -> answer list + lookup index.
  // Exact spellings are indexed before loose ones, so an exact match always wins.
  // `collisions` lists exact spellings that two different answers both claim (a data error).
  function buildIndex(P) {
    const list = [], idx = new Map(), collisions = [];
    for (const t of ORDER) {
      if (!P[t]) continue;
      for (const item of P[t].split('|')) {
        const al = item.split('/').map(x => x.trim()).filter(Boolean);
        if (al.length) list.push({ name: al[0], al, tier: t, note: t === 'edge' ? P.note : (P.notes || {})[al[0]] });
      }
    }
    for (const a of list) for (const x of a.al) {
      const k = norm(x);
      if (!k) continue;
      const owner = idx.get(k);
      if (!owner) idx.set(k, a);
      else if (owner !== a) collisions.push({ spelling: x, answer: a.name, tier: a.tier, takenBy: owner.name, takenByTier: owner.tier });
    }
    for (const a of list) for (const x of a.al) for (const k of keysOf(x)) if (!idx.has(k)) idx.set(k, a);
    return { q: P.q, list, idx, collisions };
  }

  const lev = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let lo = i;
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        lo = Math.min(lo, c[j]);
      }
      if (lo > max) return max + 1;
      p = c;
    }
    return p[b.length];
  };

  // What a typed answer matches: {hit} for an accepted answer, {sug} for a near miss, {} otherwise.
  const find = (pr, raw) => {
    const n = norm(raw);
    if (!n) return {};
    const vs = keysOf(raw), d = n.match(/^\d{3}/), nd = n.replace(/\d+[kmgt]?$/, '');
    if (d) vs.add(d[0]);
    if (nd && nd !== n) vs.add(nd);
    for (const v of vs) if (pr.idx.has(v)) return { hit: pr.idx.get(v) };
    const max = n.length >= 8 ? 2 : n.length >= 5 ? 1 : 0;
    if (!max) return {};
    let best = null, bd = max + 1;
    for (const [k, a] of pr.idx) {
      if (k.length < 4) continue;
      const dd = lev(n, k, max);
      if (dd < bd) { bd = dd; best = a; }
    }
    return best ? { sug: best } : {};
  };

  g.LT_MATCH = { ORDER, norm, keysOf, buildIndex, lev, find };
})(typeof window !== 'undefined' ? window : globalThis);
