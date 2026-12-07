# ByteSync

A rarity quiz for engineers: 7 prompts a round in four topics (DSA, System design, Backend, Modern Java), 25 seconds each, scored by how rare your correct answer is. After a round, that topic locks for 5 hours, and the next round brings prompts you haven't just seen.

This guide sets the project up on your own computer.

## What you need

- A web browser (Chrome, Edge, Firefox or Safari).
- [Node.js](https://nodejs.org) 20 or newer, for the commands below. Check your version with `node --version`. Nothing else needs installing.

## Run the game

1. Open a terminal in the `bytesync` folder.
2. Start the game:

   ```bash
   npm start
   ```

3. Open http://localhost:8765 in your browser.
4. To stop it, press **Ctrl+C** in the terminal.

If port 8765 is already in use, pick another one:

```bash
PORT=8080 npm start
```

**Without Node:** double-click `index.html` to open it in your browser. The game works the same from the file.

## Your progress

Rounds, scores and the 5-hour locks are saved in your browser, so they stay after you close it. To start fresh, click **Reset my progress** at the bottom of the home page (click it twice to confirm).

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the game at http://localhost:8765. |
| `npm run validate` | Checks `data.js` for mistakes after you edit prompts. |
| `npm run answer-key` | Writes `ANSWER-KEY.md`, the 100-point answer for every prompt. |

## Project files

| File | What it is |
|---|---|
| `index.html` | The game. The cooldown (`COOLDOWN_HOURS`) and prompts per round (`PER`) are at the top of its script. |
| `data.js` | All prompts, their answers by tier, and the plain-English note for each 100-point answer. |
| `match.js` | How a typed answer is matched (spelling, plurals, typos). |
| `tools/` | The scripts behind the commands above. |

## Editing prompts

Prompts live in `data.js`. In each prompt, answers are separated by `|`, and other spellings of the same answer follow it after `/`. The tiers are `hot` (10 points), `buzz` (15, optional), `solid` (30), `tail` (60), `deep` (85), and exactly one `edge` answer (100) with a `note` explaining it.

After editing, run `npm run validate` to catch mistakes, then refresh the game in your browser.
