# ByteSync

A rarity quiz for engineers: 7 prompts a round in four topics (DSA, System design, Backend, Modern Java), 25 seconds each, scored by how rare your correct answer is. After a round, that topic locks for 5 hours in the player's browser, and the next round brings prompts the player hasn't just seen.

**Play it:** https://aisha29301.github.io/bytesync/

## Run it

You need [Node.js](https://nodejs.org) 20 or newer for the commands below (check with `node --version`). Nothing needs installing.

```bash
npm start
```

Then open http://localhost:8765. Press Ctrl+C in the terminal to stop it. If port 8765 is busy: `PORT=8080 npm start`.

No Node? Double-click `index.html` to open it in your browser; the game works the same from the file.

Your rounds, scores and the 5-hour locks are saved in your browser. To start fresh, click **Reset my progress** at the bottom of the home page (twice to confirm).

The 100-point answer for every prompt is in `ANSWER-KEY.md` (regenerate it with `npm run answer-key`).

## Publish on GitHub Pages

The game is three static files, so GitHub Pages hosts it for free, the same way as the journal site.

1. Push this folder to a public GitHub repository (here `Aisha29301/bytesync`).
2. On GitHub, open the repository's **Settings** > **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **main** and **/ (root)**, and click **Save**.
3. Wait a minute or two. The game is live at https://aisha29301.github.io/bytesync/.

**Update the game:** commit and push your change to `main` (or edit a file on GitHub and commit). Pages republishes within a minute or two; refresh the site. Players' saved rounds are not affected.

## Files

| File | What it is |
|---|---|
| `index.html` | The game. `COOLDOWN_HOURS` and `PER` (prompts per round) are at the top of its script. |
| `data.js` | The prompt bank: every prompt, its answers by tier, and the plain-English note for its 100-point answer. |
| `match.js` | How a typed answer is matched (spelling, plurals, typos). Shared by the game and the tools. |
| `tools/` | `serve.mjs` runs the game locally; `validate.mjs` and `answer-key.mjs` help when you edit prompts. |
| `.github/workflows/validate.yml` | Checks `data.js` on GitHub whenever it changes. |

## Adding or editing prompts

Each topic has 14 prompts, so a player's rounds alternate between two sets of 7. Adding prompts to `data.js` gives more variety; the game always picks the prompts a player has seen least recently.

A prompt in `data.js` looks like this:

```js
{q:"Name an HTTP status code",
 hot:"404/not found|200/ok|500/internal server error",
 solid:"201/created|204/no content|...",
 tail:"409/conflict|429/too many requests|...",
 deep:"100/continue|103/early hints|...",
 edge:"451/unavailable for legal reasons", note:"Unavailable For Legal Reasons: ...",
 notes:{"Some answer":"An optional note on any other answer."}},
```

- Answers are separated by `|`. Other spellings of the same answer follow it after `/`; the first one is what players see.
- Tiers: `hot` 10 points (what most people say first), `buzz` 15 (optional: the "clever" answer everyone says), `solid` 30, `tail` 60, `deep` 85 (obscure but real), and exactly one `edge` answer worth 100.
- The `note` explains the 100-point answer in plain English for someone who has never heard of it: what it is, then why it's interesting.
- Every answer must truly belong to the category; a wrong answer accepted, or a right one rejected, is the worst thing for the game. An obvious answer must not sit in `deep`.

After editing, run:

```bash
npm run validate
```

It catches a spelling used by two answers, a missing tier or edge answer, and repeated prompts.

| Command | Does |
|---|---|
| `npm start` | Runs the game at http://localhost:8765. |
| `npm run validate` | Checks `data.js` for problems that would break the game. |
| `npm run answer-key` | Writes `ANSWER-KEY.md`, the 100-point answer for every prompt. It's git-ignored, so it never goes to GitHub. |

## Limits to know about

- **All answers ship to the browser.** `data.js` holds every answer, so anyone can read them with the browser's developer tools. For competitive play, serve prompts from a server and check answers there.
- **The lock is per browser.** Clearing site data, a private window or another browser gets around the 5-hour cooldown. Real enforcement needs accounts and a server.
- **Tiers are judgement calls.** Once you have real players, re-tier answers by how often people actually give them.
