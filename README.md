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
