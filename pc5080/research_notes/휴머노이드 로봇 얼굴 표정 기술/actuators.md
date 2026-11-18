# Actuation Mechanisms for Realistic Robot Faces (Artificial Facial Muscles)

Researched 2026-11-16 (web search/fetch only, about 15 tool calls). Notes for the report writer. Every claim has a source. Anything not sourced is under Inferences (labeled as such) or Gaps.

## Q1. What force and stroke does each facial action need (mouth corner, lip, brow, eyelid, jaw)? Is there measured data?

### Takeaway
Human landmark strokes are well measured. The mouth corner moves about 9–16 mm in a smile and the cheek about 4.5–8 mm. The force needed to drive silicone skin is rarely published. The most-cited figure is a requirement of about 22–25 mm of displacement at 2–7 N per actuator (Tadesse & Priya), and the original context of that figure is not confirmed. Robot faces usually report actuator torque, not skin force.

### Cited Findings
- **Human mouth-corner (commissure) stroke:** 3D scans of 100 subjects at 4 graded smile intensities. Average commissure displacement was about 9 mm at the weakest smile and about 16 mm at the strongest. Cheek displacement was about 4.5–7.9 mm across the levels. — [PMC8973225](https://pmc.ncbi.nlm.nih.gov/articles/PMC8973225)
- **Left/right asymmetry:** The left mouth corner moves significantly more than the right in a posed smile (P < .01) — [ProQuest 3D study](https://www.proquest.com/docview/2756723914). Another study (n=30, ages 13–25) found left/right commissure differences under 1 mm, not significant — [Angle Orthodontist](https://angle-orthodontist.kglmeridian.com/view/journals/angl/87/1/article-p96.xml)
- **Age effect:** Oral landmark displacement during smiling decreases with age. Reference values exist for rest, maximum closed smile, and pout, in mm and as a ratio of mouth width. — [cas.cz record 36171175](https://katalog.lib.cas.cz/KNAV/EdsRecord/cmedm,36171175)
- **Actuator requirement for a face (most-cited number):** A Tadesse/Priya abstract says existing technology cannot deliver "high displacement and force (22-25 mm and force 2-7 N)" within the space limits of a skull. The search snippet does not make clear whether this is their own measurement or a cited benchmark. — [UMN: Graphical Facial Expression Analysis and Design Method](https://experts.umn.edu/en/publications/graphical-facial-expression-analysis-and-design-method-an-approac/); [PSU record](https://pure.psu.edu/en/publications/graphical-facial-expression-analysis-and-design-method-an-approac/)
- **Tadesse/Priya method:** Skin is deformed by tension in anchoring wires between "origin" and "sinking" points chosen per action unit. A rotary-actuator paper relates control-point deformation to actuator parameters, skin elasticity, and actuator angle. — [PSU: sinking/terminating points](https://pure.psu.edu/en/publications/determination-of-the-sinking-and-terminating-points-of-action-uni/); [PSU: rotary actuator + piezo sensors](https://pure.psu.edu/en/publications/humanoid-face-utilizing-rotary-actuator-and-piezoelectric-sensors/)
- **Morpheus (arXiv 2507.16645, July 2025), robot-side numbers:** Face servos are GUOHUA 9g A0090 micros, 4.6 kg·cm blocking torque. Neck servos are TD-8035MG, 35 kg·cm. Skin is A00-30 platinum silicone; tested thicknesses were 2, 2.5, 4, and 5 mm. 4 mm was chosen for tendon regions and the eye area was thinned to 2 mm. 2–2.5 mm skin localized the deformation around the anchor, and 5 mm was too stiff to deform visibly. No stroke or force in physical units is reported. Servos are updated at 50 Hz. — [arXiv HTML 2507.16645](https://arxiv.org/html/2507.16645)
- **Morpheus measured landmark motion:** Adding tendons raised cheek landmark displacement from 0.95 mm (rigid only) to 2.10 mm. The nose went from 0.26 to 1.18 mm. Expression recognition accuracy went from 64.5% to 80%. — [arXiv HTML 2507.16645](https://arxiv.org/html/2507.16645)
- **Affetto (Osaka, 2018):** Displacement of 116 facial surface points was measured against actuator input. Skin thickness, curvature, and elasticity vary across the face, and skin-to-shell friction causes hysteresis. The response is modeled with hysteretic sigmoid functions. Displacement is reported, not force. — [Frontiers frobt.2018.00119](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- **Skin material lowers force:** Hanson claims Frubber needs about 1/10 the elongation force and 1/13 the compression force of an equivalent solid elastomer. The Einstein head runs its full expression range on about 10 W at 6 V. These are company claims. — [Design News](https://www.designnews.com/robotics/humanoid-robots-put-best-faces-forward)
- **Skin strain measured, not force:** A 19-DoF FACS-based head transmits motion through rigid linkages and snap-button skin anchors. It measured strain with graphene sensors on both a human face and the silicone skin. — [MDPI Biomimetics 9(3):122 / PMC10967709](https://pmc.ncbi.nlm.nih.gov/articles/PMC10967709)

### Inferences
- (Inference) The 2–7 N / 22–25 mm requirement and the 9–16 mm human commissure stroke are consistent. Actuators need about 15–25 mm of stroke at the anchor, because skin stretch absorbs some of the input before the visible landmark moves.
- (Inference) A 9g servo with 1.5–4.6 kg·cm torque on a 10 mm horn gives roughly 15–45 N at the horn tip. That is well above 2–7 N, so torque is not the limiting factor for a DIY face. Friction, stroke, and noise are.
- (Inference) The choice of skin (softness and thickness) changes the required force more than the choice of actuator does. 4 mm Shore 00-30 silicone is a sourced starting point.

### Gaps
- I found no paper giving newtons per facial region (brow, lip, eyelid, jaw) for silicone skin. The Tadesse PDF (UTD repository) redirected and could not be read.
- I found no per-region human stroke figures in mm for the brow, upper lip, or jaw beyond the smile data. Jaw opening range was not searched.

## Q2. How do tendon designs route cables (Bowden tubes, pulleys), and where do the servos sit? What about friction and backlash?

### Takeaway
Pros and makers route Spectra/braided line or steel cable through PTFE-lined or flexible housing, from servos placed in the skull/servo tray or off-board. Bends add friction. Sourced numbers for friction and backlash do not exist; this is bench-tuning territory.

### Cited Findings
- **Stan Winston Studio (Charlotte's Web, film):** Credits list "servo and Spectra line pull-pull facial movements". — [digital.wpi.edu document](https://digital.wpi.edu/downloads/br86b662g?locale=en) (credit-level detail only)
- **Stan Winston School webcourse "How to Build an Animatronic Head":** Part 3 mounts eyebrow and jaw servos on a common servo tray. Part 4 covers attaching the jaw, running lip cables, wiring lip servos, and gluing test skin. — [Part 4](https://forums.stanwinstonschool.com/discussion/3347/now-on-demand-how-to-build-an-animatronic-head-part-4); [Part 3](https://forums.stanwinstonschool.com/discussion/3241/now-on-demand-how-to-build-an-animatronic-head-part-3)
- **Housing choices:** Teflon tube works well; bike Bowden housing is popular but stiff; model-airplane cable is lighter. — [Stan Winston forum: pulleys/cables](https://forums.stanwinstonschool.com/discussion/comment/14609); [forum comment 12475](https://forums.stanwinstonschool.com/discussion/comment/12475)
- **Swaged steel cable with Teflon-lined conduit** is sold as smoother and quieter (vendor claim). — [Animal Makers](https://www.animalmakers.com/props/p/0625-inch-swaged-steel-cable-and-conduit)
- **Friction failure example:** An all-3D-printed cable guide caused too much friction and failed after about half an hour. Switching to a silicone-tube sheath fixed it. — [Adafruit servo animatronic tail](https://learn.adafruit.com/servo-animatronic-tail.md?view=all)
- **Backlash fix example:** Light moving mass plus a hook-and-loop friction pad reduced wiggle. — [Droid-style animatronics (Instructables mirror)](https://structables.lunar.icu/Droid-Style-RC-Animatronics-Using-Bottango-and-ESP)
- **Skin anchoring:** Skin edges are clamped, with glue plus a short shoulder screw cast into the silicone that "pops into the mechanism like a button" at high-stress points. Magnets are also used for attachment. — [Arduino blog 2024-12-09](https://blog.arduino.cc/2024/12/09/this-frighteningly-realistic-animatronic-head-features-expressive-silicone-skin/)
- **Tendon trade-offs (Morpheus):** Tendons are "highly flexible and take up little space", which suits the cheek and nose. Rigid drives give "greater reliability, load-bearing capacity, and well-defined trajectories". — [arXiv HTML 2507.16645](https://arxiv.org/html/2507.16645)
- **Hysteresis from skin-to-skull friction** is a measured problem in Affetto. — [Frontiers frobt.2018.00119](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- **Jaw-to-lip coupling:** In the Planet of the Apes test makeups, jaw motion was transferred to the lips through hidden internal attachment points. A cable from the jaw drives the upper lip. — [Stan Winston forum comment 7480](https://forums.stanwinstonschool.com/discussion/comment/7480)

### Inferences
- (Inference) The standard DIY layout is servos in the back of the skull or neck base, with short PTFE-lined Bowden runs to anchors and as few bends as possible. Open-loop servos plus cable stretch and housing compression lose a few mm of stroke, so calibrate each channel.
- (Inference) Pull-pull (two lines per servo) cancels slack and gives two directions from one servo. This is the reason for the Winston credit wording.

### Gaps
- I found no measured friction coefficient or backlash in mm for facial Bowden runs.

## Q3. Push vs pull: which facial motions need pushing?

### Takeaway
A tendon can only pull. Robots that need pushing or a defined path (mouth corners, lips, jaw, eyelids) use rigid linkages or magnets. Recent hybrids put tendons on the cheek and nose and rigid drives on the eyes and mouth.

### Cited Findings
- **Morpheus hybrid layout:** Rigid linkages drive the eyebrows (4), eyes (6), mouth (16), and neck (3). The mouth uses a planar five-bar mechanism for the corners and a rack-and-pinion for lateral jaw translation. Strings drive the nose and cheek (4). The paper's own actuator counts are inconsistent (33 total vs 26 expression motors). — [arXiv HTML 2507.16645](https://arxiv.org/html/2507.16645)
- **Einstein head (Hanson):** About half of its 33 servos are bidirectional, to mimic facial muscles that work in opposing pairs. — [Design News](https://www.designnews.com/robotics/humanoid-robots-put-best-faces-forward)
- **Columbia Emo:** Magnets attached directly to the skin deform it; reports mention about 30 magnets and 26 actuators, plus passive joints and linkages. Sources disagree on the motor breakdown (23 face + 3 neck vs 24 motors). The 2026 lip-sync version also has 26 motors under the silicone skin. — [Columbia Tech Ventures](https://inventions.techventures.columbia.edu/technologies/humanoid-robot-capable-of--CU24301); [Interesting Engineering](https://interestingengineering.com/innovation/synced-smiles-next-gen-facial-robot-masters-human-mimicry); [Gizmodo](https://gizmodo.com/researchers-develop-horrifying-face-mimicking-robot-1851398809); [New Atlas (lip-sync)](https://newatlas.com/robotics/lip-syncing-robot/); [Tomorrow's World Today](https://tomorrowsworldtoday.com/?p=31663)

### Inferences
- (Inference) Motions that need push or bidirectional drive: lip pout and protrusion, the upper lip rolling out, the cheek raise (pushing tissue up and out), the lower lip, the jaw (gravity-assisted, but closing needs force), and eyelids (which slide over the eye on a defined arc). Pull-only motions that suit tendons: mouth corner pulled back and up (zygomaticus), mouth corner pulled down, brow raise and furrow, nose wrinkle, squint.
- (Inference) Magnets give pull and push through the skin with an easy-to-remove skin. This is attractive for DIY skin replacement.

### Gaps
- I found no source that lists push vs pull per action unit explicitly; the list above is my inference.

## Q4. Noise and speed: how to reduce servo noise, and what blink speed is needed?

### Takeaway
A human blink closes in about 50–130 ms, often quoted as 75–100 ms. A whole blink takes about 100–400 ms. A 9g servo at about 0.1 s/60° can make the closing phase only if the eyelid stroke is about 60° or less. Measured noise is about 45–50 dB for quiet 9g servos and 50–60 dB for MG90S-class servos. Butyl damping felt cut neck-servo noise by about 20 dB.

### Cited Findings
- **Blink timing:** A full blink lasts 250–450 ms, with the visual "blackout" from the lid lasting 40–200 ms. The closing phase is about twice as fast as opening, about 75–100 ms. — [Frontiers Syst. Neurosci. 2023 review, fnsys.2023.1242654](https://www.frontiersin.org/articles/10.3389/fnsys.2023.1242654)
- **Other blink figures:** 100–150 ms (UCL) and 100–400 ms (Harvard BioNumbers), via Wikipedia summaries — [Blinking (wiki mirror)](https://ipfs.ssi.eecc.de/ipns/en.wikipedia-on-ipfs.org/wiki/Blinking). Peak velocity rises linearly with blink amplitude — [PMC4043155](https://pmc.ncbi.nlm.nih.gov/articles/PMC4043155)
- **Servo noise (Morpheus):** GUOHUA 9g servos run at 45–50 dB, versus 50–60 dB for alternatives such as MG90S. 2 mm butyl-rubber damping felt cut TD-8035MG noise by 20 dB. Proposed fixes are lubricating gears, a higher PWM frequency, or brushless servos. — [arXiv HTML 2507.16645](https://arxiv.org/html/2507.16645)
- **SMA chosen for silence:** The Tsukuba "robot mask" used SMA because facial expressions are silent. Its response was slow when cooling; keeping some wires cool let the slider reverse direction quickly. — [Inderscience 45254](https://www.inderscience.com/filter.php?aid=45254); [IPN 2016 silent SMA actuators](https://rcs.cic.ipn.mx/2016_123/Design%20of%20Silent%20Actuators%20using%20Shape%20Memory%20Alloy.pdf)
- **Expression timing goal:** Emo predicts an upcoming smile about 839–840 ms before it happens, so smile onset is on the order of hundreds of ms. — [PopSci](https://www.popsci.com/technology/emo-smile-robot-head/)

### Inferences
- (Inference) For a blink, use a light eyelid on a direct servo horn with less than 60° of travel and no Bowden run, or 6 V supply (MG90S about 0.08 s/60°). Linear actuators such as the PQ12 at about 10–28 mm/s are far too slow for blinks (a 10 mm lid stroke would take 0.4 s or more).
- (Inference) Smiles and brow motions take hundreds of ms, so slower actuators (PQ12, SMA heating) are acceptable for them but not for blinks or speech lip-sync.

### Gaps
- I did not find a peak eyelid velocity in deg/s from PMC4043155; the fetch was not done.
- I found no decibel data for linear micro actuators.

## Q5. Jaw and lip mechanisms in animatronics (film industry practice)

### Takeaway
Film practice is servo trays in the skull, a mechanical jaw on a pivot, and lips driven by cables or pull-pull Spectra line with hidden anchors. Jaw motion is often coupled into the lips. Robotics papers use five-bar mouth-corner linkages and rack-and-pinion jaw translation.

### Cited Findings
- **Stan Winston School:** Mechanical jaw plus servo-driven eyebrows on a servo tray (Part 3). Lip cables and lip servos, jaw attachment, and glued test skin (Part 4). — [Part 3](https://forums.stanwinstonschool.com/discussion/3241/now-on-demand-how-to-build-an-animatronic-head-part-3); [Part 4](https://forums.stanwinstonschool.com/discussion/3347/now-on-demand-how-to-build-an-animatronic-head-part-4)
- **Winston Studio production:** Servo plus Spectra line pull-pull facial movements. — [digital.wpi.edu](https://digital.wpi.edu/downloads/br86b662g?locale=en)
- **Jaw-driven lips with hidden internal anchors** (Planet of the Apes tests). — [Stan Winston forum comment 7480](https://forums.stanwinstonschool.com/discussion/comment/7480)
- **Robotics:** A five-bar mechanism for the mouth corners and a rack-and-pinion for lateral jaw translation (Morpheus). — [arXiv HTML 2507.16645](https://arxiv.org/html/2507.16645)
- **Lip-sync robot mouth:** A typewriter-inspired lip mechanism (Hackaday). — [Hackaday lip-sync tag](https://hackaday.com/tag/lip-sync)

### Inferences
- (Inference) For DIY builds, a rigid jaw on a standard-size servo plus 4–6 lip and corner channels (five-bar or push rods) covers speech. Tendons can then add cheek and nose detail.

### Gaps
- I found no Disney Research face-actuation paper in this search pass. Disney's "physical face cloning" work was not fetched.

## Q6. Actuator comparison and small servo options with specs

### Takeaway
For a DIY build, 9g servos (rigid push rods plus some tendons) are the practical choice: cheap, fast (0.08–0.12 s/60°), and with plenty of force. Their weak points are noise (45–60 dB) and clone quality. Linear micro actuators are strong but slow. Pneumatics are silent at the face but need a compressor and valves. SMA is silent and tiny but slow and hot. DEA and PVC gel are research-grade.

### Cited Findings: servos and linear actuators
- **SG90:** 0.12 s/60° at 4.8 V; 1.2–1.4 kg·cm stall; 4.8–6 V — [Electrodragon datasheet](https://w2.electrodragon.com/Board-dat/SCU/SCU1030-DAT/SCU1030-DAT.md)
- **MG90S:** 0.1 s/60° at 4.8 V and 0.08 s/60° at 6 V; 1.8 kg·cm at 4.8 V and 2.2 kg·cm at 6 V — [Components101](https://components101.com/motors/mg90s-metal-gear-servo-motor); [Smart-Prototyping](https://www.smart-prototyping.com/MG90S-9g-metal-gear-digital-servo.html?tag=Sensor). Other listings give 0.11/0.09 s and 2.2/2.6 kg·cm, and warn that clones miss specs — [Kpower](https://www.kpower.com/insight_servo/2437.html)
- **GUOHUA 9g A0090:** 4.6 kg·cm blocking torque, 45–50 dB (used in Morpheus) — [arXiv HTML 2507.16645](https://arxiv.org/html/2507.16645)
- **Actuonix PQ12 (20 mm stroke, 6/12 V), Rev D 2019 datasheet:** the 30:1 / 63:1 / 100:1 gearings peak at 15 N @ 15 mm/s, 30 N @ 8 mm/s, and 40 N @ 6 mm/s. No-load speeds are 28 / 15 / 10 mm/s. An older revision lists 9 / 24 / 35 N max lifted force and 25 / 12 / 9 mm/s. — [RobotShop PQ12 datasheet](https://cdn.robotshop.com/media/f/fir/rb-fir-42/pdf/actuonix-pq12-datasheet.pdf); [older PQ12 datasheet](https://bionico.org/wp-content/uploads/2014/07/pq12_datasheet.pdf)
- **Actuonix L12 (10 / 30 / 50 / 100 mm stroke):** 50:1 / 100:1 / 210:1 gearings peak at 17 N @ 14 mm/s, 31 N @ 7 mm/s, and 62 N @ 3.2 mm/s. No-load speeds are 25 / 13 / 6.5 mm/s. Max lifted force is 22 / 42 / 80 N. — [ChipDip-hosted datasheet](https://static.chipdip.ru/lib/707/DOC022707651.pdf) (third-party copy; verify against the current official datasheet)

### Cited Findings: other actuator families
- **Pneumatic cylinders and rotary vanes (Affetto):** 22 DoF face, 16 DoF used for the skin, potentiometer feedback, pressure control valves, air through flexible tubes. — [Frontiers frobt.2018.00119](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- **McKibben / cylinders / stepping motors in skin heads (SAYA etc.):** These are used for expressions. McKibben contraction is low: 30–35% (Virginia Tech), and Festo DMSP lists 25% maximum. Higher contraction needs larger radial expansion. — [PMC10967709](https://pmc.ncbi.nlm.nih.gov/articles/PMC10967709); [McKibben review (typeset)](https://typeset.io/pdf/mckibben-artificial-muscles-pneumatic-actuators-with-758dwks24q.pdf); [USPTO 11788562](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11788562)
- **Soft pneumatic chambers for expression (UW–Madison 2024 preprint):** Inflated elastomer chambers, framed as a new design space beyond humanlike faces. — [arXiv 2401.06262](https://arxiv.org/html/2401.06262v1). **Fluidic texture skin** (Cornell 2018) — [Cornell news](https://www.news.cornell.edu/stories/2018/07/robot-prototype-will-let-you-feel-how-its-feeling)
- **SMA:** University of Tokyo (2001) replaced pneumatics with SMA and produced 6 basic expressions — [CiNii](https://cir.nii.ac.jp/crid/1871428067742702208). A Virginia Tech 12-DoF baby head used BioMetal and Flexinol SMA — [PSU](https://pure.psu.edu/en/publications/twelve-degree-of-freedom-baby-humanoid-head-using-shape-memory-al/). SMA needs current limiting and is slow to cool — [IPN 2016](https://rcs.cic.ipn.mx/2016_123/Design%20of%20Silent%20Actuators%20using%20Shape%20Memory%20Alloy.pdf)
- **Dielectric elastomer (DEA):** Kwak et al. 2005 built a face robot with 7 DEA modules (eye, eyelid, eyebrow, jaw) and 6 expressions — [SKKU](https://pure.skku.edu/en/publications/a-face-robot-actuated-with-artificial-muscle-based-on-dielectric-/). Embedded fibers help avoid electromechanical instability (SPIE 2016) — [SPIE 9798](https://opticalengineering.spiedigitallibrary.org/conference-proceedings-of-spie/9798/97981W/Dielectric-elastomer-actuators-for-facial-expression/10.1117/12.2218838.full). A 4D-printed DEA face moved lips and pupils (UT Austin 2015) — [UT PDF](https://utw10945.utweb.utexas.edu/sites/default/files/2015/2015-123-Cai.pdf)
- **PVC gel actuators:** A multilayer PVC-gel face robot weighs 754 g and shows smooth expressions (publication year unverified) — [ZJUT-hosted PDF](https://homepage.zjut.edu.cn/_upload/article/files/63/34/677f17e04428b946f146cab5706d/30e960d6-b357-400b-b5a1-daea38bb8f85.pdf)
- **Piezo / ultrasonic motors:** The Albert HUBO face used ultrasonic motors with piezo sensing in silicone skin — [PSU](https://pure.psu.edu/en/publications/piezoelectric-actuation-and-sensing-for-facial-robotics/)
- **Magnets:** Emo uses direct-attached magnets to deform a replaceable skin — [Columbia Tech Ventures](https://inventions.techventures.columbia.edu/technologies/humanoid-robot-capable-of--CU24301)

### Inferences: comparison table (my synthesis; ratings are qualitative and estimated)

| Actuator | Force | Stroke | Speed | Size | Noise | Heat | Control | Cost | DIY fit |
|---|---|---|---|---|---|---|---|---|---|
| 9g servo + rigid push rod/linkage | about 15–45 N at a 10 mm horn (calculated) | about 10–20 mm (horn arc) | 0.08–0.12 s/60° (datasheet) | 23×12×29 mm class | 45–60 dB (measured, Morpheus) | low | position, open loop, easy | about US$2–5 (estimate) | best; push and pull |
| 9g servo + tendon/Bowden | same as above minus friction | long, routable | fast, with cable stretch lag | servo off-face, thin line | same; servo can be moved away | low | pull only; slack and hysteresis | lowest | good for cheek, nose, brow |
| Linear micro (PQ12/L12) | 15–80 N (datasheet) | 20 mm (PQ12), 10–100 mm (L12) | 3–28 mm/s, too slow for blinks | PQ12 small; L12 longer | gear whine (no data found) | low | position (-P/-R versions) | about US$70+ (estimate, not sourced) | OK for slow motions only |
| Pneumatic cylinder / vane | high | cylinder stroke | fast | small at the face, large valve bank | silent at face, compressor noisy | none | hard (pressure + potentiometer loop) | valves expensive | poor for DIY |
| McKibben PAM | high for its size | 25–35% of length | fast | long tube, bulges radially | as pneumatic | none | nonlinear | cheap muscle, costly valves | poor in a skull |
| Soft pneumatic in skin | low–medium | mm-scale bulge | medium | in the skin | silent at face | none | open loop, poor precision | cheap to cast | experimental |
| SMA wire (Flexinol) | high per gram | about 3–5% of wire length (common figure, not sourced here) | heating fast, cooling slow | tiny | silent | hot, needs current limit | hard (hysteresis) | cheap | niche (silent slow motions) |
| DEA | low | medium | fast | thin film | silent | low | kV drive, instability | high | research only |
| Magnets (Emo-style) | anchor + coupling | as the driver | as the driver | small | as the driver | none | as the driver | cheap | great for removable skin |

- (Inference, recommendation) DIY baseline: quiet 9g servos (lubricated, foam/butyl-damped mounts) with rigid linkages for the jaw, mouth corners, lips, and eyelids, plus tendons in PTFE tubes for the cheeks, nose, and brows. Use 4 mm Shore 00-30 skin with magnet or button anchors. This mirrors Morpheus and Emo.

### Gaps
- I found no sourced price for Actuonix parts or servos. The SMA strain percentage is a commonly known figure but was not verified in this pass.
- I found no noise figure for linear actuators or pneumatic valve banks.
- I found no Disney Research or Engineered Arts (Ameca) actuator details; they were not searched in this pass. Ameca is reported to use electric actuators, but this is unverified.
