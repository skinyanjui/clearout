window.__TEST_NOPHONE = window.__PHONEGATE ? false : true;
(() => {
  const seed = window.__SEED || [];
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const docs = new Map(seed), subs = new Set();
  if (!window.__NO_NEAR && window.__UID) { const pp = 'data/users/' + window.__UID + '/prefs', cur = docs.get(pp) || {}; if (!cur.near) docs.set(pp, Object.assign({}, cur, { near: 'Downtown Evansville' })); }
  const segs = p => p.split('/');
  const snapDoc = p => { const d = docs.get(p); return { id: segs(p).pop(), exists: !!d, data: () => d ? JSON.parse(JSON.stringify(d)) : undefined, metadata: { fromCache: false, hasPendingWrites: false } }; };
  const inCol = (c, p) => p.startsWith(c + '/') && segs(p).length === segs(c).length + 1;
  const run = q => { const l = [...docs.keys()].filter(p => inCol(q.path, p)).sort().map(snapDoc); return { docs: l, size: l.length, empty: !l.length, docChanges: () => [], metadata: { fromCache: false, hasPendingWrites: false } }; };
  window.__subCount = () => subs.size;
  const ping = () => { for (const s of subs) setTimeout(s, 0); };
  const merge = (a, b) => { for (const [k, v] of Object.entries(b)) { if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], v); else a[k] = v; } return a; };
  const check = p => { if (!/^[A-Za-z0-9_\-.~:@+]+(\/[A-Za-z0-9_\-.~:@+]+)*$/.test(p)) throw new TypeError('bad path ' + p); };
  const sizeOk = d => { if (JSON.stringify(d).length > 262144) throw { code: 'invalid_argument', message: 'too large' }; };
  const query = q => ({ where: () => query(q), orderBy: () => query(q), limit: () => query(q), get: async () => run(q), onSnapshot(next, err) { if (subs.size >= 64) { setTimeout(() => err && err({ code: 'resource_exhausted', message: 'at most 64 subscriptions per view' }), 0); return () => {}; } const s = () => next(run(q)); subs.add(s); setTimeout(s, 0); return () => subs.delete(s); } });
  const doc = p => { check(p); if (segs(p).length % 2) throw new TypeError('doc path parity ' + p); return { id: segs(p).pop(), path: p, get: async () => { if ((window.__FAIL_GET || []).includes(p)) throw { code: 'unavailable', message: 'read failed' }; return snapDoc(p); },
    set: async d => { if (window.__FAIL_ONCE && window.__FAIL_ONCE[p]) { const c = window.__FAIL_ONCE[p]; delete window.__FAIL_ONCE[p]; window.__writes.push(['fail', p]); throw { code: c, message: 'failed once' }; } sizeOk(d); window.__writes.push(['set', p]); docs.set(p, JSON.parse(JSON.stringify(d))); ping(); },
    update: async d => { if (window.__FAIL_ONCE && window.__FAIL_ONCE[p]) { const c = window.__FAIL_ONCE[p]; delete window.__FAIL_ONCE[p]; window.__writes.push(['fail', p]); throw { code: c, message: 'failed once' }; } const c = docs.get(p); if (!c) throw { code: 'invalid_argument', message: 'missing doc ' + p }; const m = merge(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(d))); sizeOk(m); window.__writes.push(['update', p]); docs.set(p, m); ping(); },
    delete: async () => { window.__writes.push(['delete', p]); docs.delete(p); ping(); },
    onSnapshot(next, err) { if (subs.size >= 64) { setTimeout(() => err && err({ code: 'resource_exhausted', message: 'at most 64 subscriptions per view' }), 0); return () => {}; } const s = () => { if (!(window.__HOLD || []).includes(p)) next(snapDoc(p)); }; subs.add(s); setTimeout(s, 0); return () => subs.delete(s); }, collection: c => col(p + '/' + c) }; };
  const col = p => { check(p); if (!(segs(p).length % 2)) throw new TypeError('collection path parity ' + p); return Object.assign(query({ path: p }), { path: p, doc: id => doc(p + '/' + (id || rid())), add: async d => { const r = doc(p + '/' + rid()); await r.set(d); return r; } }); };
  window.__writes = [];
  window.__dump = () => [...docs.entries()];
  const db = { doc, collection: col };
  const names = { u_sam: 'Sam R.', u_dale: 'Dale H.', u_keisha: 'Keisha W.' };
  const uid = window.__UID;
  const user = { id: async () => uid, me: async () => ({ id: uid, name: names[uid] || '', avatarUrl: '', color: '#000', email: null, isOwner: uid === 'u_sam', canEdit: uid === 'u_sam' }),
    can: async () => window.__RO ? false : true, isOwner: async () => uid === 'u_sam', canEdit: async () => uid === 'u_sam',
    profiles: async ids => Object.fromEntries([].concat(ids).map(i => [i, { id: i, name: names[i] || '', avatarUrl: '', color: '#000', email: null, isMe: i === uid, guest: false, roles: null }])) };
  const answers = [
    { name: 'Wilson Pro Staff tennis racket', category: 'Sports', brand: 'Wilson', premium: true, condition: 'Good', retail: 229, description: 'Grip tape is worn, strings are intact, comes with a cover.', sellable: true },
    { name: 'DeWalt 20V drill kit', category: 'Tools', brand: 'DeWalt', premium: true, condition: 'Good', retail: 159, description: 'Two batteries and the charger are included.', sellable: true },
    { name: 'Floor lamp, cracked base', category: 'Home & decor', brand: '', premium: false, condition: 'Poor', retail: 40, description: 'The base is cracked through.', sellable: false },
    { name: 'Oak dining chairs, set of 4', category: 'Furniture', brand: '', premium: false, condition: 'Good', retail: 400, description: 'Solid oak with light scuffs on the legs.', sellable: true }];
  let n = 0;
  const sample = Object.assign(async (input, opts) => { await new Promise(r => setTimeout(r, 250)); window.__sampled = (window.__sampled || 0) + 1; if (!opts || !opts.images || !opts.images[0]) throw { code: 'invalid', message: 'no image' }; const A = window.__ANSWERS || answers; return { text: 'Sure: ' + JSON.stringify(A[(n++) % A.length]), truncated: false }; }, { limits: async () => ({ images: true }) });
  window.claude = { use: async name => { await new Promise(r => setTimeout(r, 40)); if (name === 'db') return db; if (name === 'user') return user; if (name === 'sample') return window.__NOAI ? null : sample; if (name === 'downloads') return { save: async o => { window.__saved = o; return { status: 'saved' }; } }; return null; } };
})();
