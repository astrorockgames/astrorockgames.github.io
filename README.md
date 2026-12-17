# Astro Rock Games website

Source of [astrorockgames.com](https://astrorockgames.com/). Contact: astrorockgames@gmail.com

Built with [Astro](https://astro.build/) as a static site and published to GitHub Pages
by GitHub Actions. Every change pushed to `main` is built and published automatically.
If a build fails, nothing is published and the live site stays as it was.

## Add a new game

You need no code knowledge. Make one folder in `content/games`:

```
content/games/space-hopper/        ← folder name = page address (/games/space-hopper)
├── game.json                      ← the text and links
├── icon.png                       ← required, square, 1024×1024
├── cover.jpg                      ← optional wide artwork for the game's card (4:3 or wider)
├── logo.png                       ← optional title art, replaces the text name on the game page
├── character.png                  ← optional art beside "About This Game" (transparent works best)
└── screenshots/                   ← optional, first 8 shown, in file name order
    ├── 01.jpg
    └── 02.jpg
```

Without `character.png`, the icon is used beside "About This Game".

Use lowercase letters, numbers and hyphens in the folder name. Images can be `.png`,
`.jpg`, `.jpeg` or `.webp` (lowercase). They are resized and compressed automatically.

Copy [docs/game-template.json](docs/game-template.json) to `game.json` and fill it in.
The game then appears on **Our Games**, in the matching filters, on the **home page**
(if featured) and on its **own page**, with a sharing image and sitemap entry.

### In the browser, on github.com

1. Open the repository, choose **Add file → Create new file**.
2. Type `content/games/space-hopper/game.json` as the name, paste the template, edit it.
3. At the bottom choose **Create a new branch and start a pull request**.
4. Switch to that branch, open the new folder, and use **Add file → Upload files** for
   `icon.png`. For screenshots, drag a folder called `screenshots` onto the upload page.
5. Open the pull request. Wait for the green tick, then **Merge**. The site updates in a few minutes.

A red cross means something needs fixing. Click **Details**: the message names the game
and the field.

### The fields in game.json

| Field | What to write |
| --- | --- |
| `name` | Game name |
| `storeName` | Optional. The store title, if it differs |
| `shortDescription` | One sentence, up to 180 characters. Used on cards and in search results |
| `description` | List of paragraphs |
| `highlights` | Optional list of features |
| `categories` | For example `["Puzzle", "Casual"]`. New words become new filters |
| `platforms` | Any of `ios`, `android`, `amazon`, `meta-quest`, `pc` |
| `stores` | Links: `appStore`, `googlePlay`, `amazon`, `metaStore`, `steam`. Leave out or `""` if none |
| `status` | `released` or `coming-soon` |
| `featured` | `true` shows it on the home page |
| `topSection` | `true` puts its icon beside the mascot at the top of the home page (six at most, lowest `order` first) |
| `releaseDate` | Optional, `YYYY-MM-DD` |
| `order` | Smaller numbers come first |
| `containsAds` | Optional, `true` or `false` |
| `ageRating` | Optional, copy it from the store |
| `color` | Optional background colour for the card |
| `hidden` | Optional. `true` hides the game everywhere |

The URL name (slug) is the folder name. Only platforms and links you list are shown.
JSON needs double quotes and commas between items, but no comma after the last one.

## Change an existing game

| Task | What to do |
| --- | --- |
| Replace artwork | Upload a new file with the same name (`icon.png`, `cover.jpg`, `screenshots/01.jpg`) |
| Add or remove screenshots | Add or delete files in `screenshots/` |
| Update a store link | Edit the URL under `stores` in `game.json` |
| Release on a new platform | Add it to `platforms` and add its link under `stores` |
| Mark as upcoming | Set `"status": "coming-soon"`. It moves to **Coming soon** |
| Release an upcoming game | Set `"status": "released"`, add the store link and `releaseDate` |
| Hide for now | Add `"hidden": true` |
| Remove for good | Delete the game's folder |

## Careers

Edit `content/careers.json`. With an empty list the page says there are no openings.
Set `"showPage": false` to remove it from the menu.

```json
{
  "showPage": true,
  "openings": [
    {
      "title": "Game Artist",
      "type": "Full time",
      "location": "Remote, India",
      "description": "What the person will do and how to apply."
    }
  ]
}
```

Only list real openings. Applications arrive by email.

## Privacy policy

Text: `content/pages/privacy-policy.md`. It has **not had a legal review**. When you change it,
update `lastUpdated`. `status: draft` shows a Draft notice at the top; `status: final` hides it.

## Other text

| Page | File |
| --- | --- |
| Home | `src/pages/index.astro` |
| About | `src/pages/about.astro` |
| Contact | `src/pages/contact.astro` |
| Studio name, email, menu | `src/lib/site.ts` |
| Colours and fonts | `src/styles/global.css` |

## app-ads.txt (do not move or delete)

`app-ads.txt` in the repository root verifies your advertising. Every build copies it to
`https://astrorockgames.com/app-ads.txt`, compares the two, and fails if they differ or
if the file has changed unexpectedly. After deploying, the workflow also checks the live file.

To change it on purpose (for example to add an ad network's line):

1. Edit `app-ads.txt`.
2. Run `shasum -a 256 app-ads.txt`.
3. Put the new value in `APP_ADS_SHA256` in `scripts/root-files.mjs`.

## Deploying

### One-time setup, before the first merge of this redesign

1. In the repository on GitHub, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**. The current site
   stays online. Do this first: the old "Deploy from a branch" setting would publish the
   source files and break the site.
3. Check that **Custom domain** still says `astrorockgames.com` and **Enforce HTTPS** is ticked.
   DNS needs no changes.

### Every change after that

Commit to `main` (or merge a pull request). Watch the **Actions** tab. A green tick means
the site is live.

### After the first deployment

- Open https://astrorockgames.com/app-ads.txt and https://astrorockgames.com/privacypolicy
- In Google Search Console, submit `https://astrorockgames.com/sitemap.xml`

To undo, revert the commit on GitHub (**Revert** on the merged pull request).

## Work on your own computer (optional)

Install [Node.js](https://nodejs.org/) (the version in `.nvmrc`), then:

```bash
npm install
```

```bash
npm run dev
```

The preview is at http://localhost:4321. `npm run build` makes the production site in
`dist/`. After changing the logo, run `node scripts/make-icons.mjs` for new favicons.

## Privacy policy when you add a game

The policy names no games, so you do not need to edit it for a normal new game (Google AdMob
adverts, Firebase statistics, store purchases, pictures kept on the device).

Edit `content/pages/privacy-policy.md` before releasing a game that does something new:

- has accounts, sign-in, chat or other ways to meet players;
- sends photos, scores, progress or other game data to a server;
- uses the microphone, location or contacts;
- adds another advertising network or software kit (crash reporting, social, multiplayer).

## Extra game page sections

Add these to `game.json` if you want them. Leave them out and nothing is shown.

| Field | What it does |
| --- | --- |
| `howToPlay` | A list of short steps, shown as a numbered "How to play" list |
| `whatsNew` | `{ "version": "1.2", "text": "What changed." }`, shown as a "What's new" box |

VR and mixed reality games automatically get a short "Playing in VR or mixed reality" safety note.

## Parents and press pages

- **For Parents** (`/parents`) builds its table from each game's `ageRating`, `containsAds` and platforms. Fill those in for every game.
- **Press Kit** (`/press`) offers the original icon, cover, screenshots and logos for download, with a ZIP for each game and one for everything. It updates by itself when you add a game.
