# Cardboard fort kits, the boxes people have, and a modular block system cut from them

*Researched 17 December 2026 for the Cardboard Engineering Blueprint Generator. The system it proposes is in `data/modular-system.json` and the **Modular Blocks** tab of the app. Every quotation was read on the cited page on that date unless a note says otherwise. Statements are labelled by kind: **Observed** is what a source says, **Computed** is a figure worked out here with its method, **Interpretation** is my reading of the observations, and **Proposal** is the system built into the app, which nobody has yet built in cardboard.*

## 1. In short

1. **Observed.** The cardboard fort and block products that are easy to buy in the US come in four kinds: connector kits that join whatever cardboard you already have (Makedo), panel-and-connector fort kits (Make A Fort, Noodlenaut) beside one cardboard fort kit whose listing does not describe its contents (SainSmart Jr.), fold-together hollow bricks (Melissa & Doug, Bankers Box at Play, GIGI Bloks), and blank playhouses that fold open and are meant to be decorated (Easy Playhouse, Bankers Box at Play).
2. **Observed.** Their sizes follow three proportion families: a brick of 2 : 1 : ½ on a 3 in unit, a block of 2 : 1 : 1 on a 6 in or 10 cm unit, and panel kits that divide a square into thirds (Make A Fort: a 23 in panel with strips of 15.4 and 7.5 in).
3. **Observed.** The cardboard a household has comes from four places: carrier boxes (free from the Post Office), retailers' moving boxes in four named sizes (Home Depot, Lowe's, Walmart, Target, U-Haul and Sam's Club), Amazon parcels in quarter-inch sizes, and product cartons such as diaper cases.
4. **Interpretation.** A 6 in module fits both brick families and most box sides, and its half panel (6 × 18 in) is the wall-sized blank that even shallow parcels yield.
5. **Proposal.** Eight blocks on that module (rail, node, panel, half panel, window panel, roof square, Z-clip, strip), joined by saw-cut slits, a tuck seam and gravity, with tape, or a splint strip and two connectors, only where a rail meets a corner post. Five plans use them. The app draws every template, prints tiles at full size, lists the cuts and works out which boxes to get.
6. **Review.** A second report on the same question, by another research assistant, was checked claim by claim after the first pass (section 11). Its kit and patent facts held; several of its box sizes did not; its two system proposals were considered and not adopted. The census grew by eleven boxes; checking its connector advice exposed an error in the proposal's corner rule, and its flat parcels exposed a bug in the app's box model. Both are corrected here and in the app.

## 2. How this was researched

- **Kits and standards.** Each maker's page was read directly and quoted from. Two pages rate-limited later fetches (Makedo's FAQ, Melissa & Doug's product page); both were read earlier the same day, and the Melissa & Doug page was read a second time through a different fetcher.
- **Box sizes.** The carrier's page, the box maker's pages and the reader catalogue were read directly. Retailer product pages (Home Depot, Lowe's, Walmart, Target, Sam's Club, Amazon) block an ordinary browser or fetcher, so each was read through a typed retail-data service that returns the page's own specification table and price. Such a service reads one US location, so prices are "one price seen that day", not a national price.
- **A stature table.** The CDC's stature-for-age file was downloaded and medians recomputed (section 6).
- **A second report.** After the first pass the project owner supplied a second report on the same question, written by Google Gemini from a fifty-two-source search. It was treated as leads, not findings: every claim in it that added something was read again at its source on 17 December 2026. The retailer listings it led to (three kits and a playhouse) were read through the same retail-data service as the boxes, and the pages that rate-limit a direct fetch through a second fetcher. Section 11 records what was kept, corrected, left out and declined.
- **What was not done.** No kit was bought and no block was cut. The proposal in section 8 is checked on paper and in code only.

Sources are numbered [S1] to [S41] and listed in section 10.

## 3. Kits and products with cardboard as the main material

### 3.1 What each one is

| Product | Kind | Components (as the maker describes them) | Ages stated | Load claims | Price seen | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Makedo | Connectors and tools | Scru: "Easily and firmly connect up to 3 layers of corrugated cardboard." Scru+: "Connect up to 5 layers of corrugated cardboard." Tools are for "standard corrugated cardboard"; no board thickness or flute guidance | "Children aged 4+ can make with the assistance of an adult"; "Children aged 6+ can make independently" | none stated | not read | [S1] |
| Make A Fort | Panels and connectors | Kits of printed panels joined by foam discs. Explorer Kit: `20 x Large Panels (each 23" x 23")`, "18 x Yellow Triangle Braces" and "86 x Black High Density Foam Connectors" in a case 24 × 24 × 4.5 in. Creator Kit: 67 panels in eight sizes, strips of `23″ x 7.5″` and `15.4″ x 7.5″` up to a `15.4″ x 15.4″` square, 6 braces and 86 connectors. To assemble, "simply slide the foam connectors snugly into the panel slots." Its patent's first claim (as summarised by the fetch tool, not quoted) covers panels with slots all round their perimeter and a connector that sits between two adjacent panels and engages a slot in each | Discover, Explorer and Minecraft Explorer "4+"; Creator "8+" | none stated | Discover $79.99, Explorer $99.99, Minecraft Explorer $119.99, Creator $89.99 | [S2], [S3], [S27], [S28], [S29] |
| SainSmart Jr. Fort Building Kit | Cardboard fort kit (contents not described) | Amazon gives its "Item Type Name" as "Cardboard Fort Building Kit" and its "Included Components" as "Cardboard Insert, Instruction Manual". Its size, "22.8 inches (L) x 22.8 inches (W) x 5.5 inches (H)", is the kit's box; no panel size is given. The title advertises "23 INCH Mazes & Tunnels" | "4 - 15 years" | none stated | $76.85 | [S32] |
| Noodlenaut Cardboard Fort Building Kit | Panels and connectors | White panels to draw on: "Unlike pre-printed kits, our panels feature a clean white surface." Its connectors are "Kid-Friendly Connectors: Easy for small hands to grasp and manipulate."; Walmart gives the material as "Cardboard and EVA Foam". The kit "fits neatly into the provided storage box", listed at 24 × 24 × 4.5 in. The piece count is not given | Amazon: "4 - 10 years"; Walmart's minimum age 4 | none stated | $79.99 | [S33] |
| Melissa & Doug Jumbo Cardboard Blocks | Hollow bricks, fold-together | 40 blocks in three sizes, which Target's listing gives as `12" x 6" x 3"; 6" x 6" x 3"; 6" x 3" x3"`. Also sold as a 24-piece set in three sizes [S31] | "2+ years" | "The red blocks hold up to 150 lbs!" | $54.99 for 40, $35.99 for 24 (maker's site) | [S4], [S5], [S31] |
| Bankers Box at Play Building Blocks | Hollow bricks, fold-together | "40-piece set features 20 large and 20 medium building blocks in three different colors with a fun brick design". Medium (6"L x 6"W x 3"D), large (12"L x 6"W x 3"D) | "For children 3 plus years old" | "strong corrugated board that can hold up to 150 lbs" | $59.99 for 40, $34.99 for 20 | [S6] |
| GIGI Bloks | Fold-flat boxes printed as bricks | "XXL are 7.87x3.94x3.94in (20x10x10cm). XL are 5.11x2.56x2.56in (13x6.5x6.5cm)." | "All of our sets are suitable for children ages 3 and up." | "The certified average weight hold for building blocks is 59 pounds (27 kilograms) for XXL blocks" and "53 pounds (24 kilograms) for XL blocks" | not read | [S7] |
| Easy Playhouse | Printed playhouse | "Comes in two pieces that can be quickly assembled" and is "fully reversible"; "made in the USA of recycled material". One design, the blank house, is listed at Walmart with `Assembled Dimensions: 34" X 27" X 48" – 4 ft tall` and a "fold out door & two fold out windows" | Walmart's listing: "2 - 12 Years" | none stated | $17.99 at Walmart, from a marketplace seller | [S8], [S35] |
| Bankers Box at Play Unicorn playhouse | Pre-cut playhouse | "32-ECT corrugated board with kid-friendly rounded edges"; "Operable windows and doors"; "Easy 2 piece assembly"; `38"L x 32"W x 48"H` | "For children 3+" | none stated | $39.99 (Target) | [S34] |
| Kidz Forts | Cardboard fort kit | Only its safety page was read (section 6) | not read | none stated | not read | [S9] |
| ChompSaw (a tool, not a kit) | Powered cardboard cutter | "No Blades or spinning parts"; "Create Slots for 3D shapes" | "Recommended for ages 3+" | n/a | $249.00 | [S10] |
| 3DuxDesign connectors (patent only; the product page was not read) | Plastic edge-grip connector | Arm portions "about 0.063 inches" apart, teeth "0.05 inches wide by 0.05 inches long", arms "about 0.45 inches" long, for "single ply cardboard ranging from a thickness of about 0.05 to about 0.2 inches"; claim 6 allows angles "between 30 degrees and 150 degrees" | not read | none stated | not read | [S30] |

Notes on the table:

- **Observed.** Melissa & Doug's page does not print the three block sizes; they come from Target's listing of the same product, which also says "Includes step-by-step instructions for easy fold-together assembly (adult assembly required)" [S5]. A customer review on the maker's page says "in a pack of 40 blocks only 8 are the big red ones, 8 are the big blue ones, and 24 small yellow blocks"; that is one customer's statement, not the maker's [S4]. The 24-piece set's page says it "features three sizes of" bricks and gives no counts [S31].
- **Observed.** Make A Fort's home page says "12 large panels" and "Stores Back in Provided Case", and that "Most kits measure 24″ x 24″ x 5″ and weigh 16 lbs." The kit pages give the rest: Explorer panels of `23" x 23"`, Creator strips a third and two thirds as wide, and connectors of high-density foam [S2], [S27], [S28]. The maker says its kits are "made from an upgraded cardboard that is much stronger than normal shipping box cardboard" and "tested by a certified toy testing laboratory"; both are its own statements [S27]. Its Explorer page says the $99.99 price rises to $117.99 on 1 January [S27].
- **Observed.** Make A Fort draws a line between its two kits: Explorer forts are "big enough to play inside" and "have a stronger structure when complete", while Creator builds "often require following a long sequence of instructions" and are "often not forts that allow kids to play inside" [S27], [S28].
- **Observed.** GIGI Bloks' blocks are meant to be folded flat again: "it is possible to fold and unfold your blocks up to eight times", after which the "blocks can become loose". Its FAQ also says they are designed to withstand "a child sitting on them" [S7]. No other maker in the table makes that claim, and Kidz Forts forbids it (section 6).
- **Not verified in this pass.** What each Makedo kit box contains (piece counts, tool names); Kidz Forts' kit contents; GIGI Bloks' set contents; how many of each size are in Melissa & Doug's 24-piece set; 3DuxDesign's product pages and connector shapes; SainSmart Jr.'s panel size and piece count; Noodlenaut's piece count.

### 3.2 A plastic reference point

**Observed.** EverBlock is not cardboard, but it is a widely sold modular block for building rooms and forts, so its dimensions are the convention cardboard products sit next to. Its FAQ lists a Full block of 12 × 6 × 6 in (plus 1 in lugs) weighing 1.72 lb, a Line 12 × 3 × 6, a Half 6 × 6 × 6, a Quarter 3 × 6 × 6, a Single Lug 3 × 3 × 6, and caps 1.25 in thick; "Inside each block are eight 3in x 3in hollow chambers"; it is made of "high impact polypropylene plastic". On long walls: "In walls longer than 5ft. we recommend adding a middle column as well." [S11]

## 4. Components the kits share

| Component | What it does | Who uses it | Joining principle |
| --- | --- | --- | --- |
| Printed flat panels | The walls and roof | Make A Fort (printed on one side: "The reverse side of the panels are blank"); Noodlenaut (blank, to draw on); Easy Playhouse (blank: its page title says "ready to decorate") | Slots and connectors, or folds and tape |
| Connector engaging perimeter slots | Holds two panels together | Make A Fort | Connector between panels, each slot through the panel [S3]; foam discs in the kits [S27] |
| Triangular panel with a slot on each side | Closes corners and small features | Make A Fort: 18 with the Explorer Kit, 6 with the Creator Kit | Slots and connectors. The patent: "a small connecting piece that helps in the construction of small features as well as corner connections" [S28], [S29] |
| Edge-grip connector | Grips the edge of a sheet between two toothed arms | 3DuxDesign (plastic) | Teeth and friction, with the arm gap sized to the board's thickness [S30] |
| Screw-shaped connector through layers | Clamps layers of board together | Makedo | Three layers with a Scru, five with a Scru+ [S1] |
| Hollow fold-together brick | Stacks like a masonry unit | Melissa & Doug; Bankers Box at Play | Folded flaps, no fastener (Target: "fold-together assembly") [S5] |
| Fold-flat printed box | Stacks, then packs away | GIGI Bloks | Folding, up to eight times [S7] |
| Pre-cut playhouse shell | Walls, door and windows in two pieces | Bankers Box at Play; Easy Playhouse | Folds and tabs ("Easy 2 piece assembly") [S34], [S8] |
| Lugged block with hollow chambers | Stacks and aligns | EverBlock (plastic) | Lugs 1 in high on top; "eight 3in x 3in hollow chambers" inside [S11] |
| Cutting and scoring tools | Cut cardboard to size | Makedo; ChompShop | n/a (ChompSaw: "No Blades or spinning parts") [S10] |
| Printed play graphics | Makes a plain box a brick | Melissa & Doug ("wipe-clean surface"); Bankers Box ("fun brick design") | n/a |

**Interpretation.** Every product joins cardboard in one of three ways: a bought connector through the board, a slot cut in the board, or a fold. The first needs a purchase and sets its own panel pattern; the second and third need only a cutter and a score. A make-your-own system therefore has to be built on slots and folds, and treat bought connectors as optional reinforcement.

**Computed.** How many connectors a slotted-panel kit goes through: the Explorer Kit ships 86 for 20 panels and 18 braces, 4.3 for each of its large panels; the Creator Kit 86 for 67 panels and 6 braces. A system that keeps its panels whole and cuts the one slit into a rail uses none.

## 5. Sizing and proportion conventions

### 5.1 Observed

- **A 3 in brick module.** Melissa & Doug and Bankers Box both use 12 × 6 × 3 in and 6 × 6 × 3 in bricks; Melissa & Doug adds 6 × 3 × 3 [S5], [S6]. That is 4 : 2 : 1 and 2 : 2 : 1 on a 3 in unit.
- **A 2 : 1 : 1 block on a larger unit.** EverBlock's Full block is 12 × 6 × 6 in; GIGI Bloks' XXL is 20 × 10 × 10 cm and XL 13 × 6.5 × 6.5 cm [S11], [S7].
- **A panel kit divides a square into thirds.** Make A Fort's Explorer panel is 23 × 23 in. Its Creator Kit adds strips of `23″ x 7.5″` and `15.4″ x 7.5″`, a `7.5″ x 7.5″` square and a `15.4″ x 15.4″` square, and its patent says "it is preferred that smaller components comprise ⅓rd the dimensions of larger components for effective construction", since the "length of a square panel with three slots is 3 times the length of a square panel with one slot" [S27], [S28], [S29].
- **Slots sit at the middle of an edge.** The patent: "the plurality of slots 3 are rectangular cavities distributed along each panel edge", and of its triangular panel, "a single slot 3 s is positioned on each side of the triangle". Claim 10 places each slot "at a midpoint along a corresponding polygonal side" [S29].
- **Six inches is the common height.** Every EverBlock block is 6 in tall but its 1.25 in caps, and every block's plan is made of 3 in squares [S11].
- **Load claims cluster at the weight of a person.** 150 lb for the large cardboard bricks [S4], [S6]; 59 lb and 53 lb for GIGI Bloks' two sizes [S7]. A storage box maker claims a "stacking strength of 650 lbs" for its file boxes [S22]. Make A Fort states none; a customer review on its Creator Kit page says "He really wants to climb on it and it won't hold any weight.", which is one customer's words, not a maker's [S28].
- **Board thickness is rarely specified.** Makedo gives none [S1]. Cardboard 101 tabulates flute sizes: A 3/16 in, B 1/8 in, C 5/32 in, D 1/16 in, F 1/32 in [S12, p. 3]. The ChompSaw is "designed for cardboard (roughly 2 pennies tall)" and works with materials "thinner and softer than 3mm thick cardboard" [S10]. The exceptions are two patents. Make A Fort's describes panels that "have a thickness of 0.2 inches" and a connector with "a thickness of 0.4 inches", a connector "thickness slightly larger than the panel 1 and the plurality of slots 3 to provide a snug friction fit" [S29]. 3Dux's gives an arm gap of "about 0.063 inches", in a range of "about 0.05 inches to about 0.07 inches", for "single ply cardboard ranging from a thickness of about 0.05 to about 0.2 inches" [S30].
- **A guided fence stops short of three and a half inches.** ChompShop's fence for the ChompSaw "features an adjustable fence" that sets a cut from 1/4 to 3 1/2 in wide, and its angle guide is set by "the built-in 15-degree marking lines" [S36].
- **Long walls need stiffening.** EverBlock recommends a middle column in walls longer than 5 ft [S11].

### 5.2 Computed: the sizes Uline sells most of

Uline's best-seller page lists fifty box sizes from 4 × 4 × 4 to 36 × 36 × 36 in, all in whole inches (list as extracted by the fetch tool) [S17]. Counting them: 47 of the 50 have even-numbered sides; 23 have a 12 in side (33 sides in all measure 12 in); 10 have a 6 in side. The page's prices are for "200 LB. TEST" board and it says "SOLD IN BUNDLE QUANTITIES".

### 5.3 Interpretation

- Two families, one meeting point. The 3 in brick family divides a 12 × 6 in rectangle into whole bricks, and the 6 in block family is built from 6 × 6 in squares. A system on a 6 in module, with a 3 in half-step, can copy any wall either family builds.
- A 12 × 6 in face is the unit both families share: the large cardboard brick and EverBlock's half block. A 12 × 18 in blank, the largest wall blank in the proposal, comes three to ten times out of each catalogued Amazon parcel at least 12 in deep (1BB 3, D4 and PC 4, U5 10), and sixteen out of a flat one (section 7.4).
- A third family does not transfer. Make A Fort's 23 in square on thirds is a grid of its own, and no common box face is 23 in wide (section 7.3). What a home system can copy is the habit, one square and strips a simple fraction of it, not the numbers.
- A connector's thickness belongs to its material. Make A Fort's connector is twice as thick as its panel because foam gives; the patent's stated rule is only that it be slightly thicker than the panel and the slot [S29]. A disc cut from board and laminated to twice the thickness of 1/8 in box board would not enter a saw-cut slot. A home-made disc has to match the slot, or the slot has to be cut wider, as the Exploratorium does with two cuts [S15].
- A 150 lb claim describes a hollow brick loaded evenly. It is not a statement about a wall panel, and no maker publishes a panel's resistance to a child's shove. A home-built fort must therefore be designed to stand without being leant on (section 8.5).
- A fence cannot rip this system's parts. The ChompSaw's fence reaches 3 1/2 in [S36] and the proposal's narrowest blank is a 4 in strip, so its straight cuts are made to a ruled line (section 8.2).

## 6. Standards, safety guidance and child sizes

### 6.1 Observed

- **Confined spaces.** ASTM F963-11, section 4.16.1, applies to "Any toy made of impermeable material and having a door or lid, which encloses a continuous volume greater than 1.1 ft³ (0.03 m³)" where "all integral dimensions are 6 in. (150 mm) or more"; 4.16.1.1 requires "A minimum of two openings each having a total area of at least 1 in.² (650 mm²) placed at least 6 in. (150 mm) apart" [S13]. Cardboard is permeable, so the clause does not govern a cardboard fort; it is the nearest written rule.
- **A fort maker's rules.** Kidz Forts: "Do not let children sit or climb on top of play forts."; "Cardboard is flammable."; "Keep forts away from heat sources such as fireplaces, radiators, space heaters and open flames like candles."; "Do not use electrical appliances or plug-in lights inside the fort." Its page title says its kits are "CPSIA & ASTM F963 Tested" [S9].
- **Tip-over.** The CPSC's Anchor It! campaign: "Anchoring all furniture with drawers, doors, and shelves to the wall prevents tip-over injuries and deaths." It gives no dimensions or weights [S14].
- **Cutting tools.** Cardboard 101: "ANY time children have access to cutting tools of ANY kind, they should be supervised by an adult. Many of the tools listed are DANGEROUS." [S12, p. 3] On scissors: "Most children can safely use scissors SUPERVISED within first grade." [p. 4] On knives: "by far the MOST DANGEROUS OPTION for cutting cardboard" and "We do NOT recommend these tools for students." [p. 4]
- **Slots and fasteners.** Cardboard 101: "The slots must be cut slightly thinner than the thickness of the cardboard so the friction of the mating piece in the slot will help hold the pieces together." [S12, p. 9] On fasteners: "if only one is used, it will essentially become a pivot point around which a mating part can rotate." [p. 10] On tabs: a tapered tab in a slot works because "the ends of the tab are folded back out they retain the tab locking it into the mating part." [p. 9] The Exploratorium: "For some materials, making a thin triangular cut works well. For others, cutting a rectangular slot by making two cuts next to each other creates a wider but still snug slot." [S15]
- **Strength direction.** Cardboard 101: corrugated board "has excellent compression strength when force is applied on the axis of the corrugations", and "readily collapses along the corrugations when force is applied in a way where one or both ends of the corrugations are not Supported." [S12, pp. 2–3] Folding: "Cardboard of all thicknesses tends to fold in irregular ways unless you score the cardboard before you attempt to fold it." [p. 5]
- **A tool tested to the toy standard.** ChompShop says the ChompSaw "has been independently tested against standards for children ages 3+ in the USA, Canada, UK, EU, and Australia. As of March 2025, the ChompSaw was found to meet all of these standards!", naming "US: ASTM F963 & CPSIA". It runs at "about 70–75 decibels" and must not be used on metal [S10]. These are the maker's statements, not a certificate I checked.

### 6.2 Computed: how tall children are

Median (50th percentile) stature at each birthday, from the CDC stature-for-age file [S16]; the file tabulates half-monthly above age 2, so a birthday value is the mean of the two rows either side (script kept outside the project). Centimetres from the file, inches divided by 2.54.

| Age | Boys, median | Girls, median | Boys, 3rd to 97th | Girls, 3rd to 97th |
| --- | --- | --- | --- | --- |
| 2 | 34.0 in (86.5 cm) | 33.5 in (85.0 cm) | 31 to 37 in | 31 to 36 in |
| 3 | 37.4 in (95.0 cm) | 37.0 in (93.9 cm) | 35 to 40 in | 34 to 40 in |
| 4 | 40.2 in (102.2 cm) | 39.7 in (100.8 cm) | 37 to 43 in | 37 to 43 in |
| 5 | 42.9 in (108.9 cm) | 42.4 in (107.7 cm) | 39 to 46 in | 39 to 46 in |
| 6 | 45.4 in (115.4 cm) | 45.2 in (114.7 cm) | 42 to 49 in | 42 to 49 in |
| 7 | 47.9 in (121.8 cm) | 47.8 in (121.5 cm) | 44 to 52 in | 44 to 52 in |
| 8 | 50.3 in (127.9 cm) | 50.2 in (127.6 cm) | 46 to 55 in | 46 to 55 in |
| 10 | 54.6 in (138.6 cm) | 54.3 in (138.0 cm) | 50 to 60 in | 50 to 59 in |
| 12 | 58.7 in (149.1 cm) | 59.5 in (151.2 cm) | 53 to 64 in | 54 to 65 in |

**Interpretation.** A door 48 in tall clears the median child up to age seven (47.9 in) and not the median eight-year-old (50.3 in). PL-01's crawl door, 12 in tall over a 6 in sill, is a crawl for anyone. The table gives standing height only; seated height, which decides whether a 24 in fort can be sat in comfortably, is not in this file and was not looked up.

## 7. The cardboard people have: a census

### 7.1 Observed: where it comes from

- **The Post Office.** Priority Mail flat-rate boxes are listed under "Free Supplies": Medium box 1 "11 1/4″ x 8 3/4″ x 6″", Medium box 2 "14″ x 12″ x 3 1/2″" and Large "12 1/4″ x 12″ x 6″", with an APO/FPO box the size of the Large and a Large Flat Rate Board Game Box at "Outside: 24 1/16″ x 11 7/8″ x 3 1/8″". The Small box's own entry contradicts itself, "Outside: 8 1/16″ x 5 7/16″ x 1 3/4″" over an inside measure of 8 5/8 in, so it is left out of the census [S18].
- **Amazon parcels.** No official Amazon size list was found. A reader-maintained catalogue lists about 130 boxes and 11 envelopes, "measured and reported by readers since 2008", and states "Dimensions are outside measurements in inches." A contributor explains the code printed on a box: "“1AD” is the size of the box. “B25” is the box's part number." [S19] Catalogued sizes come in quarter-inch steps: 8.75, 6.25 and 3.5 in among them.
- **Retailer moving boxes.** Home Depot, Lowe's, Walmart, Target and U-Haul each sell a small, medium and large box (Home Depot and Lowe's an extra-large too, Home Depot an extra-small). The first four sell them with handles. Lowe's: "A 32 edge crush test provides stacking strength" and "classic strength corrugated single walls that fold flat when not in use" [S20]. U-Haul's four standards are all "Edge Crush Test (ECT): 32" and built to "hold up to 65 lbs", in sizes with eighths of an inch; its answer to customers on the medium and large boxes is that they are single-walled, and it sells a double-walled heavy-duty line rated "Edge crush test (ECT): 48" [S37] to [S41]. Walmart's own shipping box: "Single-wall corrugate construction; 32 ECT grade helps provide standard stacking performance" and "Made from 100% recycled materials" [S21]. Home Depot's specification table lists its features as "Corrugated,Recycled,Single Wall" and gives no crush grade [S22]. Target's is "SFI Certified" [S23].
- **Product cartons.** Diaper cases are sturdy single-wall boxes a household with a toddler already has; Amazon labels their measurements "Product Dimensions" [S24].

### 7.2 The census

Forty-five boxes, outside dimensions in inches as the seller lists them, checked on 17 December 2026. "Maker's page", "Retailer listing" and "Reader-measured" are the app's three bases. All prices are one price seen that day.

| Box | Outside, in | Board | Price | Size from |
| --- | --- | --- | --- | --- |
| USPS Priority Mail Medium Flat Rate Box 1, top-loading | 11 1/4 × 8 3/4 × 6 | free | free | Maker's page [S18] |
| USPS Priority Mail Medium Flat Rate Box 2, side-loading | 14 × 12 × 3 1/2 | free | free | Maker's page [S18] |
| USPS Priority Mail Large Flat Rate Box | 12 1/4 × 12 × 6 | free | free | Maker's page [S18] |
| USPS Priority Mail Large Flat Rate Board Game Box | 24 1/16 × 11 7/8 × 3 1/8 | free | free | Maker's page [S18] |
| Amazon parcel 134 | 18 × 14 × 5 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel 170 (Z17) | 19 × 14 × 8 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel 1B3 (B4C) | 15 × 13 × 11 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel 1BB (B4G, BFG) | 19 1/4 × 14 3/4 × 12 1/4 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel D4 | 22 × 18 × 12 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel PC (B78) | 24 × 16 × 13 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel B14 | 24 × 18 × 8 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel Q4 | 20 × 37 × 3 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel Q6 | 37 × 29 × 3 | single wall | recycling bin | Reader-measured [S19] |
| Amazon parcel U5 (B80) | 40 × 20 × 14 | single wall | recycling bin | Reader-measured [S19] |
| Uline 12 × 9 × 6 (S-4406) | 12 × 9 × 6 | 200 lb test | $0.98, by the bundle | Maker's page [S17] |
| Uline 12 × 10 × 8 (S-4120) | 12 × 10 × 8 | 200 lb test | $1.02, by the bundle | Maker's page [S17] |
| Uline 12 × 12 × 12 (S-4125) | 12 × 12 × 12 | 200 lb test | $1.16, by the bundle | Maker's page [S17] |
| Uline 16 × 12 × 8 (S-4235) | 16 × 12 × 8 | 200 lb test | $1.37, by the bundle | Maker's page [S17] |
| Uline 16 × 12 × 12 heavy-duty (S-13306) | 16 1/2 × 12 1/2 × 12 3/4 outside | 275 lb test | $3.40 at 25 | Maker's page [S25] |
| Uline 18 × 18 × 18 (S-4185) | 18 × 18 × 18 | 200 lb test | $2.86, by the bundle | Maker's page [S17] |
| Uline 24 × 18 × 18 (S-4340) | 24 × 18 × 18 | 200 lb test | $3.81, by the bundle | Maker's page [S17] |
| Walmart Pen+Gear shipping box | 12 × 8 × 10 | single wall, 32 ECT | $0.98 | Retailer listing [S21] |
| Home Depot extra-small moving box | 10 × 8 × 10 | single wall, recycled | $1.38 a box, in a 20-pack at $27.60 | Retailer listing [S22] |
| Home Depot small moving box | 16 × 10 × 12 | single wall, recycled | $1.98 | Retailer listing [S22] |
| Home Depot medium moving box | 20 × 16 × 15 | single wall, recycled | $2.28 | Retailer listing [S22] |
| Home Depot large moving box | 26 × 16 × 15 | single wall, recycled | $2.98 | Retailer listing [S22] |
| Home Depot extra-large moving box | 24 × 20 × 20 | single wall, recycled | not on file | Retailer listing [S22] |
| Lowe's small moving box | 16 × 12 × 12 | single wall, 32 ECT | $2.48 | Retailer listing [S20] |
| Lowe's medium moving box | 18 × 16 × 18 | single wall, 32 ECT | $3.08 | Retailer listing [S20] |
| Lowe's large moving box | 24 × 18 × 18 | single wall, 32 ECT | $3.48 | Retailer listing [S20] |
| Lowe's extra-large moving box | 22 × 21 1/2 × 22 | single wall, 32 ECT | $4.98 | Retailer listing [S20] |
| U-Haul small moving box | 16 3/8 × 12 5/8 × 12 5/8 | 32 ECT | $1.85; $1.49 each by the bundle | Maker's page [S37] |
| U-Haul medium moving box | 18 1/8 × 18 × 16 | single wall, 32 ECT | $2.39; $1.99 each by the bundle | Maker's page [S38] |
| U-Haul large moving box | 18 × 18 × 24 | single wall, 32 ECT | $3.16; $2.78 each by the bundle | Maker's page [S39] |
| U-Haul extra-large moving box | 24 × 18 × 24 | single wall, 32 ECT | $4.49; $3.78 each by the bundle | Maker's page [S40] |
| U-Haul medium heavy-duty moving box | 18 1/8 × 18 × 16 | double wall, 48 ECT | $4.95, not sold by the bundle | Maker's page [S41] |
| Walmart small moving box | 17 × 11 × 12 | single wall | $1.18 | Retailer listing [S21] |
| Walmart medium moving box | 22 × 13 × 15 | single wall | $1.86 | Retailer listing [S21] |
| Walmart large moving box | 27 × 15 × 17 | single wall | $2.32 | Retailer listing [S21] |
| Target up & up medium moving box | 19 × 14 × 17 | single wall, SFI certified | $2.99 | Retailer listing [S23] |
| Sam's Club Pratt medium moving box | 20 × 14 × 18 | single wall | $37.98 a pack | Retailer listing [S26] |
| Sam's Club Pratt large moving box | 24 × 16 × 20 | single wall | $46.97 a pack | Retailer listing [S26] |
| Pampers Swaddlers Size 3, 168 count case | 18 × 14.88 × 12.13 | single wall | recycling bin | Retailer listing [S24] |
| Huggies Little Movers Size 3, 168 count case | 22 1/4 × 13 1/4 × 8 3/4 | single wall | recycling bin | Retailer listing [S24] |
| Bankers Box Heavy Duty storage box, 10-pack | 15 × 12 × 10 | heavy duty, locking lid | $2.60 a box in a 10-pack at $25.96 | Retailer listing [S22] |

Caveats on the table:

- **Observed.** Uline's heavy-duty box is listed as 16 × 12 × 12 in inside and "Outside: 16 1/2 x 12 1/2 x 12 3/4" (+/- 1/8"); the census keeps the outside figures because they are what there is to cut [S25]. For the retailer moving boxes the listings do not say inside or outside; the app treats them as outside, which errs on the small side.
- **Observed.** Sam's Club lists its two moving boxes online by the pack at $37.98 and $46.97; the pack's box count is not in the data returned [S26]. Home Depot's extra-large box was found only in a 150-pack at $597 (about $3.98 a box) and its extra-small only in packs, of which the 20-pack at $27.60 is the smallest read [S22].
- **Observed.** U-Haul sells single boxes and bundles, and the census records the single-box price, which is the higher of the two: by the bundle the four sizes were $1.49, $1.99, $2.78 and $3.78 on the day [S37] to [S40]. Its heavy-duty box is the one double-walled box in the census; the block patterns assume single-wall board, so that one suits the flat blocks [S41].
- **Not checked.** Whether any retailer's box has changed since; stock by store.

### 7.3 Observed: the shape of the sizes

- Moving boxes come in four steps by their longest side: small 16 to 17 in, medium 18 to 22 in, large 24 to 27 in and extra-large 22 to 24 in. A large is 15 to 20 in on its other sides; the extra-large boxes are 20 to 22 in on both other sides at Home Depot and Lowe's, and 18 × 24 in at U-Haul. All four small boxes measure 12 to 12 5/8 in on one side, and Home Depot's extra-small is 10 × 8 × 10 in.
- Few catalogued boxes measure whole modules on every face. Those that do are U-Haul's large and extra-large (18 × 18 × 24 and 24 × 18 × 24 in), Lowe's large (24 × 18 × 18 in) and Uline's 12 × 12 × 12, 18 × 18 × 18 and 24 × 18 × 18.
- Amazon parcels are shallower. Of the ten catalogued, five are 8 in or less in their shortest dimension (134, 170 and B14, and the flat Q4 and Q6 at 3 in) and four are 12 in or more (1BB, D4, PC and U5).
- Retailer moving boxes are whole inches but for Lowe's extra-large (21 1/2 in) and U-Haul's boxes (16 3/8, 12 5/8 and 18 1/8 in among them). The carrier boxes, the Amazon parcels and the product cartons add quarter-inch sizes.

### 7.4 Computed: what each box makes

The app treats a box opened out as one band (the four sides still joined, the maker's glue tab left out as double and glued), four long flaps and four short flaps (a long flap reaches half way across the box's width, a short flap half way across its length), and lays identical blanks edge to edge in straight rows and columns, the better of the two orientations. Each column below is one box cut wholly into that block. Blanks: rail 25 1/2 × 12 in, node 25 1/2 × 6 in, panel and window panel 12 × 18 in, roof square 12 × 12 in.

| Box | Rails | Nodes | Panels | Half panels | Roof squares | Strips |
| --- | --- | --- | --- | --- | --- | --- |
| Walmart large moving box, 27 × 15 × 17 | 3 | 10 | 4 | 12 | 11 | 48 |
| Lowe's or Uline 24 × 18 × 18 | 3 | 9 | 11 | 26 | 11 | 60 |
| Home Depot medium, 20 × 16 × 15 | 2 | 4 | 4 | 12 | 6 | 34 |
| Home Depot small, 16 × 10 × 12 | 2 | 4 | 2 | 4 | 4 | 17 |
| Amazon parcel D4, 22 × 18 × 12 | 3 | 6 | 4 | 16 | 6 | 36 |
| Amazon parcel 1BB, 19 1/4 × 14 3/4 × 12 1/4 | 2 | 4 | 3 | 10 | 5 | 29 |
| Pampers case, 18 × 14.88 × 12.13 | 2 | 4 | 3 | 10 | 5 | 28 |
| Uline 12 × 12 × 12 | 1 | 2 | 2 | 4 | 4 | 20 |
| USPS Large flat rate, 12 1/4 × 12 × 6 | 0 | 1 | 0 | 2 | 0 | 12 |
| Amazon parcel 134, 18 × 14 × 5 | 0 | 0 | 0 | 4 | 0 | 17 |
| Huggies case, 22 1/4 × 13 1/4 × 8 3/4 | 0 | 2 | 0 | 7 | 0 | 22 |
| Bankers Box storage box, 15 × 12 × 10 | 0 | 2 | 0 | 3 | 0 | 16 |
| U-Haul extra-large moving box, 24 × 18 × 24 | 6 | 12 | 12 | 28 | 18 | 74 |
| U-Haul large moving box, 18 × 18 × 24 | 4 | 8 | 8 | 24 | 12 | 52 |
| Home Depot extra-small moving box, 10 × 8 × 10 | 0 | 1 | 0 | 2 | 0 | 6 |
| USPS Board Game flat rate, 24 1/16 × 11 7/8 × 3 1/8 | 0 | 0 | 0 | 0 | 0 | 16 |
| Amazon parcel U5, 40 × 20 × 14 | 4 | 12 | 10 | 32 | 14 | 74 |
| Amazon parcel B14, 24 × 18 × 8 | 0 | 3 | 4 | 16 | 4 | 46 |
| Amazon parcel Q4, 20 × 37 × 3 | 0 | 4 | 4 | 20 | 4 | 44 |
| Amazon parcel Q6, 37 × 29 × 3 | 8 | 20 | 16 | 32 | 20 | 68 |

Worked example, checked by hand: the Walmart large box has a band 2 × 27 + 2 × 15 = 84 in long and 17 in tall. Rails: 84 ÷ 25.5 = 3.29, so 3; 17 ÷ 12 = 1. Roof squares: 84 ÷ 12 = 7 from the band, and one more from each of the four short flaps, 15 × 13 1/2 in, making 11. Panels do not fit upright (17 < 18) but turned they do: 17 ÷ 12 = 1 row of 84 ÷ 18 = 4.

A second, by the same steps: U-Haul's extra-large box has a band 2 × 24 + 2 × 18 = 84 in long and 24 in tall. Rails: 84 ÷ 25.5 = 3, and 24 ÷ 12 = 2, so 6. Panels turned: 24 ÷ 12 = 2 rows of 84 ÷ 18 = 4, so 8. Roof squares: 7 × 2 = 14. Its eight flaps are four at 24 × 9 in, half the width deep, and four at 18 × 12 in, half the length deep; each short flap gives one panel turned and one roof square, so the totals are 12 and 18. The flat parcel Q6, 37 × 29 × 3 in, has a band 132 in long and 3 in tall, which gives nothing at all; its eight flaps, four 37 × 14 1/2 in and four 29 × 18 1/2 in, give 8 rails, 16 panels (2 each from either kind) and 20 roof squares (3 and 2 each).

### 7.5 Interpretation

- Walls come from moving boxes, and rails from the big ones. A rail blank needs 25 1/2 in one way and 12 in the other. The catalogued moving boxes give two to six each, except the extra-small box, which gives none; among parcels, D4, PC and U5 give three or four and the flat Q6 gives eight, one from each of its eight flaps and none from its band.
- The 12 × 18 in panel is the largest wall blank. Medium moving boxes make three to five each, large boxes four to eight.
- Flat parcels are panel parcels. Q6, 3 in deep, gives 16 panels, 32 half panels and 20 roof squares, and not one strip from its band.
- Whole-module boxes waste least. U-Haul's extra-large box is 24 × 18 in on its band, which divides into 12 and 18 in blanks with nothing over, and at $4.49 for six rails it is the cheapest rail in the census. With U-Haul in the census and the flaps measured rightly (section 11.5), the five plans' box lists fell from 12, 23, 37, 8 and 9 boxes to 6, 12, 20, 4 and 5 (section 8.5).
- Odd sizes are the rule (17, 19, 21 1/2, 22, 26, 27 in). A system that needs a box to be exactly some size will fail on most boxes; one that rounds down and uses the offcut will not.

## 8. Proposal: a 6 in modular block system

### 8.1 What was built

**Proposal.** The app's **Modular Blocks** tab holds a system of eight blocks, ten rules, five plans and the box census above. For each block it draws the cutting pattern with its dimensions and prints it as full-size tiles on US Letter paper, with a ruler and a check bar so a printer's scaling can be tested. For each plan it draws the fort in isometric and each wall from outside, lists every cut, estimates the time, and lists which catalogued boxes to get. A cut planner shows what any box in the census, or any size typed in, makes of each block.

### 8.2 The blocks

**Proposal.** Board thickness is taken as 1/8 in (B flute in Cardboard 101's table [S12, p. 3]) and every block is a whole number of 6 in modules.

| Code | Block | Size | Cut from | Minutes | Role |
| --- | --- | --- | --- | --- | --- |
| MB-01 | Rail | 12 × 6 × 6 in open tube | a 25 1/2 × 12 in strip | 10 | The footing on the floor, the course between panel rows, the cap under the roof; stood on end, a corner post |
| MB-02 | Node | 6 × 6 × 6 in open cube | a 25 1/2 × 6 in strip | 6 | A half rail at the end of a wall, a straight or T joint, the cap of a post |
| MB-03 | Panel | 12 × 18 in | flat | 5 | Every panel row |
| MB-04 | Half panel | 6 × 18 in | flat | 3 | Ends a wall with a half bay over |
| MB-05 | Window panel | 12 × 18 in, 6 × 6 in opening 3 in below the top | flat | 9 | Light, air and a view in |
| MB-06 | Roof square | 12 × 12 in | flat | 4 | A ring along each wall, the middle left open |
| MB-07 | Z-clip | 12 × 4 1/2 in, folded | flat | 3 | Splints two panel edges |
| MB-08 | Strip | 12 × 4 in | flat | 2 | Braces, lintels, lattice screens |

The tube and the cube are closed by a tuck seam: the strip is wrapped and a tapered tab pushed through a slit from the outside, where it springs open behind the face. The slits that take a panel are one saw cut along the middle of a face, its full length.

### 8.3 The ten rules, and what each rests on

| Rule | Statement | Rests on |
| --- | --- | --- |
| One module | Every block is a whole number of 6 in modules; every joint lands on a module line | Interpretation of section 5: both brick families, and two modules to a foot |
| Round down | A box side that is not a whole number of modules is cut to the next smaller module; the rest becomes strips or clips | Section 7.5: odd sizes are the rule |
| Cut slit | A panel slit is one straight cut; test with a scrap, and a second cut beside the first widens it | Cardboard 101 p. 9 (slots slightly thinner than the board) and the Exploratorium (two cuts make a wider slot) [S12], [S15] |
| Folded slot | Two score lines a hair under two thicknesses apart: 3/16 in for 1/8 in board | Interpretation; to be tested in a first build |
| Tuck seam | Push the tapered tab through the slit; it holds until pulled back out | Cardboard 101 p. 9, tab-n-slot [S12] |
| Bays in line | A panel is one bay tall (18 in): its foot stands on the floor of the rail below, 12 in show, and its head meets the foot of the panel above through the course between | Interpretation (8.4) |
| Corner posts | A post is a column of plain rails on end, capped with a node where the height is odd; each rail butts its post end to end, and the joint is taped on both faces or bridged by a strip that a connector fixes at each end | Cardboard 101 p. 10 (one fastener is a pivot) [S12]; Makedo's three- and five-layer connectors [S1] |
| Flutes upright | Panels stand with the flutes up and down; score across the flutes, never along them | Cardboard 101 pp. 2–3 and p. 5 [S12] |
| Two ways for air | Every enclosed plan keeps a door and a window panel or an open skylight | ASTM F963-11 4.16.1 as the nearest written rule [S13] |
| Stay on the floor | Nobody sits, stands or climbs on a fort; weight or tape the base course; keep heat and cords away | Kidz Forts and CPSC Anchor It! [S9], [S14] |

### 8.4 Why the geometry is what it is

**Interpretation and Proposal.** Each of these was a correction made on paper while designing the system; each is a place where the obvious first answer fails.

1. **The panel is exactly one bay tall.** A rail's slits run the length of the face, so a panel hung in one by friction slides down until its foot lands on the floor of the tube, about 6 in below where it hung. A panel 18 in tall is seated by gravity instead: 6 in inside the course below, 12 in showing, its head at the course above. A wall's height is therefore rows × 18 + 6 in.
2. **Corners are posts the full height of the wall.** A one-course post leaves a 6 in gap at every corner of every panel row. A column of rails stood on end closes it and carries the corner of the roof. The column has 3 × rows + 1 levels of 6 in: two-level sections, and a node on top when the count is odd.
3. **Rails butt against the posts.** Posts stand in the inside corners with their outer faces on the wall planes, so rails and panels run from post face to post face, in whole modules. A wall leaves one module over when its module count is even; the last bay is then a half bay, a node on its side under a half panel.
4. **Doors run from the floor course to the cap.** A door is whole bays wide, so its sides are always panel edges; the rails inside it are left out of the middle courses only, which keeps the base as a sill to step over and the cap as the head.
5. **Every cap joint over a door gets a strip.** Cap rails over an opening have no panel to hold them, so the joints between them are taped with a strip on the inside and the course acts as one lintel. Over a two-bay door that is three joints, not one.
6. **The roof is a ring, not a lid.** Each roof square lies on the cap with its outer edge pressed into the cap slit. The middle stays open as a skylight, which also keeps the ASTM habit of a second opening and keeps anybody from being tempted to load the roof.
7. **Corners do not interlock.** This is the honest weak point. A rail meets its post end to end, with its faces flush against the post's, so there is no layer behind either for a connector to clamp: the rule first read "two screw connectors", which could not have worked. What works on paper is tape across the joint on both faces, or a strip of offcut laid over the joint on each face with a connector through each end of it, one into the post and one into the rail. One strip on the inside alone would still let the rail end swing about the line of its two connectors. The first build should try this joint before any other.

### 8.5 The five plans

**Computed** by the app's planner; each line re-worked by hand for PL-01 and PL-02.

| Plan | For | Footprint, height | Door | Cut list | Time | Boxes to get |
| --- | --- | --- | --- | --- | --- | --- |
| PL-01 Crawl-In Nook | Ages 3–5 Play-In / Collab | 36 × 36 in, 24 in | 24 in wide, 12 in tall over a 6 in sill | 24 rails, 3 panels, 3 window panels, 8 roof squares, 1 strip | 346 min | 6 boxes, $24.60 |
| PL-02 Reading Nook | Ages 3–5 Play-In / Collab | 60 × 36 in, 42 in | 24 in wide, 30 in tall | 46 rails, 4 nodes, 16 panels, 4 window panels, 12 roof squares, 3 strips | 714 min | 12 boxes, $48.00 |
| PL-03 Walk-In Fort | Ages 3–5 Play-In / Collab | 60 × 60 in, 60 in | 24 in wide, 48 in tall | 80 rails, 37 panels, 5 window panels, 16 roof squares, 3 strips | 1,190 min | 20 boxes, $80.16 |
| PL-04 Castle Keep | Ages 6–8 Solo | 24 × 24 in, 36 in | none (hollow tower) | 24 rails | 360 min | 4 boxes, $17.96 |
| PL-05 Shop Counter | Ages 3–5 Play-In / Collab | 48 × 12 in, 18 in | none (a counter) | 24 rails, 4 roof squares | 316 min | 5 boxes, $19.12 |

Time is the sum of each block's cutting minutes plus 30 minutes a panel row for a walled plan or 20 minutes a course for a stack. The builder labels are the app's generic age ranges, by its owner's decision. PL-01 checked by hand: posts 4 × 2 rails = 8 (four levels, no cap); wall rails 4 walls × 2 × 2 courses = 16; three walls with one window and one plain panel each; roof ring 6 + 6 − 4 = 8; 24 × 10 + 3 × 5 + 3 × 9 + 8 × 4 + 1 × 2 = 316, plus 30 for one row, is 346.

The box lists are a greedy allocation: each round adds the box that covers the largest share of what is still needed, cheapest first on a tie. Parcels already in the house are not counted, so the lists are an upper bound on what to buy. Nearly every list is now made of U-Haul's extra-large box, six rails to a box, because that is the cheapest rail in the census. Before U-Haul was catalogued and the flaps measured rightly, the same lists ran to 12, 23, 37, 8 and 9 boxes, at $24.40, $51.72, $88.72, $18.56 and $19.72.

### 8.6 What a first build must answer

**Proposal.** None of these is settled on paper.

- Whether one saw cut holds a 1/8 in panel with "a firm push" in the board a particular box is made of, and whether a second cut is needed.
- Whether a 12 × 6 × 6 in tube of single-wall board is stiff enough for a post three and five sections high.
- How a rail-to-post joint behaves when a child leans on the wall between two posts: whether tape on both faces holds, how many strips and connectors a two-row fort goes through, and whether the joint needs both.
- Whether a cap course that crosses over the corners holds better. With each post one level shorter, the cap rails of two opposite walls could lie over the post tops and the other two walls' cap rails butt between them, a log-cabin crossing that the roof squares weigh down. It changes every plan's counts, so it is not built into the app; the first build should compare the two.
- How far a 42 in or 60 in wall rocks when pushed at the top with the base weighted only by books.
- Whether the tuck seam survives being packed away and reassembled as often as GIGI Bloks' eight folds.

## 9. Limitations

- **The system has not been built.** Every dimension has been checked for arithmetic and fit in drawings, not in cardboard.
- **Kit facts are page facts.** Prices, ages and piece counts change; the table records one day's pages. Makedo's kit contents, Kidz Forts' kit, GIGI Bloks' set contents, 3DuxDesign's product pages and the per-size counts of Melissa & Doug's 24-piece set were not read.
- **Retailer data came through one service at one location.** Sizes come from each seller's specification table, which changes slowly; prices vary by store and week.
- **Retailer box dimensions may be inside measurements.** The app treats them as outside, so a real box may give slightly more board than the app counts.
- **The app models every box as a regular slotted carton.** Its band is the four sides, and its eight flaps meet in the middle in pairs. A box with attached lids, a telescoping top or a double base gives different pieces.
- **Amazon parcel sizes are readers' measurements**, some years old; the catalogue's own entries carry dates from 2008 to 2026.
- **Safety statements are quoted, not assessed.** ASTM F963's confined-space clause does not apply to cardboard; the app adopts it as a habit. Nothing here is a certification.
- **A rule and a model were corrected after a second report.** The corner rule's first wording ("two connectors") could not have worked (8.4), and the box model sized the short flaps at half the wrong side (11.5). Both corrections are as untested as the rest; every yield and box list in this document was recomputed for them.
- **A product called "Wonders Playhouse" appeared in early notes; no such product could be found, and it is left out.**

## 10. Sources

All read 17 December 2026.

| No. | Source | What was read |
| --- | --- | --- |
| S1 | [Makedo FAQ](https://www.make.do/pages/faqs) | Ages, Scru and Scru+ layer counts, "standard corrugated cardboard" |
| S2 | [Make A Fort](https://www.makeafort.fun) | Kit names, prices, ages, "12 large panels", case and kit measurements |
| S3 | [WO 2022/132810 A1, "Versatile three-dimensional fort building kit", Make A Fort LLC, filed 14 Dec 2021, published 23 Jun 2022 (via Google Patents)](https://patents.google.com/patent/WO2022132810A1/en) | Title, applicant, dates and abstract; claim 1 as summarised by the fetch tool |
| S4 | [Melissa & Doug, Deluxe Jumbo Cardboard Blocks, 40 Pieces](https://www.melissaanddoug.com/products/deluxe-jumbo-cardboard-blocks-40-pieces) | Age, price, 150 lb claim, description, one customer review |
| S5 | [Target, Melissa & Doug Jumbo Extra-Thick Cardboard Building Blocks, 40 Blocks](https://www.target.com/p/melissa-doug-lightweight-jumbo-cardboard-building-block-set-40pc/-/A-10028827) | The three block sizes, assembly note, ages 2 to 5 |
| S6 | [Bankers Box at Play Heavy Duty Jumbo Cardboard Building Blocks, 40 Pack (Amazon)](https://www.amazon.com/Bankers-Box-Cardboard-Building-1230801/dp/B08MKVWCM2) | Prices, 20 large and 20 medium, block sizes, age, 150 lb, F963 statement |
| S7 | [GIGI Bloks FAQ](https://gigibloks.com/pages/faq) | Sizes, eight folds, weight held, ages |
| S8 | [Easy Playhouse](https://www.easyplayhouse.com/) | Page title ("ready to decorate"), designs, two-piece assembly, reversible, recycled material |
| S9 | [Kidz Forts, fort kit safety](https://kidzforts.com/pages/safety) | Page title; climbing, flammability, heat, electrical lines |
| S10 | [ChompSaw](https://chompshop.com/products/chompsaw) | Price, age, materials and thickness, testing statement, noise |
| S11 | [EverBlock FAQ](https://www.everblocksystems.com/everblock-faq) | Block sizes and weights, chambers, material, middle column |
| S12 | [Cardboard 101, Inventionland Institute (PDF)](https://inventionlandeducation.com/wp/wp-content/uploads/2020/05/Cardboard-101.pdf) | Pages 1 to 10; quotations by page in the text |
| S13 | [ASTM F963-11, full text (Law.Resource.Org)](https://law.resource.org/pub/us/cfr/ibr/003/astm.f963.2011.html) | Section 4.16.1 and 4.16.1.1 |
| S14 | [CPSC Anchor It!](https://www.anchorit.gov/) | Anchoring statement |
| S15 | [Exploratorium Tinkering Studio, Make Your Own Construction Set](https://www.exploratorium.edu/tinkering/our-work/creative-constructions/slotted-construction) | Slot-cutting lines |
| S16 | [CDC stature-for-age file (statage.csv)](https://www.cdc.gov/growthcharts/data/zscore/statage.csv) | Whole file; medians recomputed |
| S17 | [Uline, Best Selling Boxes](https://www.uline.com/Promotion/MonthlySpecial.aspx?pagename=sp000_Best_Selling_Boxes.htm) | All fifty sizes and prices |
| S18 | [USPS Priority Mail](https://www.usps.com/ship/priority-mail.htm) | Flat-rate box outside and inside dimensions, "Free Supplies" |
| S19 | [A Catalog of Amazon.com Box Sizes (Incompetech)](https://incompetech.com/gallimaufry/amazonboxes.html) | Page statement; the ten catalogued rows |
| S20 | [Lowe's small](https://www.lowes.com/pd/Lowe-s-16-in-W-x-12-in-H-x-12-in-D-Classic-Small-Cardboard-Moving-Box-with-Handle-Holes/5015199531), [medium](https://www.lowes.com/pd/18-in-W-x-16-in-H-x-18-in-D-Moving-Box-Classic-Medium-Cardboard-Moving-Boxes-with-Handle-Holes/3265417), [large](https://www.lowes.com/pd/Lowe-s-24-in-W-x-18-in-H-x-18-in-D-Classic-Large-Cardboard-Moving-Box-with-Handle-Holes/5015199527), [extra-large](https://www.lowes.com/pd/Lowe-s-22-in-W-x-22-in-H-x-21-5-in-D-Moving-Box-Classic-X-large-Cardboard-Moving-Boxes-with-Handle-Holes/50342442) moving boxes | Specification tables, highlights, prices |
| S21 | Walmart [shipping box](https://www.walmart.com/ip/Pen-Gear-Corrugated-Shipping-Box-12-in-L-x-8-in-W-x-10-in-H/117314231), [small](https://www.walmart.com/ip/Walmart-Small-Moving-Box-17L-x-11W-x-12H-Kraft/19928758656), [medium](https://www.walmart.com/ip/Walmart-Medium-Moving-Box-Kraft-1-Box-22-in-L-x-13-in-W-x-15-in-H/19619100649), [large](https://www.walmart.com/ip/Walmart-Large-Moving-Box-Kraft-27-in-L-x-15-in-W-x-17-in-H/19610012273) | Specifications, descriptions, prices |
| S22 | Home Depot [extra-small 20-pack](https://www.homedepot.com/p/The-Home-Depot-Extra-Small-Moving-Shipping-Storage-Box-20-Pack-XSB20/335763822), [small](https://www.homedepot.com/p/The-Home-Depot-Small-Moving-Shipping-Storage-Box-with-Handles-SBX/316235410), [medium](https://www.homedepot.com/p/The-Home-Depot-Medium-Moving-Shipping-Storage-Box-with-Handles-MBX/316235435), [large](https://www.homedepot.com/p/The-Home-Depot-Large-Moving-Shipping-Storage-Box-with-Handles-LBX/316324894), [extra-large 150-pack](https://www.homedepot.com/p/The-Home-Depot-Extra-Large-Moving-Shipping-Storage-Box-with-Handles-150-Pack-XLBOX150/316847680); [Bankers Box storage boxes at Sam's Club](https://www.samsclub.com/ip/Bankers-Box-Heavy-Duty-Storage-Boxes-10-x-12-x-15-10-Pack-Kraft-Brown/13599168432) | Specification tables, prices, pack prices; the names of its Heavy Duty line from a search listing |
| S23 | [Target up & up medium moving box](https://www.target.com/p/medium-moving-box-up-38-up-8482/-/A-89825698) | Description, price |
| S24 | [Pampers Swaddlers Size 3, 168 count](https://www.amazon.com/dp/B08QY6HT97), [Huggies Little Movers Size 3, 168 count](https://www.amazon.com/dp/B0DKYP6V7Y) | "Product Dimensions" |
| S25 | [Uline S-13306, 16 x 12 x 12" 275 lb Heavy Duty Corrugated Boxes](https://www.uline.com/Product/Detail/S-13306) | Inside and outside dimensions, price tiers |
| S26 | Sam's Club [Pratt medium](https://www.samsclub.com/ip/Pratt-Medium-Multi-Box-Move-Ship-Store-20-L-x-14-D-x-18-H/15656374941) and [Pratt large](https://www.samsclub.com/ip/Pratt-Large-Multi-Box-Move-Ship-Store-24-L-x-16-D-x-20-H/17422252165) moving boxes | Names with sizes, pack prices |
| S27 | [Make A Fort, Explorer Kit](https://www.makeafort.fun/products/explorer-kit) | Contents, panel size, what one kit builds, ages, price and its January rise, the FAQ on cardboard and connectors, the kit comparison table |
| S28 | [Make A Fort, Creator Kit](https://www.makeafort.fun/products/creator-kit) | Contents and panel sizes, price, age, the maker's note on its builds, one customer review |
| S29 | [US 12029997 B2, "Versatile three-dimensional fort building kit", Make A Fort LLC, filed 14 Dec 2021, granted 9 Jul 2024 (via Google Patents)](https://patents.google.com/patent/US12029997B2/en) | Panel and connector thicknesses, friction fit, the form and placing of slots, the one-third preference, the triangular panel |
| S30 | [US 11826668 B2, "Modeling kit including connectors and geometric shapes, and methods of making and using same" (via Google Patents)](https://patents.google.com/patent/US11826668B2/en) | Arm length and gap, teeth, board thickness range, claim 6 |
| S31 | [Melissa & Doug, Jumbo Cardboard Blocks, 24 Pieces](https://www.melissaanddoug.com/products/jumbo-cardboard-blocks-24-pieces) | Price, age, "three sizes", the 150 lb claim |
| S32 | [SainSmart Jr. Fort Building Kit (Amazon)](https://www.amazon.com/dp/B0FQTMZYLZ) | Price, title, specification table, recommended age |
| S33 | [Noodlenaut Cardboard Fort Building Kit (Amazon)](https://www.amazon.com/dp/B0GJ7BLY61) and [the same kit at Walmart](https://www.walmart.com/ip/Noodlenaut-Cardboard-Fort-Building-Kit-Giant-Indoor-Kids-Fort-Builder-Create-Life-Size-Castles-Tunnels-Mazes/19937959719) | Description, material, model number, age, price |
| S34 | [Bankers Box at Play Unicorn Cardboard Playhouse (Target)](https://www.target.com/p/bankers-box-at-play-unicorn-cardboard-playhouse-fellowes/-/A-87281184) | Description, size, age, price |
| S35 | [Easy Playhouse blank house (Walmart)](https://www.walmart.com/ip/Easy-Playhouse-Kids-Art-Craft-Indoor-Outdoor-Fun-Color-Draw-Doodle-Blank-Canvas-Decorate-Personalize-Cardboard-Fort-34-X-27-X-48-Made-USA-Age-3/17644326) | Assembled size, door and windows, age range, price |
| S36 | [ChompShop, Table Accessories Set](https://chompshop.com/products/table-accessories-set) | Fence range, angle guide marks, price |
| S37 | [U-Haul Small Moving Box](https://www.uhaul.com/MovingSupplies/Boxes/Standard-Sized-Moving-Boxes/Small-Moving-Box/?id=3245) | Size, cubic feet, crush test, load, prices |
| S38 | [U-Haul Medium Moving Box](https://www.uhaul.com/MovingSupplies/Boxes/Standard-Sized-Moving-Boxes/Medium-Moving-Box/?id=2793) | As S37, and a customer-service answer that it is single-walled |
| S39 | [U-Haul Large Moving Box](https://www.uhaul.com/MovingSupplies/Boxes/Standard-Sized-Moving-Boxes/Large-Moving-Box/?id=2753) | As S38 |
| S40 | [U-Haul Extra-Large Moving Box](https://www.uhaul.com/MovingSupplies/Boxes/Standard-Sized-Moving-Boxes/Extra-Large-Moving-Box/?id=3588) | As S38 |
| S41 | [U-Haul Medium Heavy-Duty Double-Walled Moving & Shipping Box](https://www.uhaul.com/MovingSupplies/Boxes/Double-Wall-Boxes/Heavy-Duty-Medium-Moving-Box-Double-Walled-18-1-8%E2%80%9D-x-18%E2%80%9D-x-16%E2%80%9D/?id=22188) | Size, crush test, load, the double-wall statement, price |

## 11. Review of a second report

A second research report on the same brief, written by Google Gemini from a fifty-two-source search, was supplied by the project owner after the first pass. It was treated as leads, not findings: every claim in it that added something was read again at its source on 17 December 2026. This section records the outcome; the report itself is not republished here, and the file as supplied also carries the assistant's working notes above its report.

### 11.1 Kept

- Make A Fort's kit contents and prices, the Explorer panel at 23 × 23 in and the Creator Kit's thirds [S27], [S28].
- Its patent's 0.2 in panel, midpoint slots and one-third preference [S29]; 3Dux's connector dimensions [S30].
- U-Haul's four standard sizes, eighths of an inch included [S37] to [S40].
- Home Depot's small (16 × 10 × 12 in) and medium (20 × 16 × 15 in) sizes; the Post Office's Medium 1, Medium 2 and Large boxes, and its board-game box, which the first pass had missed [S18], [S22].
- SainSmart Jr.'s and Noodlenaut's kits, ages and model numbers [S32], [S33].
- The Melissa & Doug ratios of 2 : 1 and 1 : 1 on a 3 in unit, and the 40-piece set's counts of 8, 8 and 24, which match a customer review on the maker's page [S4], [S5].
- The ChompSaw fence's range and the angle guide's marks [S36]; Makedo's three- and five-layer connectors [S1]. The fixed-angle brackets, hinge, step-bracket and fabric clip it names were already in the app's 3D-print library. Its description of the Safe-Saw's two tooth sizes agrees with the app's Tools page, which was not re-read for this review.
- Its choice of a 6 in module for a home-made system, which the proposal had reached independently, and its part sizes of 12 × 18, 6 × 18 and 6 × 6 in, which are the proposal's panel, half panel and node.

### 11.2 Corrected

| The report said | The source says | Source |
| --- | --- | --- |
| Home Depot extra-small "10×10×10 in / 15×12×10 in" | 10 × 8 × 10 in | [S22] |
| Home Depot large "18 × 18 × 24 in (also listed 26×16×15 in in some reviews)" | 26 × 16 × 15 in. 18 × 18 × 24 in is U-Haul's large box | [S22], [S39] |
| Home Depot extra-large "heavy-duty double wall", "24 × 20 × 20 in (or 22×22×21.5 in)" | 24 × 20 × 20 in, "Corrugated,Recycled,Single Wall". 22 × 21 1/2 × 22 in is Lowe's extra-large. Home Depot does sell a separate Heavy Duty line; its board was not read | [S20], [S22] |
| USPS Small `8-11/16" × 5-7/16" × 1-3/4"` outside | "Outside: 8 1/16″ x 5 7/16″ x 1 3/4″" | [S18] |
| USPS Medium 2 `14-1/8" × 12" × 3-1/2"` outside | "Outside: 14″ x 12″ x 3 1/2″" | [S18] |
| Amazon N3 "16.25×12×5.25" and 1B4 "17×13×8" | 16 × 12 × 5 in and 17.75 × 14.25 × 8.25 in | [S19] |
| SainSmart Jr. `Square panels ~22.8" × 22.8"` and model 808-200-CB02 | "22.8 inches (L) x 22.8 inches (W) x 5.5 inches (H)" is the kit's box; no panel size is given. The listing read shows model "808-200-CB01" and 16.17 lb | [S32] |
| "Bankers Box at Play / Easy Playhouse", 38 × 32 × 48 in | That is Bankers Box at Play's Unicorn playhouse. Easy Playhouse is another maker; its blank house measures 34 × 27 × 48 in | [S34], [S35] |
| A "2× Thickness Friction Fit" as the rule | The patent's rule is a connector "thickness slightly larger than the panel 1 and the plurality of slots 3"; 0.2 and 0.4 in are the embodiment it prefers | [S29] |
| A home-made "Triangle Brace / Gusset" as a corner stiffener | The patent's triangular panel is "a small connecting piece that helps in the construction of small features as well as corner connections", a slotted panel rather than a gusset | [S29] |

### 11.3 Not verified, and left out

- ImagineHaven "Build A Fort Kit" (model 82130), with 20 panels, 18 braces and 86 discs: cited to a third-party marketplace. Searches at Walmart and Amazon found no such kit. Its counts are identical to Make A Fort's Explorer Kit.
- Melissa & Doug's 24-piece counts of 4, 6 and 14: the maker's page says three sizes and gives no counts [S31].
- GIGI Bloks' set contents (100, 96 and 60 pieces), the lower weight of 14.6 lb for the Explorer Kit, Home Depot's medium box given too as `~22×16×15 in`, the 5.8 lb weight of the Bankers Box at Play playhouse, and 3Dux's "M-shaped" and "X" connectors: not on the pages read.
- A Chewy box of 24 × 17 × 11 in: one anecdote quoted from a forum, not a size the seller publishes.
- Makedo's Fold-Roller and Safe-Saw pages: not re-read for this review, because that site rate-limits the fetcher.

### 11.4 Considered for the system, and not adopted

- **Slot-and-disc panels** (18 × 18 in, with slots at 3, 9 and 15 in). This is Make A Fort's construction. It needs a connector at every joint (section 4) and slots cut into the edges of 1/8 in box board. The proposal keeps its panels whole and puts the one slit in a rail, so it needs no connector.
- **Fold-together bricks of 12 × 6 × 3 in from an 18 × 12 in blank.** Computed: the net of a closed 12 × 6 × 3 in brick is at least 27 × 15 in (12 + 3 + 12 along it, 3 + 6 + 3 across), so an 18 × 12 in blank cannot make one, and three such bricks stacked equal one rail. The rail is already the system's brick (PL-04 and PL-05), with one wrap and one tuck.
- **A triangular gusset with slots.** In this system a post closes a corner, and a flat triangle has no slit pattern to engage. Not added.
- **Connector discs laminated from double-wall board.** See 5.3: a rigid disc twice the board's thickness will not enter a single-cut slot.
- **The ChompSaw fence for cutting the system's strips.** Its 3 1/2 in maximum is narrower than the 4 in strip, the system's narrowest blank.
- **A starter batch of 16, 6, 12 and 4 panels and braces.** The report gives no cut list, connector count or box count for it, so there was nothing to check.

### 11.5 What the review changed

- **The census grew from 34 to 45 boxes:** U-Haul's five, Home Depot's extra-small, the Post Office's board-game box and four larger Amazon parcels.
- **A bug in the app's box model was found and fixed.** It sized a box's short flaps at half the box's width; on a regular slotted carton they reach half its length, so every pair meets in the middle. For long boxes the app undercounted what the flaps give, and for a parcel wider than it is long, such as Q4, it overcounted. The flaps are now measured rightly, and every yield and box list above was recomputed (7.4, 8.5).
- **The corner rule was corrected.** The report's advice to fix folded brackets with two connectors prompted a check of what a connector can clamp at a rail-to-post joint, which is nothing (8.4).
- Two more kits, a connector and a playhouse were added to section 3, three components to section 4, and three sizing observations to section 5, whose note on board thickness now carries both patents.
