# The Cardboard Engineering Blueprint Generator

A zero-backend web app for families building kid-safe projects from the recycling bin: a filterable
deck of blueprint cards (React + TypeScript + Vite, Tailwind CSS, Lucide icons), each with a bespoke
inline-SVG drawing, a three-step cut list, joint tips and a printable build sheet. Everything a family
adds (custom cards, stars, checklists, maker labels) is saved in the browser.

A fourth tab, **Modular Blocks**, is a make-your-own cardboard block set for forts: eight block
templates on a 6 in grid, five plans that use them, a census of the boxes US households get, and a cut
planner that says which boxes to get. The research behind it, with every source, is in
`docs/research/cardboard-fort-kits-and-box-sizes.md`.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
```

## Build it

```sh
npm run build      # typechecks, then writes dist/index.html
```

The build is a single self-contained `dist/index.html` (about 539 kB, 159 kB gzipped). It makes no
network requests, so it can be opened straight from disk, attached to a message, or dropped on any
static host. Links to the makers, retailers, the toy standard and the safety campaign named on the
Tools and Modular Blocks pages open in a new tab and are the only things that leave the page.

```sh
npm run typecheck  # tsc --noEmit
npm run preview    # serve the build locally
```

## Publish it

The site is hosted on **ZCode Sites** as *Cardboard Creations* at
https://cardboard-creations-ywcb.zai-ai.site. It is public: anyone with the link can open it.
`.zcode-site.json` in the project root links the repo to that site and holds only the site id and the
domain, so commit it: a fresh clone can then deploy straight away. Without it `--new` would make a
second site; use `zcode-site list` to find this one and add `--site <id>` to the deploy instead.

To publish a change, ask ZCode to deploy the site (`/site-deploy`). It runs the steps below, which
also work by hand from the project root. `zcode-site` there means `node` plus the script of ZCode's
`site-deploy` skill (the newest version folder in it); `zcode-site help` prints the full reference:

```
~/.zcode/cli/plugins/cache/zcode-plugins-official/zcode-site/<version>/skills/site-deploy/scripts/zcode-site.mjs
```

```sh
npm run build                           # writes a fresh dist/index.html
zcode-site check .zcode-site/stage      # starts start.sh; wants {"status":"live","httpStatus":200}
zcode-site deploy .zcode-site/stage     # uploads the stage and updates the live site
```

Build the stage from scratch between the build and the check (delete the old one first). It holds
three files and nothing else:

```
.zcode-site/stage/
├── start.sh            # the skill's templates/static.sh, unchanged, LF line endings
├── static-server.mjs   # the skill's templates/static-server.mjs
└── dist/               # a copy of dist/
```

- **What is uploaded:** only those three files, about 160 kB packed, with the JSON data inlined in
  `dist/index.html`. No `node_modules`, and no source, docs or other repo files leave the machine.
- **How it starts:** `start.sh` serves `dist/` with ZCode's zero-dependency static server on port
  3000. The deploy succeeds once `GET /` answers below 500 within 90 s. If it fails, the previous
  version keeps serving and `zcode-site logs <deploymentId>` says why.
- **The badge:** the platform adds its own small "ZCode" badge script to the live page
  (`/.__zcode/zcode-site.js`), the only difference from `dist/index.html`. `zcode-site badge hide`
  removes it on paid plans.
- **The address:** the first deploy was `zcode-site deploy .zcode-site/stage --new --name "Cardboard
  Creations" --prefix cardboard-creations`, which wrote `.zcode-site.json`. Every later one leaves out
  `--new` and keeps the address. `zcode-site prefix <prefix>` changes it, and the old address stops
  working at once.
- **Saved data:** `localStorage` belongs to one address. Cards, stars, checklists and labels saved on
  the site are not in a local copy (`npm run dev`, `npm run preview`, a file opened from disk), or
  the other way round; **Export JSON** on one and **Import JSON** on the other moves them.
- **Afterwards:** `zcode-site status` shows the site `online`, and `zcode-site analytics` (default:
  last 7 days) counts visits. If `status` shows `offline` with `offlineReason` `review_rejected`,
  ZCode's content review rejected the live version: change the content and deploy again.
  `/site-usage` shows the plan's quota, and deploying is paused while one is exceeded.

## Use it

- **Blueprint Deck** filters by material (any selected / have all), build time, builder fit, tool
  system and 3D-printer availability. **Spin the Recycling Bin** opens a random matching build.
- A card's title opens the **build sheet**: safety note, thickness guardrail, linked 3D printables,
  and a build checklist that is ticked off on screen or printed empty for a pencil.
- **3D-Print Library** lists the printable accessories with their ecosystem and licence, and links
  back to the blueprints that use them. **Tools & Joinery** compares the two saws and shows six joints.
- **Modular Blocks** opens on the system's ten rules and its eight templates (rail, node, panel, half
  panel, window panel, roof square, Z-clip, strip). A template opens the **block sheet**: the cutting
  pattern with every dimension, the steps, the boxes that make it and a full-size SVG download. A plan
  opens the **plan sheet**: the fort in isometric and each wall from outside, every cut, the build time
  and **which boxes to get**. Below, the **cut planner** shows what any catalogued box, or a size typed
  in, makes of each block, and the **box census** lists 45 boxes with the source of each size.
- **Add custom card**, **Export JSON** and **Import JSON** live in the results bar (**Share & print**
  on phones and tablets). The gear next to *Age & builder fit* changes the two builder labels (age
  ranges by default, taken from `defaultLabels` in `data/tools-and-joinery.json`) and resets them.
- Deep links: `#library`, `#tools`, `#blocks`, `#blocks/<template or plan id>` (for example `#blocks/rail`
  or `#blocks/pl-01`) and `#<card id>` (for example `#bp-007`) open a build sheet.

## Print it

- **Print this sheet** (in a build sheet) prints that build on one US Letter page in two ruled
  columns, with links written out as addresses.
- **Print deck** prints the filtered deck as compact workshop cards, two to a row (ten cards make
  three pages). The browser's own Print command does the same, and prints only the open sheet if
  one is open.
- **Print** in a block sheet prints the pattern to scale with every dimension. Switch on *Full-size
  tiles* first and it adds the pattern at 1:1, one 7 × 9 in tile to a US Letter page, with a ruler and
  a 2 in check bar. Print at 100% (not *fit to page*) and measure the check bar before cutting.
- **Print** in a plan sheet prints the drawings, the cut list, the steps and the box list.

Neither needs *Background graphics* turned on.

## Data and storage

`data/blueprints.json`, `data/printables.json`, `data/tools-and-joinery.json` and
`data/modular-system.json` are the single source of truth and are bundled into the build; edit them
and rebuild. The last holds the block system: the module and board thickness, the rules with their
sources, the eight templates, the box census (each box with the source of its size) and the plans. The
one field added beyond the original files is `ageSources` on the ChompSaw tool entry, which holds the
two ChompShop links the Tools page cites for its age guidance.

Saved state lives in `localStorage` under `cardboard-creations.v1.*` (`custom-cards`, `favorites`,
`checklists`, `maker-labels`). Nothing is written until something changes, and the Modular Blocks tab
writes nothing.

The block system is a proposal: it has been checked for fit in drawings and code, and nobody has yet
built it in cardboard. Its sheets say so.
