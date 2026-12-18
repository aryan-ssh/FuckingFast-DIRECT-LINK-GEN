// ==UserScript==
// @name         FF Bulk Direct Links
// @namespace    ff-bulk-resolver
// @version      2.1
// @description  Grab all fuckingfast.co links from a page (or paste them) and turn them into direct download links for JDownloader 2.
// @match        https://fuckingfast.co/*
// @match        https://www.fuckingfast.co/*
// @match        https://fitgirl-repacks.site/*
// @match        https://*.fitgirl-repacks.site/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  // File page links, e.g. https://fuckingfast.co/abc123#Game.part01.rar (not /dl/ links, not /f/<id>/go paths)
  const PAGE_RE = /https?:\/\/(?:www\.)?fuckingfast\.co\/(?!dl\/)[A-Za-z0-9]+(?![A-Za-z0-9\/])(?:#[^\s"'<>&]*)?/g;
  const HANDOFF = '#ffbulk=';
  const IS_FF = /^(?:www\.)?fuckingfast\.co$/.test(location.hostname);
  const BM = !!window.__ffBM; // set when run as a bookmarklet (a click by the user)
  window.__ffBM = 0;

  // Pick fuckingfast.co file links out of any text, one per file, in order.
  function collect(text) {
    const seen = new Set();
    return (text.match(PAGE_RE) || []).filter(function (u) {
      const k = idOf(u);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  function idOf(u) {
    return u.split('#')[0].replace(/^https?:\/\/(?:www\.)?fuckingfast\.co\//, '').replace(/[\/?].*$/, '');
  }
  function nameOf(u) {
    const h = u.split('#')[1];
    if (!h) return idOf(u);
    try { return decodeURIComponent(h); } catch (e) { return h; }
  }

  // ---------- Any other site (e.g. a FitGirl game page): gather links, send them to a fuckingfast.co tab ----------
  if (!IS_FF) {
    // The hand-off is a real <a target=_blank> the user clicks, never window.open(): browsers (Brave especially)
    // block window.open from bookmarklets and confirm() dialogs as a popup.
    const GCSS = `:host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}
.card{position:fixed;top:16px;right:16px;z-index:2147483647;width:360px;max-width:calc(100vw - 32px);background:#15171c;
  color:#e8e8ea;font:13px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;border:1px solid #2c2f36;border-radius:12px;
  box-shadow:0 12px 48px #000a;padding:14px 16px}
.hd{display:flex;align-items:center;font-size:15px;font-weight:700;margin-bottom:6px}.hd span{flex:1}
.x{background:none;border:0;color:#9a9fab;font-size:18px;cursor:pointer;padding:0 4px}.x:hover{color:#fff}
.go{display:block;text-align:center;background:#3b6cf6;color:#fff;text-decoration:none;font-weight:600;font-size:14px;
  padding:11px 14px;border-radius:8px;margin:10px 0 8px}.go:hover{background:#2f5be0}
.mut{color:#9a9fab}.step{background:#1f2229;border-radius:8px;padding:8px 10px;margin-top:8px}
.sm{background:#2c2f36;color:#e8e8ea;border:0;border-radius:6px;padding:5px 10px;font:inherit;cursor:pointer;margin-top:8px}
.pill{position:fixed;bottom:16px;right:16px;z-index:2147483647;background:#3b6cf6;color:#fff;text-decoration:none;
  font:600 14px system-ui,sans-serif;padding:11px 16px;border-radius:10px;box-shadow:0 6px 20px #0006}.pill:hover{background:#2f5be0}`;

    const old = document.getElementById('ffb-grab');
    if (old) old.remove();
    const host = document.createElement('div');
    host.id = 'ffb-grab';
    const sh = host.attachShadow({ mode: 'open' });
    sh.innerHTML = '<style>' + GCSS + '</style>' +
      '<div class="card" hidden><div class="hd"><span id="t"></span><button class="x" id="x" title="Close">×</button></div>' +
      '<div id="body"><a class="go" id="go" target="_blank"></a>' +
      '<div class="step" id="bmstep" hidden><b>Next:</b> on the fuckingfast.co tab that opens, click the ' +
      '<b>FF Direct Links</b> bookmark once more. It starts on its own.</div>' +
      '<button class="sm" id="cp">Copy the links instead</button></div>' +
      '<div id="none" class="mut" hidden>Open the game page that lists them (e.g. its FitGirl page) and click the bookmark there. ' +
      'If the links are in a collapsed section or on a paste page, open that first.<br><br>' +
      'Or open any fuckingfast.co link and paste your links into the panel.</div></div>' +
      '<a class="pill" id="pill" target="_blank" hidden></a>';
    document.body.appendChild(host);
    const g = function (id) { return sh.getElementById(id); };
    let found = [];

    const refresh = function () {
      found = collect(document.documentElement.innerHTML);
      const n = found.length;
      const href = n ? 'https://fuckingfast.co/' + idOf(found[0]) + HANDOFF + encodeURIComponent(found.join('\n')) : '';
      if (BM) {
        sh.querySelector('.card').hidden = false;
        g('t').textContent = n ? '⚡ ' + n + ' fuckingfast.co link' + (n === 1 ? '' : 's') + ' found'
          : '⚡ No fuckingfast.co links here';
        g('body').hidden = !n; g('none').hidden = !!n; g('bmstep').hidden = false;
        g('go').href = href;
        g('go').textContent = 'Open in fuckingfast.co →';
      } else { // Tampermonkey: one-click button, the fuckingfast.co tab starts by itself
        g('pill').hidden = !n;
        g('pill').href = href;
        g('pill').textContent = '⚡ Get ' + n + ' direct links';
        g('pill').title = 'Turn the ' + n + ' fuckingfast.co links on this page into direct download links';
      }
    };
    refresh();
    g('x').onclick = function () { host.remove(); };
    g('go').addEventListener('click', function () { if (!BM) host.remove(); });
    g('cp').onclick = function () {
      const b = this;
      navigator.clipboard.writeText(found.join('\n')).then(function () { b.textContent = '✓ Copied ' + found.length + ' links'; },
        function () { b.textContent = 'Copy blocked by the browser'; });
    };

    // Links can show up late (spoilers filled by script, paste pages that decrypt in the browser): keep watching a while.
    let timer = 0;
    const mo = new MutationObserver(function (muts) {
      if (muts.every(function (m) { return host.contains(m.target) || m.target === host; })) return;
      clearTimeout(timer);
      timer = setTimeout(function () { if (collect(document.documentElement.innerHTML).length !== found.length) refresh(); }, 400);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    setTimeout(function () { mo.disconnect(); }, 30000);
    return;
  }

  // ---------- fuckingfast.co: the panel ----------
  const existing = document.getElementById('ffb-host');
  if (existing) { existing.dispatchEvent(new CustomEvent('ffb-open', { detail: { bm: BM } })); return; }

  const ORIGIN = location.origin;
  const STORE = 'ffb-state';
  const DL_RE = /window\.open\(\s*["'](https?:\/\/[^"']*fuckingfast\.co\/dl\/[^"']+)["']/;
  const DL_FALLBACK = /https?:\/\/[a-z.]*fuckingfast\.co\/dl\/[A-Za-z0-9_\-]+/;

  const CSS = `
:host{all:initial}
*{box-sizing:border-box}
[hidden]{display:none!important}
.panel{position:fixed;top:16px;right:16px;z-index:2147483647;width:560px;max-width:calc(100vw - 32px);
  max-height:calc(100vh - 32px);display:flex;flex-direction:column;background:#15171c;color:#e8e8ea;
  font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;border:1px solid #2c2f36;border-radius:12px;
  box-shadow:0 12px 48px #000a;overflow:hidden}
.hd{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid #262930;font-size:15px}
.hd b{flex:1}
.body{padding:12px;overflow:auto;flex:1;min-height:0}
.ft{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #262930;background:#1a1d23;flex-wrap:wrap}
label{display:block;font-weight:600;margin-bottom:2px}
.mut{color:#9a9fab;font-weight:400}
textarea{width:100%;height:110px;background:#0e0f12;color:#e8e8ea;border:1px solid #2c2f36;border-radius:8px;
  padding:8px;font:12px/1.5 ui-monospace,Consolas,monospace;resize:vertical;margin-top:6px}
textarea:focus{outline:2px solid #3b6cf6;outline-offset:-1px}
.bar{display:flex;align-items:center;gap:8px;margin-top:8px}
.bar .mut{margin-left:auto}
button{font:inherit;border:0;border-radius:8px;padding:7px 12px;cursor:pointer;color:#fff;background:#2c2f36}
button:hover:not(:disabled){filter:brightness(1.15)}
button:disabled{opacity:.45;cursor:default}
button:focus-visible{outline:2px solid #8fb0ff;outline-offset:2px}
.pri{background:#3b6cf6;font-weight:600}
.big{flex:1;padding:10px 14px;font-size:14px}
.done{background:#1f9d55!important}
.ic{background:none;color:#9a9fab;font-size:18px;line-height:1;padding:2px 8px}
.ic:hover{color:#fff}
.prog{height:4px;background:#262930;border-radius:4px;margin-top:10px;overflow:hidden}
.prog i{display:block;height:100%;width:0;background:#3b6cf6;transition:width .25s}
#st{margin-top:6px;min-height:19px;white-space:pre-wrap}
#st.err{color:#ff8a80}
.list{margin-top:8px;border:1px solid #262930;border-radius:8px;max-height:300px;overflow:auto}
.it{display:flex;align-items:center;gap:10px;padding:6px 8px 6px 10px}
.it+.it{border-top:1px solid #20232a}
.dot{width:8px;height:8px;border-radius:50%;flex:none;background:#4a4e58}
.working .dot{background:#3b6cf6;animation:p 1s infinite}
.ok .dot{background:#2ecc71}.fail .dot{background:#ff6b6b}.skipped .dot{background:#e0a030}
@keyframes p{50%{opacity:.3}}
.nm{flex:1;min-width:0}
.nm div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sub{font-size:11.5px;color:#9a9fab;font-family:ui-monospace,Consolas,monospace}
.fail .sub,.skipped .sub{color:#ff8a80;font-family:inherit;white-space:normal!important}
.sm{padding:4px 10px;font-size:12px;flex:none}
.pill{position:fixed;bottom:16px;right:16px;z-index:2147483647;background:#3b6cf6;color:#fff;font:600 13px system-ui,sans-serif;
  padding:9px 14px;border-radius:999px;box-shadow:0 6px 20px #0006}
`;

  const HTML = `
<div class="panel" role="dialog" aria-label="FF Direct Links" hidden>
  <div class="hd"><b>⚡ FF Direct Links</b>
    <button class="ic" id="min" title="Minimize (Esc)" aria-label="Minimize">–</button>
    <button class="ic" id="close" title="Close" aria-label="Close">×</button></div>
  <div class="body">
    <label for="in">fuckingfast.co links <span class="mut">(paste any text; duplicates are skipped)</span></label>
    <div class="mut">Tip: click the bookmark on a FitGirl game page and its links come here on their own.
      Delete lines for parts you don't want.</div>
    <textarea id="in" spellcheck="false" placeholder="https://fuckingfast.co/abc123#Game.part01.rar&#10;https://fuckingfast.co/def456#Game.part02.rar"></textarea>
    <div class="bar">
      <button class="pri" id="go" title="Ctrl+Enter">Get direct links</button>
      <button id="stop" disabled>Stop</button>
      <span class="mut" id="cnt"></span>
    </div>
    <div class="prog"><i id="pb"></i></div>
    <div id="st" class="mut" aria-live="polite"></div>
    <div class="list" id="list" hidden></div>
  </div>
  <div class="ft">
    <button class="pri big" id="copy" disabled>Copy all</button>
    <button id="save" disabled>Save .txt</button>
    <button id="retry" hidden>Retry failed</button>
  </div>
</div>
<button class="pill" id="pill" hidden>⚡ FF links</button>`;

  const host = document.createElement('div');
  host.id = 'ffb-host';
  const sh = host.attachShadow({ mode: 'open' });
  sh.innerHTML = '<style>' + CSS + '</style>' + HTML;
  document.body.appendChild(host);
  const $ = function (id) { return sh.getElementById(id); };
  const panel = sh.querySelector('.panel');

  let items = [];      // {url, id, name, status: pending|working|ok|fail|skipped, link, err}
  let running = false;
  let stopFlag = false;

  const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function setStatus(t, isErr) { $('st').textContent = t; $('st').className = isErr ? 'err' : 'mut'; }
  function show(open) { panel.hidden = !open; $('pill').hidden = open; if (open) $('in').focus(); }
  function okLinks() { return items.filter(function (i) { return i.status === 'ok'; }).map(function (i) { return i.link; }); }
  function badIdx() {
    const r = [];
    items.forEach(function (it, i) { if (it.status === 'fail' || it.status === 'skipped') r.push(i); });
    return r;
  }

  function render() {
    const list = $('list');
    const top = list.scrollTop;
    list.textContent = '';
    list.hidden = !items.length;
    items.forEach(function (it) {
      const row = el('div', 'it ' + it.status);
      row.append(el('span', 'dot'));
      const nm = el('div', 'nm');
      const t = el('div', null, it.name);
      t.title = it.url;
      nm.append(t);
      const sub = it.err || it.link || (it.status === 'working' ? 'Resolving…' : '');
      if (sub) nm.append(el('div', 'sub', sub));
      row.append(nm);
      if (it.status === 'ok') {
        const b = el('button', 'sm', 'Copy');
        b.title = 'Copy this direct link';
        b.onclick = function () { copyText(it.link, b); };
        row.append(b);
      }
      list.append(row);
    });
    list.scrollTop = top;

    const ok = okLinks().length;
    const bad = badIdx().length;
    const done = items.filter(function (i) { return i.status !== 'pending' && i.status !== 'working'; }).length;
    $('pb').style.width = items.length ? (100 * done / items.length) + '%' : '0';
    if (!$('copy').classList.contains('done')) $('copy').textContent = ok ? 'Copy all ' + ok + ' links' : 'Copy all';
    $('copy').disabled = !ok;
    $('save').disabled = !ok;
    $('retry').hidden = running || !bad;
    $('retry').textContent = 'Retry ' + bad + ' failed';
    $('go').disabled = running;
    $('stop').disabled = !running;
    $('pill').textContent = running ? '⚡ ' + done + ' / ' + items.length + ' resolving…'
      : ok ? '⚡ ' + ok + ' direct links ready' : '⚡ FF links';

    try { sessionStorage.setItem(STORE, JSON.stringify({ t: Date.now(), input: $('in').value, items: items })); } catch (e) {}
  }

  function updateCount() {
    const n = collect($('in').value).length;
    $('cnt').textContent = n ? n + ' link' + (n === 1 ? '' : 's') + ' found' : '';
  }

  async function backoff(attempt) {
    for (let s = Math.min(60, 4 * Math.pow(2, attempt)); s > 0 && !stopFlag; s--) {
      setStatus('The site is rate limiting, waiting ' + s + 's…');
      await sleep(1000);
    }
  }

  function fail(msg, flags) { const e = new Error(msg); Object.assign(e, flags || {}); return e; }

  async function resolveOne(id) {
    const pageUrl = ORIGIN + '/' + id;
    for (let attempt = 0; attempt < 5; attempt++) {
      if (stopFlag) throw fail('Not tried (stopped)', { stopped: true });
      // Current site: the DOWNLOAD button POSTs to /f/<id>/go and gets the link in the HX-Redirect header.
      // redirect: 'manual' so a real redirect never makes us download the file itself.
      let go = null;
      try {
        go = await fetch(ORIGIN + '/f/' + id + '/go', {
          method: 'POST', credentials: 'include', cache: 'no-store', redirect: 'manual',
          headers: { 'HX-Request': 'true', 'HX-Current-URL': pageUrl }
        });
      } catch (e) { /* network error: try the page below */ }
      const redir = go && go.headers.get('hx-redirect');
      if (redir && /\/dl\//.test(redir)) return new URL(redir, ORIGIN).href;
      if (go && go.status === 429) { await backoff(attempt); continue; }

      // Older site layout: link embedded in the page's window.open(...)
      const res = await fetch(pageUrl, { credentials: 'include', cache: 'no-store' });
      const html = await res.text();
      const low = html.toLowerCase();
      if (res.status === 429 || low.includes('rate limit') || low.includes('too many requests')) {
        await backoff(attempt);
        continue;
      }
      if (low.includes('just a moment') || low.includes('cf-chl')) throw fail('Cloudflare check', { cf: true });
      if (res.status === 404 || low.includes('file not found')) throw fail('File not found or deleted');
      const m = html.match(DL_RE) || html.match(DL_FALLBACK);
      if (m) return m[1] || m[0];
      throw fail('No download link on the page (HTTP ' + res.status + ')');
    }
    throw fail('Still rate limited after 5 tries');
  }

  async function run(idx) {
    if (running || !idx.length) return;
    running = true; stopFlag = false;
    let halt = '';
    idx.forEach(function (i) { Object.assign(items[i], { status: 'pending', err: '', link: '' }); });
    render();
    for (let n = 0; n < idx.length; n++) {
      const it = items[idx[n]];
      if (halt || stopFlag) { it.status = 'skipped'; it.err = halt || 'Not tried (stopped)'; continue; }
      it.status = 'working';
      setStatus('Resolving ' + (n + 1) + ' of ' + idx.length + '…');
      render();
      try {
        it.link = await resolveOne(it.id);
        it.status = 'ok';
      } catch (e) {
        it.status = e.stopped ? 'skipped' : 'fail';
        it.err = e.cf ? 'Cloudflare check: reload this page, then click Retry' : e.message;
        if (e.cf) halt = 'Not tried: stopped at a Cloudflare check';
      }
      render();
      if (n < idx.length - 1 && !stopFlag && !halt) await sleep(600);
    }
    running = false;
    render();
    const ok = okLinks().length, bad = badIdx().length;
    if (halt) {
      setStatus('Cloudflare check. Reload this page (your list is kept), open the panel and click "Retry ' + bad + ' failed".', true);
    } else {
      setStatus((stopFlag ? 'Stopped. ' : 'Done. ') + ok + ' ready' + (bad ? ', ' + bad + ' failed' : '') + '.' +
        (ok ? ' Direct links expire, so add them to JDownloader soon.' : ''), !ok && bad);
    }
    if (ok) $('copy').focus();
  }

  function start() {
    const links = collect($('in').value);
    if (!links.length) {
      setStatus(/https?:\/\//.test($('in').value)
        ? 'No fuckingfast.co links in the box. If that\'s a game page link, open that page and click the bookmark there.'
        : 'Paste some fuckingfast.co links first.', true);
      return;
    }
    items = links.map(function (u) { return { url: u, id: idOf(u), name: nameOf(u), status: 'pending', link: '', err: '' }; });
    run(items.map(function (_, i) { return i; }));
  }

  async function copyText(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove();
    }
    const n = text.split('\n').filter(Boolean).length;
    const old = btn.textContent;
    btn.textContent = ok ? '✓ Copied' + (n > 1 ? ' ' + n + ' links' : '') : 'Copy blocked, use Save .txt';
    if (ok) btn.classList.add('done');
    setTimeout(function () { btn.classList.remove('done'); btn.textContent = old; render(); }, 1600);
  }

  // ---------- Wiring ----------
  $('go').onclick = start;
  $('stop').onclick = function () { stopFlag = true; setStatus('Stopping…'); };
  $('retry').onclick = function () { run(badIdx()); };
  $('copy').onclick = function () { copyText(okLinks().join('\n'), $('copy')); };
  $('save').onclick = function () {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([okLinks().join('\n') + '\n'], { type: 'text/plain' }));
    a.download = 'direct_links.txt';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  };
  $('min').onclick = function () { show(false); };
  $('close').onclick = function () { panel.hidden = true; $('pill').hidden = true; };
  $('pill').onclick = function () { show(true); };
  $('in').addEventListener('input', updateCount);
  $('in').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!running) start(); }
  });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(false); });
  host.addEventListener('ffb-open', function () { show(true); });

  // Restore the list after a reload (e.g. after a Cloudflare check). Same tab only, for up to 6 hours.
  let restored = false;
  try {
    const s = JSON.parse(sessionStorage.getItem(STORE) || 'null');
    if (s && Date.now() - s.t < 6 * 3600 * 1000 && s.items && s.items.length) {
      $('in').value = s.input || '';
      items = s.items.map(function (it) {
        return it.status === 'working' || it.status === 'pending'
          ? Object.assign(it, { status: 'skipped', err: 'Not tried (page was reloaded)' }) : it;
      });
      restored = true;
    }
  } catch (e) {}

  updateCount();
  render();
  show(BM);
  if (restored) {
    const bad = badIdx().length;
    setStatus('Restored your last list.' + (bad ? ' Click "Retry ' + bad + ' failed" to finish it.' : ''));
    if (bad) show(true);
  }

  // Links handed over from a game page: fill them in, and start if the user asked for it.
  if (location.hash.indexOf(HANDOFF) === 0) {
    let handed = '';
    try { handed = decodeURIComponent(location.hash.slice(HANDOFF.length)); } catch (e) {}
    history.replaceState(null, '', location.pathname + location.search);
    const links = collect(handed);
    if (links.length) {
      $('in').value = links.join('\n');
      updateCount();
      show(true);
      // Auto-start only when the user clicked our bookmark, or our button on FitGirl. Any other page
      // could open this URL, so then the user confirms with one click.
      if (BM || /^https:\/\/fitgirl-repacks\.site\//.test(document.referrer)) start();
      else setStatus(links.length + ' links received from another page. Check them, then click "Get direct links".');
    }
  }
})();
