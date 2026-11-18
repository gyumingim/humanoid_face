# Realistic Robot Eyes and DIY Animatronic Face Projects (researched 2026-11-16)

Scope: (A) eye mechanisms, eyelids, realistic eyeballs, eye cameras, saccade and blink numbers; (B) DIY heads with silicone skin, a starter bill of materials for a mouth and jaw prototype, power pitfalls.
Note on method: several primary pages (Will Cogley's Notion pages, Instructables bodies, Engineered Arts docs, Columbia news, MDPI HTML) returned empty pages or 403 errors to the fetch tool. Claims that rest only on search-engine summaries are marked "(search summary)".

## What are the most-referenced open-source eye mechanisms and their servo counts?

### Takeaway
The open-source eye mechanism makers cite most is Will Cogley's EyeMech family (now v3.1). It uses 6 micro servos (SG90 or MG90S): 2 move the eyeballs (left/right and up/down) and 4 move the eyelids. The InMoov head uses the same pattern: 2 servos aim the eyes and separate servos drive the upper and lower lids. Research and commercial eyes use the same degrees of freedom (DOF) but much faster actuators, plus a camera inside the eye.

### Cited Findings
- Cogley's EyeMech 3.1 page recommends **six micro servos**. The SG90 is cheap but weak and slow. The MG90S is the middle option for cost and power. Clone servos have slightly different sizes, so print the servo-mount block first to check the fit (search summary) — [EyeMech 3.1 (Notion)](https://willcogley.notion.site/EyeMech-3-1-1af24779b64d80b19edfdd795d4b90e5)
- His simpler eye tutorial uses 5 SG90 servos. Another version drives 6 servos from a 16-channel servo driver board (search summary) — [Make: simple animatronic eyes](https://makezine.com/projects/simple-animatronic-eyes/); [Instructables: Animatronic Eye Mechanism](https://www.instructables.com/Animatronic-Eye-Mechanism)
- Cogley sells a dedicated controller, the "EyeMech Board β1.2". It is built on an RP2040 and its preorder price was GBP 18. Calibration: put the board in "Hold" mode so every servo sits at neutral, then fit the servo horns with the eyes looking straight ahead (search summary) — [EyeMech 3.1 (Notion)](https://willcogley.notion.site/EyeMech-3-1-1af24779b64d80b19edfdd795d4b90e5)
- Another 3D-printed Instructables eye also uses 6 servos: 2 move the eyeballs on the X and Y axes and 4 move the eyelids. Its author says the servos' angle limits restrict how far the mechanism can move (search summary) — [Instructables: DIY Compact 3D Printed Animatronic Eye Mechanism](https://www.instructables.com/DIY-Compact-3D-Printed-Animatronic-Eye-Mechanism)
- A US patent describes mechanical eyeballs that rotate on two axes and can be driven by an eye-tracking system. It notes that push-rod systems take up a lot of space, which makes them impractical for a realistic animatronic eye — [US11376733B2](https://patents.google.com/patent/US11376733)
- InMoov Head i2 (Make:, 2025-07-28): 2 servos aim the eyes (left/right and up/down), separate servos drive the upper and lower lids, and the head can blink. The whole head has more than 17 servos — [Make: Skin Deep – InMoov](https://makezine.com/article/technology/robotics/skin-deep-evolving-inmoovs-facial-expressions-with-ai)
- Research reference (Sensors 2022, MARKO robot): a 9-DOF eye system. The eyeballs have 3 DOF (pitch and yaw on spherical motion about the eye centre, roll ignored), the eyelids 4 DOF (upper and lower on each eye), and the eyebrows 2 DOF — [PMC9024502](https://pmc.ncbi.nlm.nih.gov/articles/PMC9024502)
- Engineered Arts (Ameca and Mesmer robots): the "Eye Module v4" docs say each eye has 4 DOF and each eyeball holds an 8 MP camera. The page body could not be fetched, so this is a search summary — [EA Eye Module v4](https://docs.engineeredarts.co.uk/guide/reference/hardware/eye_module_v4); [EA Ameca docs](https://docs.engineeredarts.co.uk/user/ameca)
- Columbia's "Emo" (Science Robotics, Hu & Lipson, about April 2024) has 26 actuators under soft silicone skin held on by magnets, and a high-resolution camera inside the pupil of each eye for eye contact — [EurekAlert release](https://www.eurekalert.org/news-releases/1039361); [Columbia Engineering](https://www.engineering.columbia.edu/about/news/robot-can-you-say-cheese)
- Ameca's camera layout is reported inconsistently. Secondary sites say one camera per eye plus a chest camera; one aggregator lists RGB eye cameras plus depth camera, LiDAR and IMU. Prefer the EA docs — [Wikipedia: Ameca](https://wikipedia.com/wiki/Ameca_(robot))

### Inferences
- Standard hobby layout: 2 servos for gaze (both eyes linked, aimed together) and 4 for the lids (each lid separate) = **6 servos**. You can cut it to 4 by linking the left and right lids (2 lid servos). Then you lose winks and uneven expressions.
- A camera in the pupil (Emo, Ameca) is what makes real eye contact possible. In a DIY build you could fit a tiny board camera behind a drilled pupil, but the cable must flex with 2-axis motion. No DIY source documenting this was verified.

### Gaps
- Nilheim Mechatronics' own pages could not be fetched. The only mention found was a Parallax forum post recommending Nilheim's UK eye mechanisms ([Parallax forum](https://forums.parallax.com/discussion/comment/1547022)). Nilheim's product specs, and whether Nilheim is Will Cogley's earlier brand name, are **unverified**.
- Exact EyeMech 3.1 linkage geometry, servo ranges, and the current EyeMech Board price are not confirmed (the Notion page body did not load).

## Eyelid design for natural blink; how skin eyelids vs hard eyelids compare.

### Takeaway
Human blinks take about 0.2–0.33 s, and closing is much faster than opening (about 110 ms to close, 300 ms to open). The robot should blink every 2–5 s at irregular intervals, with some double blinks. Hard shell lids that rotate about the eye centre (RSSR linkage or a direct servo) are reliable. Thin silicone skin lids look more real but are hard to attach (InMoov glues them) and add drag.

### Cited Findings
- Human blink lengths: reflex about 205 ± 18 ms, voluntary about 275 ± 37 ms, spontaneous about 334 ± 67 ms. The MARKO design targets a blink of 0.25 s or less — [PMC9024502](https://pmc.ncbi.nlm.nih.gov/articles/PMC9024502)
- MARKO lid design: each lid is a spherical shell centred on the eyeball centre, driven by a spatial RSSR four-bar linkage (two revolute and two spherical joints). The linkage was optimised so the transmission index stays at or above 0.5 (achieved 0.62–0.98). The motion is close to linear (5.86% nonlinearity upper, 4.94% lower). Design speeds: upper lid 727.9°/s over 50°, lower lid 353.4°/s over 25° — [PMC9024502](https://pmc.ncbi.nlm.nih.gov/articles/PMC9024502)
- iCub blink model (Lehmann et al., 2016), from Doughty (2001) human data: **closing 111 ± 31 ms, closed 20 ± 5 ms, opening 300 ± 123 ms**. Rate 23.3 blinks/min, interval 2.3 ± 2.0 s, 85% single and 15% double blinks. iCub's upper and lower lids move together, so copying human timing exactly closed the eye too fast and looked "hectic" in a pilot study. They slowed it down — [iCub blinking (Roncone)](https://alessandro.ronc.one/research/2016/11/02/iCubBlinking/)
- A study of humanoid guide robots, cited in Ichino (2024), found the most preferred pattern was a 1-second blink every 3 s (search summary) — [Ichino 2024 (Waseda)](https://ichino.w.waseda.jp/papers/Ichino%20-%202024%20-%20How%20Different%20Blink%20Patterns%20of%20Pet%20Robots%20Evoke%20Feelings%20of%20Affection%20in%20People.pdf)
- People often blink when they turn their head. This is a cue worth copying when the head and gaze move together (search summary) — [NII repository paper](https://sucra.repo.nii.ac.jp/record/13803/files/A3000403.pdf)
- Skin lids in practice: InMoov Head i2 glues its eyelids to the silicone skin "because they're so thin" and holds the rest of the skin on with Velcro and magnets. Gael Langevin calls the silicone skin the hardest part of the build — [Make: Skin Deep – InMoov](https://makezine.com/article/technology/robotics/skin-deep-evolving-inmoovs-facial-expressions-with-ai)
- Sensors 2022 stresses that blinking and the speed of eyeball and eyelid motion are key to robot motion looking natural — [MDPI Sensors 22(8):3060](https://doi.org/10.3390/s22083060)

### Inferences
- A 50° upper-lid stroke in about 110 ms needs roughly 450°/s at the lid. An SG90 is rated around 0.1 s per 60° unloaded (common datasheet figure, not verified here), which is about 600°/s. That is just enough without load, but skin drag will slow it. Prefer MG90S or faster servos, and keep lid shells light.
- Hard lids: repeatable, low friction, easy to replace, but a visible seam against the skin. Skin lids: realistic folds, but they need clearance, tear at the attachment points, and resist motion. A common compromise (inference, not directly sourced) is a hard lid shell under thin skin glued along the lid edge.

### Gaps
- No measured comparison of hard and skin lids (blink speed, wear life) was found.

## Realistic eyeballs and saccades/gaze

### Takeaway
Realistic eyeballs are acrylic (PMMA) or resin domes with a painted or printed iris under a clear gloss layer (the "wet look"). Human saccades reach about 400–800°/s, faster than hobby servos, so DIY eyes usually move in fast short jumps instead of matching that speed.

### Cited Findings
- Human eye speeds: saccade about 400–800°/s; smooth pursuit under 30°/s; vergence about 30–150°/s; vestibulo-ocular up to about 800°/s. MARKO design: horizontal saccade 899.5°/s over 90° in 0.2 s, vertical 769.1°/s over 75° — [PMC9024502](https://pmc.ncbi.nlm.nih.gov/articles/PMC9024502)
- PMMA acrylic has been the main prosthetic eye material since the 1940s — [PopSci: artificial eye history](https://www.popsci.com/health/artificial-eye-history/)
- Wet look: pour clear casting resin over the iris in a mold, or apply one to three coats of clear epoxy, then polish (search summary) — [Instructables: Ultra Realistic Eyes (3D printing + casting)](https://www.instructables.com/How-to-Make-Ultra-Realistic-Eyes-Using-3D-Printing); [Artificial Eye Clinic: fabricating](https://id3433.securedata.net/artificialeyeclinic/aecpages/fabricating.html)
- Iris options: ocularists hand-paint (about 6 h); some print a photo of a real iris on adhesive paper and embed it. PolyJet full-colour printing has produced realistic iris and sclera texture in a research ocular prosthesis — [PMC8864994](https://pmc.ncbi.nlm.nih.gov/articles/PMC8864994); [FacFox PolyJet ocular case](https://facfox.com/case/medical-case/polyjet-3d-printed-ocular-prosthesis-with-multi-color-resin/)
- Hobby tip: print the eye blanks at 0.2 mm layer height or finer so the dome comes out smooth before coating (search summary) — [Instructables: Ultra Realistic Eyes](https://www.instructables.com/How-to-Make-Ultra-Realistic-Eyes-Using-3D-Printing)
- Researchers have built a robotic eye with a dielectric elastomer actuator (DEA) pupil and a sculpted gelatin iris membrane, i.e. a pupil that changes size. This is research, not DIY (search summary) — [Hackster: realistic animatronic eyeballs](https://www.hackster.io/news/you-can-use-these-incredibly-realistic-animatronic-eyeballs-in-your-projects-96b20b8253a7)

### Inferences
- Gaze software for DIY: fast steps to new targets (saccades), small random micro-moves, a blink tied to large gaze shifts, and a slight lid follow (the upper lid tracks eye pitch). Only the blink numbers above are sourced. The rest is common animatronics practice, not verified here.

### Gaps
- No verified DIY build with a camera inside the eyeball and its cable routing was found.

## Which DIY projects focus on realistic silicone skin over a mechanical skull with mouth/jaw expression? What did they learn?

### Takeaway
Three projects stand out: Will Cogley's humanoid head (December 2024, 14 servos, magnetic skin panels, Arduino Mega with a custom shield), his earlier 9-servo mouth (2020), and InMoov Head i2 (2025, more than 17 servos, skin cast in a 3D-printed mold). Their shared lessons: build and test the mechanisms before the skin; skin attachment and clearance are the hard part; casting silicone wastes material and has cure problems; a toy-like look is easier than "real", because of the uncanny valley (the unease people feel at faces that look almost but not quite human).

### Cited Findings
- Cogley head (2024-12): 3D-printed skeleton, "a plethora of small servos", Arduino Mega 2560 with a custom shield PCB. Silicone skin attached with magnets. He exaggerated proportions and motions on purpose to sidestep the uncanny valley, but it still looks "somewhat too human". Only basic expressions are programmed so far — [Arduino Blog 2024-12-09](https://blog.arduino.cc/2024/12/09/this-frighteningly-realistic-animatronic-head-features-expressive-silicone-skin/)
- The same head per Circuit Digest (2024-12-03): **14 servos**, CAD in Onshape and Blender, modular skin on magnetic panels, lip sync, eyebrow raises, tongue. Lessons: a simpler assembly makes parts easier to replace, and skin casting caused material waste and curing problems. STL files and code release planned — [Circuit Digest](https://circuitdigest.com/news/fully-3d-printed-animatronic-head-with-lifelike-silicone-skin-built-by-youtuber-will-cogley)
- Cogley mouth (2020): **9 servos** move the jaw, mouth corners, lips and tongue. Each cheek assembly uses 2 servos with a linkage. Typed text is split into sounds in Python and sent to an Arduino, which forms the mouth shapes. Hackaday notes that servos and linkages can only approximate real lips — [Hackaday 2020-04-30](https://hackaday.com/2020/04/30/this-animatronic-mouth-mimics-speech-with-servos); [Arduino Blog 2020-04-21](https://blog.arduino.cc/2020/04/21/this-mouth-mechanism-is-controlled-by-your-typing); [Cogley Mouth Mechanism (Notion)](https://willcogley.notion.site/Mouth-Mechanism-3d2605cc99ff45a9b2994c1e3b8cd4a4)
- InMoov Head i2 (Make:, 2025-07-28): skin is poured between male and female halves of a 3D-printed mold, making a thin flexible mask. It is held on mostly by Velcro, with the eyelids glued and some magnets. The skin is deliberately white and toy-like, partly because Gael has seen makeup on realistic robot lips look bad. Head i2 dropped the moving jaw for lips and forehead motion, which shows that skin changes the design. Expressions are picked by ChatGPT or Ollama from text descriptions of each servo. Tutorial at inmoov.fr/headi2 — [Make: Skin Deep – InMoov](https://makezine.com/article/technology/robotics/skin-deep-evolving-inmoovs-facial-expressions-with-ai)
- Stan Winston School "How To Build An Animatronic Head" course and forum. Lessons: make a rigid outer mold (skin outside) and a rigid inner mold (skin inside). Build the mouth and eye mechanisms first, then the skull and skin. Trim and glue a test skin after the lip servos go in. Each mouth-corner attachment has a reachable area that must not hit other servos, and that area changes when the jaw opens. Leave clearance so the eyes, nose and mouth move freely. A servo tester is very useful for finding mouth poses — [SWS forum Part 1](https://forums.stanwinstonschool.com/discussion/3047/now-on-demand-how-to-build-an-animatronic-head-part-1); [SWS forum Part 4](https://forums.stanwinstonschool.com/discussion/3347/now-on-demand-how-to-build-an-animatronic-head-part-4); [SWS forum comment](https://forums.stanwinstonschool.com/discussion/comment/9467)
- Simple jaw pattern: one large servo fixed to the upper jaw, with its horn linked to the lower jaw (search summary) — [Instructables: Simple Animatronic Mouth (3D printing, Arduino, Python)](https://instructables.com/Simple-Animatronic-Mouth-Using-3D-Printing-Arduino)
- Columbia Emo: 26 actuators under silicone skin held by magnets for quick changes and maintenance. A self-modelling step learned the map from motor commands to facial expressions in a few hours — [EurekAlert](https://www.eurekalert.org/news-releases/1039361)
- A university report on an animatronic face exists but was not read in detail — [Animatronics Face Report (PDF)](https://pab47.github.io/reports/Animatronics_Face_Report.pdf)

### Inferences
- Magnets (Cogley, Emo) or Velcro (InMoov) beat glue for skin you will remove and service often. Glue only the thin edges (lids, lip line).
- Build order every source agrees on: mechanism → test with hard covers → test skin → final skin.

### Gaps
- No silicone recipes (Shore hardness, Dragon Skin vs Ecoflex, skin thickness) were verified. Ecoflex is mentioned only in passing on the SWS forum.
- Printables and Thingiverse realistic-face projects were not surveyed in this pass.

## A practical starter bill of materials for a mouth + jaw prototype (5-6 servos), with approximate prices.

### Takeaway
A mouth and jaw prototype with 6 servos costs roughly USD 60–110 (about KRW 85k–155k), not counting printer filament and silicone. Use one strong servo for the jaw and micro metal-gear servos for the lips and corners.

### Cited Findings (prices as found in 2026 listings)
- MG996R (jaw, about 11–13 kg·cm, metal gear): AUD 8.66 at Core Electronics. Lowest tracked price in India INR 359 (2026-05-12). Rated around 5 V with current up to about 2.5 A — [Core Electronics MG996R](https://core-electronics.com.au/mg996r-metal-gear-servo-11-kg-cm.html.md); [price-history.in](https://price-history.in/product/mg6r-digital-metal-gear-servo-motor-dEclrGSj)
- MG90S (lips and corners, 2.2 kg·cm): GBP 4.50–5.50 (Flyingtech); about PLN 2.95 in Poland (2026-04) — [Flyingtech MG90S](https://www.flyingtech.co.uk/product/mg90s-metal-gear-micro-servo-9g/); [elecena](https://elecena.pl/product/27059776/tower-pro-mg90s-metal-gears-180-range-of-motion-2-2kg-cm-jr-connector)
- PCA9685 16-channel servo driver (third-party board): 2-pack for USD 12.99 on Amazon (2026-02) — [Amazon listing tracker](https://sentinel.rocketium.com/products/amazon/B0DC2XSKF9)
- Budget SG90 and MG996R clones often have weaker gears, noisier pots and slightly less torque than spec — [Microcontrollerslab servo guide](https://microcontrollerslab.com/best-servo-motors-robotics-embedded-buying-guide/)
- Controller choices seen in the projects: Arduino Mega 2560 with a custom shield (Cogley head), RP2040 EyeMech Board at GBP 18 preorder (Cogley eyes) — [Arduino Blog](https://blog.arduino.cc/2024/12/09/this-frighteningly-realistic-animatronic-head-features-expressive-silicone-skin/); [EyeMech 3.1](https://willcogley.notion.site/EyeMech-3-1-1af24779b64d80b19edfdd795d4b90e5)

### Suggested BOM (inference; prices are estimates where not cited above, 1 USD ≈ 1,400 KRW assumed)
| Item | Qty | Approx. USD | Note |
|---|---|---|---|
| MG996R or similar (jaw) | 1 | 8–12 | cited above |
| MG90S (upper lip, lower lip, 2 corners, spare) | 5 | 20–30 | cited above |
| PCA9685 board | 1 | 6–7 | cited (half of a 2-pack) |
| Arduino Uno/Nano or ESP32 | 1 | 5–25 | estimate, not sourced |
| 5–6 V supply rated 5–10 A | 1 | 12–25 | estimate, not sourced |
| 1000 µF capacitor, wire, connectors, servo extensions | — | 5–10 | estimate |
| Servo tester | 1 | 3–5 | estimate; recommended on the SWS forum |
| Total | | ~60–110 (≈ KRW 85k–155k) | excludes PLA and silicone |

### Gaps
- Live Korean prices (Coupang, Devicemart) were not checked. The KRW figures are conversions only.
- No sourced price for a 5 V 10 A supply or Adafruit's PCA9685 board.

## Power and wiring pitfalls (servo current, brownouts), noise.

### Takeaway
Most "jitter" or "only some servos work" problems are supply sag, not the PCA9685 itself. Power the servos from a separate supply sized for stall current. Add a large capacitor (about 100 µF per servo, 470–1000 µF) at the board. Tie all grounds together. Never feed servos from the Arduino's 5 V pin.

### Cited Findings
- Adafruit: do not power servos from the Arduino's 5 V pin. If the supply dips when servos move, start with a capacitor of n × 100 µF (n = number of servos; e.g. 470 µF or more for 5 servos). There is no single magic value — [Adafruit PCA9685 guide](https://learn.adafruit.com/16-channel-pwm-servo-driver.md?view=all)
- Size the supply for the combined stall current. An MG996R can draw 2 A or more alone. Servos draw 2–5× their running current when stalling or reversing — [Microcontrollerslab driver guide](https://microcontrollerslab.com/?p=44693); [Industrial Monitor Direct: servo jitter](https://industrialmonitordirect.com/blogs/knowledgebase/fixing-servo-jitter-capacitor-selection-wire-gauge-power-supply-design)
- Problems that grow as servos are added point to the supply: noise or not enough current. A 5 V 4 A supply was exceeded and sagged — [DroneBot forum: servo frenzy](https://forum.dronebotworkshop.com/help-wanted/servo-frenzy/); [Reddit r/arduino (mirror)](https://pol1.lr.ggtyler.dev/r/arduino/comments/1en6d1h/servo_motors_jittering_with_a_new_power_supply); [Arduino forum: PCA9685 only powers 3 of 5](https://forum.arduino.cc/t/pca9685-connected-to-5-servos-only-powers-3/1216381.md)
- A lab supply can read 5 V while the servo sees under 3 V during a spike, because of wire resistance. Use thick, short wires. Share ground between the microcontroller, the PCA9685 and the servo supply. Put a 470–1000 µF capacitor (6.3 V or higher) close to the board — [Industrial Monitor Direct](https://industrialmonitordirect.com/blogs/knowledgebase/fixing-servo-jitter-capacitor-selection-wire-gauge-power-supply-design)
- Some cheap PCA9685 clones ship without the bulk capacitor; check whether its pads are populated (search summary) — [Adafruit shield datasheet (Mouser)](https://www.mouser.ie/datasheet/3/1348/1/adafruit_16_channel_pwm_slash_servo_shield.pdf)
- PCA9685 boards with SG90s have literally burned when wired wrong (thread title: "Blue smoke 'n Fire") — [V1E forum](https://forum.v1e.com/t/blue-smoke-n-fire-fun-with-i2c-16-channel-pca9685-servo-board-with-sg90/42481)
- Animatronics-specific power discussion — [SWS forum comment 14002](https://forums.stanwinstonschool.com/discussion/comment/14002)

### Inferences
- Typical build mistakes compiled from the sources above: servos powered from the logic board; supply sized for running current instead of stall; no bulk capacitor; no shared ground; servo horns fitted off neutral (Cogley's "Hold" calibration exists for this); clone servos that don't fit the printed mounts; skin added before the mechanism was tested; no clearance for the mouth corners when the jaw opens.
- Noise: hobby servos whine and buzz while holding position under skin tension, and analog-servo noise is distracting in a quiet room. Common fixes are digital or "quiet" servos, cutting the PWM signal when idle, and reducing constant skin pre-load. These are inferences; no measured noise source was found.

### Gaps
- No source with measured noise levels (dB) for SG90, MG90S or MG996R servos in a face was found.
