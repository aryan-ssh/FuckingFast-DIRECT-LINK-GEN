#  FF Bulk Direct Links

Got a game with 30+ `fuckingfast.co` parts? Turn **all of them into direct download links in one go**, then paste them
into **JDownloader 2**. No clicking through each file page.

- Works from a bookmark: nothing to install, any browser
- Runs in your own browser tab: no server, no account, no tracking
- Handles rate limits by itself, and shows each file's progress

<p align="center"><img src="docs/screenshots/3-direct-links.png" alt="The panel listing 9 resolved direct links with a Copy all button" width="800"></p>

---

## 🚀 Setup (one time, 30 seconds)

1. **Open the install page.** Either:
   - go to **https://github.com/pixel-Neko/FuckingFast-DIRECT-LINK-GEN**, or
   - download this repo (*Code → Download ZIP*), unzip it, and open **`index.html`** in your browser.
2. **Show your bookmarks bar** with `Ctrl+Shift+B` (`Cmd+Shift+B` on a Mac).
3. **Drag the blue `FF Direct Links` button onto the bookmarks bar.**

![Drag the FF Direct Links button onto the bookmarks bar](docs/screenshots/1-install.png)
> **Can't drag it** (e.g. on a phone)? Click **Copy bookmark code** on the install page, create a new bookmark, and
> paste the code as its URL.
>
> The button has to come from the install page: GitHub removes bookmark links like this from READMEs.

---

## 📥 How to use it

### 1. Click the bookmark on the game page

Open the game's FitGirl page (the one listing the fuckingfast.co links) and click **FF Direct Links** in your bookmarks bar.
It finds every fuckingfast.co link on the page. Then click **Open in fuckingfast.co →**.

![On the game page, click the bookmark, then Open in fuckingfast.co](docs/screenshots/2-game-page.png)

### 2. Click the bookmark again on the fuckingfast.co tab

A fuckingfast.co tab opens. **Click FF Direct Links once more** on that tab. It fills in all the links and resolves them
one by one. Wait for the green dots and *Done*.

### 3. Copy the direct links

Click **Copy all N links**. Each file also has its own **Copy** button, and **Save .txt** saves them all to a file.

![The panel with every link resolved and the Copy all button](docs/screenshots/3-direct-links.png)

### 4. Paste them into JDownloader 2

- If JDownloader is running, it usually **picks the links up from the clipboard by itself** and they appear in the **LinkGrabber** tab.
- If not: in JDownloader go to **LinkGrabber → Add New Links** (or press `Ctrl+V` in the LinkGrabber tab), paste, and click **Continue**.

Then click **Start all downloads**. Done. 🎉

> ⏱️ **Direct links expire after a while.** Resolve them right before you add them to JDownloader.

---

## 💡 Tips

- **Skip optional parts:** delete the lines you don't want from the top box (e.g. `fg-optional-…` language or bonus
  files) and click **Get direct links** again.
- **Already have the links?** Open any fuckingfast.co link, click the bookmark, paste your links into the box
  (any text is fine, duplicates are removed) and click **Get direct links** (or press `Ctrl+Enter`).
- **Copy the raw links:** on the game page, **Copy the links instead** copies the fuckingfast.co links without resolving them.
- `Esc` minimizes the panel. Click the ⚡ button in the bottom-right corner to bring it back.

---

## 🐒 Optional: fully automatic with Tampermonkey

With [Tampermonkey](https://www.tampermonkey.net/) you don't need the bookmark at all, and there's no second click:

1. Install Tampermonkey, then click **Install userscript** on the install page
   (or open [`ff-bulk.user.js`](ff-bulk.user.js) and click *Raw*).
2. **Chrome / Brave / Edge:** open the extensions page (`brave://extensions`, `chrome://extensions`, …), click
   Tampermonkey's **Details**, and turn on **Allow User Scripts**. Without this the script won't run.
3. On a FitGirl game page, click the blue **⚡ Get N direct links** button (bottom right). The fuckingfast.co tab opens
   and starts by itself. Then just **Copy all**.

It updates itself when a new version is released.

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| Clicking the bookmark does nothing on fuckingfast.co | You may have an old copy of the bookmark. Delete it and drag the button from the install page again. |
| "No fuckingfast.co links here" | Make sure you're on the game's page that lists the links. If they're in a collapsed section or on a separate paste page, open that first. |
| "Cloudflare check" | Reload the fuckingfast.co page (your list is kept), click the bookmark, then **Retry failed**. |
| Some files say "Rate limited" | It already waits and retries. If some still fail, wait a minute and click **Retry failed**. |
| Links stopped working in JDownloader | Direct links expire. Run it again to get fresh ones. |
| No ⚡ button on FitGirl (Tampermonkey) | Turn on **Allow User Scripts** for Tampermonkey (see above), then reload the page. |
| "No download link on the page" | The site may have changed. Please [open an issue](../../issues) with the error. |

---

## ⚙️ How it works

For each link it does exactly what the site's own **DOWNLOAD** button does: `POST /f/<id>/go`, then reads the direct
link from the `HX-Redirect` response header. If that fails, it falls back to the link embedded in the file page.
Requests go one at a time with a short pause between them, from your own browser tab, so the site's Cloudflare check
is passed normally, by you.

Links go from the game page to the fuckingfast.co tab in the URL fragment (`#ffbulk=…`), which browsers never send
to any server.

## 👩‍💻 Development

Everything lives in [`ff-bulk.user.js`](ff-bulk.user.js). After editing it:

```sh
python build.py        # rebuilds index.html (the install page + bookmarklet)
```

Bump `@version` in the script header so Tampermonkey users get the update. CI checks that the script parses and that
`index.html` was rebuilt.

**Publishing the install page:** *Settings → Pages → Deploy from a branch → `main` / `(root)`*.

## License

[MIT](LICENSE). Not affiliated with fuckingfast.co, FitGirl or JDownloader. The screenshots use example pages.
