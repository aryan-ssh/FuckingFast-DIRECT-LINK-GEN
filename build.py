"""Builds index.html (the install page, with the bookmarklet) from ff-bulk.user.js.

    python build.py           write index.html
    python build.py --check   exit 1 if index.html is out of date (used by CI)
"""
import html
import pathlib
import re
import sys
import urllib.parse

here = pathlib.Path(__file__).parent
js = (here / "ff-bulk.user.js").read_text(encoding="utf-8")
version = re.search(r"@version\s+(\S+)", js).group(1)
# window.__ffBM marks "clicked as a bookmark" (vs. running inside Tampermonkey)
bookmarklet = "javascript:" + urllib.parse.quote("window.__ffBM=1;" + js, safe="")
bm_attr = html.escape(bookmarklet, quote=True)

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>FF Bulk Direct Links: install</title>
<meta name="description" content="Turn fuckingfast.co links into direct download links for JDownloader 2, in your own browser.">
<style>
:root{{--bg:#f6f7f9;--card:#fff;--fg:#1d1f24;--mut:#5c6270;--line:#dde0e6;--code:#eceef2;--acc:#3b6cf6}}
@media (prefers-color-scheme:dark){{:root{{--bg:#0f1115;--card:#171a20;--fg:#e8e8ea;--mut:#9a9fab;--line:#2a2e36;--code:#232730}}}}
*{{box-sizing:border-box}}
body{{font:15px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;max-width:780px;margin:0 auto;padding:40px 20px 60px;color:var(--fg);background:var(--bg)}}
h1{{font-size:26px;margin:0 0 4px}} h2{{font-size:18px;margin:36px 0 10px}} h3{{margin:0 0 6px;font-size:16px}}
.lead{{color:var(--mut);margin:0 0 24px}}
code{{background:var(--code);padding:1px 6px;border-radius:4px;font-size:.92em}}
.grid{{display:grid;grid-template-columns:1fr 1fr;gap:14px}} @media (max-width:640px){{.grid{{grid-template-columns:1fr}}}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px}}
.card p{{margin:6px 0;color:var(--mut);font-size:14px}}
.tag{{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--acc);margin-bottom:4px}}
.btn{{display:inline-block;background:var(--acc);color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;border:0;font:inherit;font-weight:600;cursor:pointer;margin:8px 8px 4px 0}}
.btn.sec{{background:var(--code);color:var(--fg)}}
a.bm{{cursor:grab}}
ol{{padding-left:22px}} li{{margin:5px 0}}
.note{{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:8px;padding:10px 14px;font-size:14px}}
footer{{margin-top:40px;color:var(--mut);font-size:13px}}
</style></head><body>
<h1>⚡ FF Bulk Direct Links</h1>
<p class="lead">Turns a pile of <code>fuckingfast.co/…</code> links into direct <code>/dl/</code> links you can paste into JDownloader 2.
Everything runs in your own browser tab: no server, no account, nothing to download besides this script.</p>

<h2>1. Install (pick one)</h2>
<div class="grid">
  <div class="card"><span class="tag">Recommended</span><h3>Tampermonkey</h3>
    <p>Works automatically: a <b>⚡ Get N direct links</b> button appears on FitGirl game pages.</p>
    <p>Get <a href="https://www.tampermonkey.net/" rel="noopener">Tampermonkey</a> first, then:</p>
    <a class="btn" href="ff-bulk.user.js">Install userscript</a>
    <p>Updates arrive automatically. On Chrome/Brave/Edge, also turn on <b>Allow User Scripts</b> in Tampermonkey's extension details page.</p></div>
  <div class="card"><span class="tag">No extension</span><h3>Bookmarklet</h3>
    <p>Show your bookmarks bar (<code>Ctrl+Shift+B</code>), then <b>drag this button onto it</b>:</p>
    <a class="btn bm" href="{bm_attr}" title="Drag me to your bookmarks bar">FF Direct Links</a>
    <p>Can't drag (e.g. on a phone)? <button class="btn sec" id="cp" type="button">Copy bookmark code</button>
    then make a new bookmark and paste it as the URL.</p></div>
</div>

<h2>2. Use it</h2>
<ol>
<li>Open the game's page that lists the fuckingfast.co links, e.g. its FitGirl repack page.</li>
<li><b>Tampermonkey:</b> click the blue <b>⚡ Get N direct links</b> button (bottom right). The fuckingfast.co tab opens and starts on its own.</li>
<li><b>Bookmarklet:</b> click the <b>FF Direct Links</b> bookmark <i>on the game page</i>, then <b>Open in fuckingfast.co →</b>.
On the tab that opens, click the bookmark <b>once more</b> and it starts on its own.
(A bookmarklet can't run by itself on a new tab; that's what Tampermonkey is for.)</li>
<li>Click <b>Copy all</b>. JDownloader 2 picks the links up from the clipboard, or paste them into <i>LinkGrabber → Add New Links</i>.</li>
</ol>
<p class="note"><b>Have the links already?</b> Open any fuckingfast.co link, open the panel (the ⚡ button, bottom right, or the bookmark),
paste your links in any format and click <b>Get direct links</b>. Delete lines for parts you don't want, such as optional language files.</p>

<h2>Good to know</h2>
<ul>
<li>Direct links expire after a while, so resolve them right before you add them to JDownloader.</li>
<li><b>Cloudflare check?</b> Reload the fuckingfast.co page. Your list is kept: open the panel and click <b>Retry failed</b>.</li>
<li>Rate limits are handled for you: it waits and tries again.</li>
<li>Each finished link has its own <b>Copy</b> button, and <b>Save .txt</b> saves them all to a file.</li>
</ul>
<footer>Version {html.escape(version)} · Not affiliated with fuckingfast.co or FitGirl.</footer>
<script>
document.getElementById('cp').onclick = function () {{
  var code = document.querySelector('a.bm').getAttribute('href'), b = this;
  navigator.clipboard.writeText(code).then(function () {{ b.textContent = '✓ Copied'; }},
    function () {{ prompt('Copy this, then paste it as the bookmark URL:', code); }});
}};
</script>
</body></html>
"""

out = here / "index.html"
if "--check" in sys.argv:
    if not out.exists() or out.read_text(encoding="utf-8") != page:
        sys.exit("index.html is out of date: run `python build.py` and commit the result.")
    print("index.html is up to date.")
else:
    out.write_text(page, encoding="utf-8", newline="\n")
    print(f"Wrote index.html (v{version}, bookmarklet {len(bookmarklet):,} chars)")
