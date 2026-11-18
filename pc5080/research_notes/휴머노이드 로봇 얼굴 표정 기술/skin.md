# Artificial Skin Design for Realistic Expressive Robot Faces

Research date: 2026-11-16. Covers about 20 web searches and fetches. Primary sources where possible (Smooth-On spec chart, Disney/ETH paper pages and patents, University of Tokyo press release, Columbia press, Frontiers papers). Vendor claims are marked as such.

## Materials: Dragon Skin, Ecoflex, Ecoflex Gel, Slacker, Frubber, PlatSil Gel / encapsulated silicone

### Takeaway
For moving faces, builders and suppliers recommend the softest platinum silicones (Ecoflex 00-20/00-30, PlatSil Gel 00-20/00-30), because a stiffer skin needs more actuator force. Dragon Skin 10 is about 2.5x stronger in tear (102 vs 38 pli) and makes a tougher outer layer. Gel and Slacker-softened silicones feel like flesh but are tacky and weak, so they are usually encapsulated or used only as an inner layer. Hanson's Frubber is a foamed platinum silicone (up to about 70% air) whose aim is lower deformation force.

### Cited Findings
- Smooth-On chart values (all 1A:1B by weight and by volume). Ecoflex 00-10: Shore 00-10, 120 psi tensile, 100% modulus 8 psi, 800% elongation, 22 pli tear, 4 h cure. Ecoflex 00-20: 160 psi, 8 psi, 845%, 30 pli. Ecoflex 00-30: 200 psi, 10 psi, 900%, 38 pli, 45 min pot life, 4 h cure. Ecoflex 00-50: 315 psi, 12 psi, 980%, 50 pli. Ecoflex Gel: Shore 000-35, >1000% elongation, 2 h cure. Ecoflex Gel 2: 000-34, 50 min cure. Dragon Skin 10 (Fast/Medium/Slow): Shore 10A, 475 psi, 22 psi, 1000%, 102 pli, with 8/20/45 min pot life. Dragon Skin FX-Pro: Shore 2A, 288 psi, 37.8 psi, 763%, 61 pli, 40 min cure. Dragon Skin 20: 20A, 550 psi, 620%, 120 pli. Dragon Skin 30: 30A, 500 psi, 364%, 108 pli — [Smooth-On Tech Spec Charts](https://www.smooth-on.com/charts/)
- The Dragon Skin 10 NV bulletin gives different values from standard DS10: 10A, 400 psi, 663% elongation, 90 pli. Check which variant you are buying — [Dragon Skin 10 NV TB](https://www.smooth-on.com/tb/files/DRAGON_SKIN_10_NV_TB.pdf)
- Slacker mix formula: 100 parts A + 100 parts B + X parts Slacker. With Dragon Skin 10, Slacker can go up to 100% (50 to 200 parts). With Ecoflex 00-50, the limit is 50%. Slacker must not be used with Ecoflex 00-10 or Ecoflex GEL — [Smooth-On Slacker TB](https://www.smooth-on.com/tb/files/Slacker_Tactile_Mutator.pdf)
- 1A:1B:1 Slacker gives a "soft, skin-like silicone" with about the feel of Ecoflex 00-30 but "less snap". 1A:1B:2 is much softer with a tacky surface. Above 1:1:1 the surface is tacky, and talc can be used to dry it — [Smooth-On Slacker article](https://smooth-on.com/news/creating-mind-blowing-skin-effects-appliances-slacker-tactile-mutator)
- Smooth-On's Slacker tables were partly garbled in the retrieved copies, and one 2022 bulletin's DS10/10NV rows disagree with another bulletin. Treat the ratios as approximate — [Sialart Slacker 2022 bulletin](https://sialart.com/img/product/description/Slacker2022_ANG.pdf)
- Deadener (PlatSil Gel) supplier ratios, by weight of total A+B: about 50% for a standard mix, about 100% "for animatronic skin", and 180–200% for encapsulated FX pieces — [Feroca deadener page](https://feroca.com/en/silicone-accessories/679-smith-s-prosthetic-deadener-silicone-gelling-agent-.html)
- Polytek says Deadener is not recommended in PlatSil Gel-OO20 and OO30. Injected gel makes ultra-thin edges that feather away — [Polytek PlatSil Gels TB](https://polytek.com/content/pdf/TDS/PlatSilGels_TechnicalBulletin_Polytek_wDrys%20V0.pdf)
- Recommended skins for animatronics (Sylvie mold toolset): EcoFlex 00-20, EcoFlex 00-30, Platsil Gel 0020, Platsil Gel 0030. The page says other silicones are "too difficult for animatronics" — [Sylvie 2021 toolset, YouMagine](https://youmagine.com/designs/sylvie-2021-complete-molding-toolset-for-silicone-skin-making)
- Practitioner forum advice: animatronic skin should be "as soft as possible", because less resistance makes the mechanism easier to drive — [Stan Winston School forum](https://forums.stanwinstonschool.com/discussion/3350/i-am-wondering-how-to-put-the-silicon-and-the-skeleton-together)
- Frubber: Design News (2007) describes it as a foamed platinum-based silicone with up to 70% air by volume. Density is adjustable. It enables "folding and bunching" of the skin at low power — [Design News](https://www.designnews.com/robotics/humanoid-robots-put-best-faces-forward)
- Hanson's US patent application 20040249510 (filed 2004) claims artificial skin made of foamed or porous elastomer. It also claims a method that builds a removable 3D matrix, perfuses it with elastomer, then removes the matrix. Whether this was granted, and whether it is the Frubber patent, was not confirmed — [uspto.report 20040249510](https://uspto.report/patent/app/20040249510)
- Frubber overview (secondary source) — [Wikipedia: Frubber](https://en.wikipedia.org/wiki/Frubber)

### Inferences
- A practical stack: an outer layer of tougher silicone (Dragon Skin 10 or FX-Pro, high tear strength) over a softer inner bulk (Ecoflex 00-20/00-30, or DS10 + Slacker). This fits the Live Science "dermis/epidermis" example below and the encapsulated-gel practice. It is an inference, not a measured optimum.
- The 100% modulus is the number that matters for actuator force: Ecoflex 00-30 is 10 psi vs Dragon Skin 10 at 22 psi, so it needs roughly half the force at the same thickness and strain (linear estimate).
- Shore 00 and Shore A scales are not directly comparable. Use modulus for comparisons.

### Gaps
- No public datasheet values were found for Frubber (modulus, tear strength, density).
- No published modulus or tear data were found for Slacker-softened or deadened mixes.
- Ecoflex Gel tear strength is not given in the chart.

## Thickness distribution (cheeks thicker, eyelids/lips thinner)

### Takeaway
No source found gives per-region thicknesses (eyelid, lip, cheek) for an android face skin. Research groups instead treat thickness as a design variable. Disney's Physical Face Cloning keeps one uniform material and optimizes only the thickness and shape. Osaka papers name uneven thickness as a main reason why surface motion differs from the design.

### Cited Findings
- Disney/ETH "Physical Face Cloning" (SIGGRAPH 2012, Bickel et al.) fabricates skins "with uniform material properties and optimize[s] their shape". The silicone is modeled as elastic — [Disney Research project page](https://studios.disneyresearch.com/?p=29632); [phys.org](https://phys.org/news/2012-08-physical-cloning-method.html)
- The patent describes an optimization that "varies the thickness of the synthetic skin based on a minimization of an elastic energy" with respect to rest-state positions — [US20120185218A1](https://patentimages.storage.googleapis.com/c0/e7/00/97428505b33ae8/US20120185218A1.pdf); granted as [US 9082222](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9082222)
- Affetto (Osaka, 2018): the surface-displacement distribution "depends largely on the spatially-uneven curvature, thickness, and elasticity of the skin sheet, which often vary in skin fabrication processes". These properties are hard to tune at design time — [Ishihara, Wu, Asada, Frontiers Robot. AI 2018](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- Osaka (2021): androids' facial flow lines were nearly straight, while human adult males' were curved. Skin properties ("thickness, material, and elasticity") affect the overall movement — [Ishihara, Iwanaga, Asada, Frontiers 2021](https://frontiersin.org/articles/10.3389/frobt.2021.540193/pdf)
- A layered example: a skin with a 1 cm "dermis" of elastic silicone under a 0.2 mm "epidermis" of firm urethane, reported as feeling close to real skin (older Live Science article) — [Live Science](https://www.livescience.com/1013-robots-soft-human-skin.html)
- The Tokyo living skin is about 1.5 mm thick (epidermis plus dermis) — [Live Science 2024](https://www.livescience.com/technology/robotics/self-healing-living-skin-can-make-robots-more-humanlike-and-it-looks-just-as-creepy-as-youd-expect)
- InMoov head: most of the skin is fixed with Velcro, but the eyelids are glued because they are so thin. The skin is cast in male/female 3D-printed molds — [Make: InMoov skin](https://makezine.com/article/technology/robotics/skin-deep-evolving-inmoovs-facial-expressions-with-ai)
- Sylvie toolset mentions "a slightly thinner skin" but gives no number — [YouMagine](https://youmagine.com/designs/sylvie-2021-complete-molding-toolset-for-silicone-skin-making)

### Inferences
- Why thickness varies: where the skin must fold or move a lot for little force (eyelids, lips, crow's-feet zone), it should be thin. Where volume must bulge and not show the mechanism (cheeks, nasolabial mound, chin), it should be thick. A thick bulk also spreads point loads from anchors (see anchors). This is an inference from the mechanics, not a sourced rule.
- Real numbers must come from test pours. The search found no reliable mm values.

### Gaps
- No per-region mm values from Hanson, Ishiguro, Engineered Arts (Ameca), Disney, or Columbia Emo papers were retrieved. The Disney paper full text (MIT PDF) failed to load, because the URL redirects to a large index page. Its thickness range is therefore unknown.

## Anchor design (fabric/mesh, buttons, magnets, perforation anchors) and avoiding dimples

### Takeaway
Three documented approaches exist. Columbia Emo (Science Robotics, Mar 2024) uses magnets attached directly to the replaceable skin. Tokyo (Kawai/Takeuchi, Cell Rep. Phys. Sci., June 2024) uses perforation-type anchors: V-shaped holes that the skin material flows into, inspired by skin ligaments. Hobby heads use Velcro and glue. The Tokyo team's stated reason for perforation anchors is that protruding anchors and hooks damage the skin and constrain motion.

### Cited Findings
- Emo: 26 actuators, with a soft silicone skin and "a magnetic attachment system" for easy customization and maintenance — [Columbia Engineering](https://engineering.columbia.edu/news/robot-can-you-say-cheese); paper: Hu et al., "Human-robot facial co-expression", Science Robotics 2024, DOI 10.1126/scirobotics.adi4724 — [EurekAlert](https://www.eurekalert.org/news-releases/1039361)
- Columbia licensing page: "direct-attached magnets to deform the replaceable face skin provides more precise control over facial expressions". The technology is patent pending — [Columbia Tech Ventures CU24301](https://inventions.techventures.columbia.edu/technologies/humanoid-robot-capable-of--CU24301)
- Emo's programming was limited so that it would not stretch the face too much and damage the silicone skin — [PopSci](https://www.popsci.com/technology/emo-smile-robot-head/)
- Tokyo: Kawai, Nie, Oda, Takeuchi, "Perforation-type anchors inspired by skin ligament for the robotic face covered with living skin", Cell Reports Physical Science, 2024, DOI 10.1016/j.xcrp.2024.102066. Press release dated 2024-06-26 — [U-Tokyo press release](https://www.u-tokyo.ac.jp/focus/en/press/z0508_00360.html)
- Method: water-vapor plasma treatment makes the surface hydrophilic. Then a cell-laden gel is applied onto and into the V-shaped holes. Skin on an anchorless surface shrank by up to 84.5% over 7 days, vs 33.6% with 1 mm anchors — [The Engineer](https://www.theengineer.co.uk/content/news/perforations-on-robot-face-help-adhesion-of-engineered-skin); [Live Science](https://www.livescience.com/technology/robotics/self-healing-living-skin-can-make-robots-more-humanlike-and-it-looks-just-as-creepy-as-youd-expect)
- Earlier methods used anchors or hooks, which could damage the skin when the face moves — [PopSci](https://www.popsci.com/science/human-skin-robots/)
- Gluing skin to a face can make it sag. Perforation anchors let it attach "without sagging or developing lumps" — summarized in [3DPrint.com](https://3dprint.com/310937/flesh-and-metal-robot-with-3d-printed-face-and-living-skin/)
- Reports say the Tokyo smiling face connected the skin to the robot face "with a sliding layer of silicone underneath" — [NPR](https://www.npr.org/2024/06/29/nx-s1-5022578/robot-smile-face-skin-uncanny-valley)
- Affetto: the skin is attached to internal parts at several connection (anchor) points. Displacement spreads around each point according to skin stiffness and friction against the shells — [Frontiers 2018](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- Anchor placement by algorithm: Zhang et al. (arXiv 2607.11688, July 2026, accepted to RSS 2026) set initial skin attachment points by aligning them to facial landmarks (lip midpoints, mouth corners), then refine the linkages. Skin material and thickness are not given in the abstract — [arXiv abs](https://arxiv.org/abs/2607.11688); landmark detail from search snippet of [arXiv PDF](https://arxiv.org/pdf/2607.11688)

### Inferences
- Dimples form because a small, stiff anchor pulls a thin skin at one point, which concentrates strain into a visible pit. Ways to reduce this, inferred from the sources: spread the load (a larger anchor area such as fabric or mesh embedded in a thicker zone), embed the anchor below a thick soft layer, and use perforation/ligament-style anchoring that distributes force through many small keys (Tokyo).
- Real faces anchor through retaining ligaments along fold lines. Placing anchors along intended fold lines (nasolabial, crow's feet) hides the pull and creates the fold. This is a design inference.

### Gaps
- Emo's magnet size, count, and embedding depth were not found. The Science Robotics full text was not retrieved.
- No quantitative study of anchor-induced dimples in silicone (anchor size vs dimple depth) was found.
- Embedded fabric/mesh and plastic-button anchors: no primary source was retrieved, so practice is undocumented here.

## Wrinkles (nasolabial fold, crow's feet, forehead)

### Takeaway
No engineering source found gives designed groove depths or layered-skin recipes for android wrinkles. Anatomy sources explain that the nasolabial fold comes from smile muscles pushing excess cheek tissue (two fat compartments) against a fixed line. This points to a thick cheek mound plus an anchor line, not just a sculpted groove.

### Cited Findings
- The smile muscles are directly responsible for the shape and depth of the nasolabial fold. The fold disappears in facial palsy. Fold depth relates to the amount of excess cheek skin (1992 cadaver study) — [PubMed 1732888](https://pubmed.ncbi.nlm.nih.gov/1732888/)
- The fold results from two fat compartments plus the overlying skin, and its shape changes with expression — [LJMU facial creases review](https://researchonline.ljmu.ac.uk/id/eprint/6404/1/facial%20creases%20review.pdf)
- Wrinkle depth can be measured by profilometry on negative silicone replicas, which could be used to compare a robot skin with a human reference — [Kao R&D 2020](https://www.kao.com/global/en/news/rd/2020/20201210-001)
- Frubber's foam structure is credited with "highly expressive folding and bunching" — [Design News](https://www.designnews.com/robotics/humanoid-robots-put-best-faces-forward)
- Androids show straight flow lines where humans show curved ones, which is one measurable sign of missing wrinkle and fold behavior — [Frontiers 2021](https://frontiersin.org/articles/10.3389/frobt.2021.540193/pdf)

### Inferences
- Likely recipe: (1) a shallow sculpted groove at rest, (2) a thin band of skin along the fold line so it buckles there first, (3) an anchor or bonded strip under the fold line, and (4) a thick soft mound beside it that bulges over the line. All four are inferences from the anatomy plus the Affetto stiffness argument.

### Gaps
- No robotics paper with designed groove depths or layered-wrinkle data was found in this pass.

## Sliding layer (lubricants, gel, foam) and skin-skull bonding regions

### Takeaway
Evidence is thin. Affetto papers state that friction between the skin and the inner shells controls how displacement spreads. The Tokyo face reportedly used a sliding silicone layer. No source specifying a lubricant (oil, grease, gel) was found.

### Cited Findings
- Displacement spreads on the skin "according to both the stiffness distributions of the skin sheet and the friction conditions" between skin and shells — [Frontiers 2018](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- Tokyo smiling face: the skin was connected "with a sliding layer of silicone underneath". No further details were confirmed — [NPR](https://www.npr.org/2024/06/29/nx-s1-5022578/robot-smile-face-skin-uncanny-valley)
- Gluing the whole skin causes sagging and lumps (Tokyo claim) — [3DPrint.com](https://3dprint.com/310937/flesh-and-metal-robot-with-3d-printed-face-and-living-skin/)
- InMoov: Velcro for most regions, glue for the thin eyelids — [Make:](https://makezine.com/article/technology/robotics/skin-deep-evolving-inmoovs-facial-expressions-with-ai)

### Inferences
- Likely layout (inference): bond the skin firmly where human skin is fixed (nose bridge, around the eyes and orbital rim, ear and jaw edges, forehead hairline), and let it slide freely over cheeks and around the mouth. A low-friction shell (smooth, talc-dusted, or with a silicone-oil or gel film) lets displacement travel further from each anchor.
- Platinum silicone oil (silicone fluid) is a common choice in silicone work because it does not inhibit cure. This has not been verified for robot faces and would need its own test.

### Gaps
- No published friction coefficients or lubricant choices for android skin-skull interfaces were found.
- No source on foam interlayers (besides Frubber itself being a foam) was found.

## Simulation and FEM-based optimization (and hobbyist tools)

### Takeaway
The main reference is Disney/ETH Physical Face Cloning (2012). It optimizes skin rest shape and thickness together with actuator parameters, using an elastic FEM model of uniform silicone, and validates the result on a fabricated head. The Osaka Affetto work is system identification (motion capture plus sigmoid fits), not FEM. A 2026 RSS paper automates mechanism and anchor-placement synthesis. For hobbyists, SOFA has documented silicone hyperelastic workflows. No FEBio face-skin example was found.

### Cited Findings
- Physical Face Cloning: "a novel optimization scheme determines the shape of the synthetic skin as well as the actuation parameters". The skins are injection molded with rapid-prototyped molds. The animated skins are compared with both the simulation and the real face. Authors: Bickel, Kaufmann, Skouras, Thomaszewski, Bradley, Beeler, Jackson, Marschner, Matusik, Gross (Disney Research, ETH, Walt Disney Imagineering, Cornell, MIT) — [Disney Research](https://studios.disneyresearch.com/?p=29632); [EurekAlert 2012](https://www.eurekalert.org/news-releases/816155); [SIGGRAPH history](https://history.siggraph.org/?p=110597)
- Disney also holds a related patent, "Modeling skin-covered robotics devices including artistic digital iterative design processes" — [US9403099B2](https://eureka.patsnap.com/patent-US9403099B2)
- Affetto: 116 facial points were measured by motion capture under trapezoidal inputs to each deformation unit, and the responses were fit with sigmoid functions, capturing sensitivity and hysteresis — [Frontiers 2018](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- Zhang et al. 2026 (RSS): single portrait → 3D face → collision-free linkage mechanism, using anatomy-guided motion volumes and Action-Unit expressiveness objectives — [arXiv 2607.11688](https://arxiv.org/abs/2607.11688)
- SoftDECA (2023): a hypernetwork that approximates FEM facial soft-tissue simulation (for human faces) — [TU Dortmund](https://cg.cs.tu-dortmund.de/publications/2023-softdeca.pdf)
- SOFA: a recent preprint ran a parameter search over SOFA's hyperelastic models, calibrated on gravity-loaded silicone beams — [arXiv 2608.20967](https://arxiv.org/pdf/2608.20967). A SOFA soft-robot paper modeled DragonSkin 30 as Stable Neo-Hookean with μ = 0.24203 MPa — [arXiv 2605.21031](https://arxiv.org/pdf/2605.21031)
- PolyFEM gave hyperelastic solutions consistent with FEBio in a verification comparison — [Springer, Eng. with Computers 2023](https://link.springer.com/article/10.1007/s00366-023-01877-w)

### Inferences
- Hobbyist path (inference): (1) calibrate a Neo-Hookean shear modulus from a simple strip pull test of your own mix (a rough start is μ ≈ E/3, with E estimated from the 100% modulus), (2) model the skin as a tetrahedral mesh with fixed (bonded) regions, anchor displacements as boundary conditions, and frictionless or low-friction contact against the skull, (3) iterate thickness and anchor location, then check against a test pour. SOFA (Python, real time) or FEBio (biomechanics, nonlinear contact) can do this. Blender softbody is a mass-spring model that is not hyperelastic, so it is only good for rough visual previews (from general knowledge, not sourced here).
- Calibrated values are needed for each mix, because Slacker or deadener changes the modulus a lot.

### Gaps
- The Disney paper's material model, element type, thickness range, and errors were not extracted (the PDF fetch failed).
- No FEM study was found that optimizes anchor placement or thickness for a physical android face beyond Disney 2012. A Scholar search on "android face finite element" could fill this gap.

## Coloring and translucency

### Takeaway
Realism comes from intrinsic (in-silicone) pigment in several translucent layers, plus flocking fibers in an inner layer to suggest capillaries. Surface paint alone looks flat and wears off with motion.

### Cited Findings
- Intrinsic staining gives better translucency and depth of shade, and is less vulnerable to handling. Layered tones simulate the skin's laminar structure — [PMC review on maxillofacial prosthesis coloring](https://pmc.ncbi.nlm.nih.gov/articles/PMC4866244); [slide deck](https://www.slideshare.net/ammarstein/coloration-technique-facial-prosthesis)
- Flocking: use the shortest length (about 1–2 mm or less) so fibers are not seen as lines. Place it in an inner layer, not the surface, to imitate small veins under translucent skin. Use small amounts and stir well — [Mouldlife flocking guide](https://www.mouldlife.net/flocking-guide-307-c.asp); [Feroca hyperrealism](https://feroca.com/en/content/47-hyperrealism) (vendors)
- Smooth-On mixes Silc Pig Flesh Tone into Part B of Dragon Skin FX-Pro before combining — [Smooth-On tutorial](https://www.smooth-on.com/tutorials/quick-fake-wound-prosthetic/cast-prosthetic-using-dragon-skin-fx-pro/)
- Do a small cure test, because some pigments can cause inhibition — [Kryolan blog](https://nl.kryolan.com/blog/posts/how-color-silicone-parts)
- A forum user found Silc Pig adequate but preferred Silicone Art Materials pigments for flesh tones (one anecdote) — [RPF forum](https://www.therpf.com/forums/threads/advice-for-pigmenting-dragonskin-fx-for-three-breasted-prosthetic-no-pic-sfw.233341)
- Translucency of maxillofacial colorants has been measured (Johnston et al., 1995) — [Int J Prosthodont](https://admin.quintessence-publishing.com/anz/de/article/847904/the-international-journal-of-prosthodontics/1995/01/translucency-parameter-of-colorants-for-maxillofacial-prostheses)

### Gaps
- No controlled comparison of pigment systems for robot faces was found. Stretching may change apparent color (thinner skin looks paler), which is untested here.

## Mold making (3D-printed molds, cure inhibition, degassing, core/shell)

### Takeaway
Use a rigid outer mold plus a keyed inner core, with a clay layer setting the skin thickness. This gives an even (or deliberately varied) wall. Fully post-cure and seal resin prints, and never let sulfur clay touch platinum silicone. Vacuum degas at about 29 inHg, but not too long.

### Cited Findings
- Core/shell method: a rigid outer mold and a rigid inner core, with clay laid in the outer mold to set the skin thickness. The core can be cast from that, or fiberglass laid up on the clay. Keys keep the mold and core aligned — [Stan Winston School forum](https://forums.stanwinstonschool.com/discussion/comment/20307)
- Sylvie: a complete 3D-printable molding toolset for an animatronic silicone skin — [YouMagine](https://youmagine.com/designs/sylvie-2021-complete-molding-toolset-for-silicone-skin-making); InMoov uses male/female 3D-printed molds — [Make:](https://makezine.com/article/technology/robotics/skin-deep-evolving-inmoovs-facial-expressions-with-ai)
- Sulfur clay: platinum silicone stays sticky against surfaces containing sulfur "even when sealed" — [Smooth-On FAQ: cure inhibition](https://www.smooth-on.com/support/faq/104/); [Smooth-On KB tacky cure](https://support.smooth-on.com/knowledgebase.php?article=46)
- Smooth-On lists certain 3D-printed resins and PLA/PETG among possible inhibitors. Its advice is to test first and let sealer dry fully — [Smooth-On KB](https://support.smooth-on.com/knowledgebase.php?article=46)
- Resin prints: silicone touching an incompletely cured surface stays permanently uncured. Post-process properly, for example 2 h in an oven at 80 °C — [Liqcreate](https://www.liqcreate.com/?p=21956)
- Siraya's Defiant 25 kit is marketed as resistant to UV-resin inhibition (vendor claim) — [Siraya Tech](https://siraya.tech/blogs/news/innovative-silicone-mold-kit)
- Hackaday example of a failed cure on a printed mold — [Hackaday](https://hackaday.com/2014/02/13/fail-of-the-week-silicone-molding-that-wont-cure)
- Degassing: the pump must pull 29 inHg, and you vacuum for about 60 s more after the rise collapses. Do not over-vacuum — [Smooth-On vacuum degas tutorial](https://www.smooth-on.com/tutorials/vacuum-degas-silicone-mold-max-30/)
- Encapsulation for gel skins: spray a plastic cap layer (such as Baldiez) into the mold first. Gel 10 stays sticky without it. The cap should look like a spider web or pantyhose, not plastic wrap; too thick makes the surface stiff — [Koji Ohmura recipe 19](https://www.kojiohmura.com/post/recipe-19-how-to-make-silicone-prosthetics-in-plaster-molds)
- Seaming and patching silicone skins — [Instructables](https://www.instructables.com/Seaming-and-Patching-Silicone-Puppets)

### Inferences
- For FDM PLA/PETG molds: test a small pour first. Then use a sealer coat or switch to a tin-cure test if inhibition appears. Layer lines will print through, so sanding or a smooth coating is needed on the skin-side surface.
- A digitally designed core makes thickness variation easy: offset the face surface inward by a different distance per region (thin eyelid and lip, thick cheek). This is how a FEM-optimized thickness map would be built.

### Gaps
- No primary source was found for sealer brands that reliably work on PLA prints with platinum silicone.
