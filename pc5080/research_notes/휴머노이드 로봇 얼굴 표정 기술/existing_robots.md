# Existing realistic humanoid robot faces: actuators, skin, control (research notes, 2026-11-16)

Method note: I ran about 20 web searches and fetches. Several primary pages (Columbia Engineering, Engineered Arts docs) returned 403/404, so some numbers rest on reputable press (Science News, RIKEN release, Frontiers papers) or secondary aggregators. Every number is flagged as either primary-sourced or secondary/uncertain.

## Q1. Ameca (Engineered Arts, UK): face DOF, actuators, skin, Mesmer/Tritium

### Takeaway
Ameca is most often credited with **27 facial actuators** (out of about 61 motors in total). They are electric, and the face is a grey rubber skin about 1 mm thick. The counts come from secondary sources, because the Engineered Arts docs page could not be fetched.

### Cited Findings
- Several summaries put the face at 27 DOF/actuators and the whole robot at 61 motors. One outlier says 17. — [aiwiki Ameca](https://aiwiki.ai/wiki/engineered_arts_ameca); [xpert.digital](https://xpert.digital/en/the-humanoid-robot-ameca/); [robozaps review](https://blog.robozaps.com/b/ameca-review)
- A 2022 upgrade added 12 new face actuators, so counts from 2021–22 differ. — [TweakTown 2022](https://www.tweaktown.com/news/87983/ultra-realistic-robot-returns-with-even-more-abilities/)
- The grey rubber skin covers the face and hands and is reportedly made as thin as possible (about 1 mm). Source: secondary summaries of a WIRED "How This Humanoid Robot Was Made" video. — [lilys.ai notes on WIRED video](https://lilys.ai/en/notes/humanoid-robots-20260127/how-humanoid-robot-made)
- Mesmer is Engineered Arts' realistic line. It is built from 3D scans of real people to copy bone structure, skin texture and expressions. Ameca's expression hardware comes from Mesmer, but it is deliberately non-human-looking (grey, genderless). — [aiwiki Ameca](https://aiwiki.ai/wiki/engineered_arts_ameca); [Engineered Arts docs, Mesmer Full Size Gen2 (title only fetched)](https://docs.engineeredarts.co.uk/guide/reference/hardware/mesmer_full_size_gen2)

### Inferences
- Treat "27 face actuators" as the most likely current figure, not as a verified spec.
- The thin (about 1 mm) skin suggests Engineered Arts reduces actuator force by thinning the skin rather than switching to a foam-type material like Frubber.

### Gaps
- No primary spec sheet was retrieved. docs.engineeredarts.co.uk/user/ameca returned 404, and the Mesmer gen2 page rendered without content. I found no verified source for the actuator type (motor model or gearing) or the skin anchoring method.
- I could not verify Tritium (OS) or Virtual Robot (animation tool) details in this pass. They are known from training knowledge only.

## Q2. Hanson Robotics (Sophia, Einstein/Albert HUBO, earlier heads): Frubber and actuator count

### Takeaway
Frubber ("flesh rubber") is Hanson's patented spongy, porous elastomer. Face-motor counts for Sophia vary between sources: about 30, 32 DC gearmotors, or 34 servos, with 36 DOF quoted for head plus neck. No primary spec sheet confirms any of these.

### Cited Findings
- Frubber is a patented elastic, spongy elastomer used on Einstein 3 and Sophia. No patent number is given. — [Wikipedia: Frubber](https://en.wikipedia.org/wiki/Frubber)
- A related Hanson NSF STTR Phase I grant (FY2005) proposed "structured porosity elastomer manufacturing" combined with micro piezo actuators to actuate artificial skin. This is the likely origin of the porous-elastomer process, but it is not confirmed to be Frubber itself. — [NSF grant IIP-0539852](https://grantome.com/grant/NSF/IIP-0539852)
- Kurzweil's coverage describes Sophia's skin as "patented silicon", which conflicts with the elastomer/Frubber descriptions. — [KurzweilAI 2017](https://www.kurzweilai.net/sophia-by-hanson-robotics-2017)
- David Hanson (interview): 32 DC gearmotors emulate facial muscles, acting as "64 muscles". — [Automate.org: Servo motors give robots a human face](https://www.automate.org/motion-control/industry-insights/servo-motors-give-robots-human-face/anc)
- HardwareX 2020 comparison table: Sophia has 34 servo motors, Albert HUBO head 31 motors, and Professor Einstein 9 servos total, 5 of them for the face, with few expressions. — [PMC9041256 (HardwareX)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9041256)
- SingularityHub: "up to thirty motors" control Sophia's face. — [SingularityHub 2018](https://singularityhub.com/2018/02/18/what-roboticists-are-learning-from-the-first-generation-of-lifelike-humanoid-robots/)
- Wevolver: 83 DOF total, 36 in the head and neck (no source cited). — [Wevolver specs](https://www.wevolver.com/specs/sophia-a-realistic-humanoid-robot)
- Albert HUBO is cited at about 30 facial DOF, and the earlier prototype KBot at 24 facial servos. — [Mike Kalil blog](https://mikekalil.com/blog/hanson-robotics/)
- Behind the skin, the face structure is said to use acrylic, polycarbonate, carbon fiber and CNC aluminum (aggregator). — [robozaps Sophia](https://www.robozaps.com/products/sophia)
- The "62 expressions" claim comes mainly from promotional or secondary sources.

### Inferences
- Sophia has roughly 30–34 electric face actuators (servo or DC gearmotor) under a porous elastomer skin. The low-force skin is Hanson's key differentiator: it lets small servos deform the face.

### Gaps
- I found no Frubber patent number, recipe, or measured force-reduction figure. Commonly repeated claims that Frubber "needs much less force than solid silicone" were not verified with numbers.
- No primary actuator map for Sophia.

## Q3. Columbia Creative Machines Lab: Eva (2021) and Emo (2024, 2026)

### Takeaway
Emo has **26 actuators** (servo motors) under a replaceable silicone skin attached by magnets (about 30 per Gizmodo), with cameras in the eyes. It learned a self-model from random motor babbling and predicts a human smile about **839 ms** ahead. In 2026 it gained learned lip-sync. For Eva (2021), the cable-and-motor "muscle" approach and self-modeling are confirmed, but no verified actuator count was found.

### Cited Findings
- Emo paper: Hu et al., "Human-robot facial coexpression", *Science Robotics*, March 2024, DOI 10.1126/scirobotics.adi4724. — [ScienceDaily 2024-03-27](https://sciencedaily.com/releases/2024/03/240327154854.htm); [Science News](https://www.sciencenews.org/article/robot-predicts-smile-facial-expression)
- 26 actuators under a soft blue silicone face. Blue was chosen to avoid the uncanny valley. Cameras are in the eyes. — [Science News](https://www.sciencenews.org/article/robot-predicts-smile-facial-expression)
- Learning: (1) a few hours of random motor commands in front of a camera built a self-model (inverse model from actuator commands to face). (2) About 800 videos of human faces trained a model that predicts upcoming expressions. Emo predicts a smile 839 ms before it happens and was correct more than 70% of the time. — [Science News](https://www.sciencenews.org/article/robot-predicts-smile-facial-expression); [PopSci (840 ms)](https://www.popsci.com/technology/emo-smile-robot-head/)
- The silicone skin attaches with about 30 magnets and is swappable. — [Gizmodo](https://gizmodo.com/researchers-develop-horrifying-face-mimicking-robot-1851398809). The Columbia tech-transfer page also lists direct-attached magnets deforming a replaceable skin, plus soft lips, passive joints and linkages. — [Columbia Technology Ventures CU24301](https://inventions.techventures.columbia.edu/technologies/humanoid-robot-capable-of--CU24301)
- Conflict: a New Scientist repost says 23 motors. — [Substack repost](https://tuzarapost.substack.com/p/smiling-robot-face-is-made-from-living). Treat 26 as correct.
- 2024 limitations: no voice, unrealistic lips, and mouth motion mostly from the jaw. — [Science News](https://www.sciencenews.org/article/robot-predicts-smile-facial-expression)
- 2026 follow-up: Hu et al., "Learning realistic lip motions for humanoid face robots", *Science Robotics* 11(110), eadx3017, 14 Jan 2026. The hardware is servo motors, silicone skin, and linkages with magnetic connectors (26 motors). Training combined mirror self-observation with hours of YouTube speech and song video. Results cover 24 consonants and 16 vowels and generalize to 11 non-English languages. — [ScienceDaily 2026-01](https://sciencedaily.com/releases/2026/01/260116035308.htm); [Columbia: robot learns lip sync](https://www.engineering.columbia.edu/about/news/robot-learns-lip-sync); [paper PDF](https://www.creativemachineslab.com/uploads/6/9/3/4/69340277/lipsync_sciencerobotics.pdf)
- Eva (2021): Chen, Hu, Li, Cummings, Lipson, "Smile Like You Mean It: Driving Animatronic Robotic Face with Learned Models", ICRA (May 30, 2021). Blueprints were open-sourced in HardwareX (April 2021). Artificial "muscles" are cables and motors pulling on points of the face. Eva shows the six basic emotions. It learned from video of itself making random faces, and a second network maps the human face to its self-image. — [Columbia "The Robot Smiled Back"](https://www.engineering.columbia.edu/press-release/the-robot-smiled-back); [TechXplore 2021](https://techxplore.com/news/2021-05-robot.html)

### Inferences
- The lab's pipeline is: low-cost servos, magnet or linkage skin anchors so the skin is replaceable, then a self-model from motor babbling, then a learned human-to-robot retargeting or prediction model. This avoids hand-tuned FACS mapping.

### Gaps
- Eva's actuator count was not verified. The "25" figure in the brief is unconfirmed, and I found no source for it.
- I did not retrieve Emo's exact servo model or the per-region actuator layout. The full Science Robotics text would have it.

## Q4. Osaka/ATR Ishiguro lab: Geminoid HI, F, DK and Erica

### Takeaway
The Geminoids are pneumatic, with silicone skin and air actuators. Geminoid HI-1 has about 46–50 actuators in total, Geminoid F 12, and Erica 44 in total with 13 in the face. Counts vary by version and source.

### Cited Findings
- Geminoid HI-1 is given as 46 pneumatic actuators in one source and 50 in another. A HardwareX table lists HI-2 at 50 pneumatic. — [PopSci 2010](https://www.popsci.com/technology/article/2010-04/remotely-operated-geminoid-f-bot-realistically-mimics-facial-expressions-speech); [PMC9041256](https://pmc.ncbi.nlm.nih.gov/articles/PMC9041256)
- Geminoid F (2010) has 12 DOF/actuators, about a quarter of HI-1's hardware. — [PopSci 2010](https://www.popsci.com/technology/article/2010-04/remotely-operated-geminoid-f-bot-realistically-mimics-facial-expressions-speech)
- The Geminoids use compressed air and pneumatic rams instead of electric motors, chosen for more human-like motion. A control system maps tracked operator face data onto the pneumatic actuators. — [How It Works](https://www.howitworksdaily.com/meet-geminoid-f-the-human-impersonator/)
- Geminoid DK (twin of Henrik Scharfe, Aalborg): pneumatic, silicone face, 40 kg, about US$165,000. Actuator count is N/A in the table. — [PMC9041256](https://pmc.ncbi.nlm.nih.gov/articles/PMC9041256)
- Erica: 44 DOF total, 44 pneumatic actuators, 13 DOF in the face (aggregator). — [RobotsGuide Erica](https://robotsguide.com/robots/erica)
- Geminoid HI-6 departs from earlier models by using electric motors: 16 DOF, 12 in the head. — [Osaka IRL robot page](https://eng.irl.sys.es.osaka-u.ac.jp/robot)

### Inferences
- The lab is moving from pneumatics (smooth and quiet, but needing an external compressor) toward electric motors (HI-6).
- The face DOF counts (12–13 for F and Erica) are low compared with Ameca or Emo. Realism comes mostly from the skin and appearance rather than the number of DOF.

### Gaps
- No primary-source face-only DOF count for Geminoid HI-1, HI-4 or DK. The Springer book *Geminoid Studies* (2018) would have them.
- The Erica figures are from an aggregator only.

## Q5. RIKEN Nikola (2022): android child face

### Takeaway
Nikola is confirmed by RIKEN at **29 pneumatic facial actuators** plus 6 for the head and eyes, placed per FACS. Disgust was poorly recognized because the silicone skin cannot wrinkle the nose.

### Cited Findings
- 29 pneumatic actuators drive artificial muscles, and 6 more move the head and eyeballs. Placement follows FACS. Air pressure makes the motion silent and smooth. — [RIKEN press release 2022-02-10](https://www.riken.jp/en/news_pubs/research_news/pr/2022/20220210_1/index.html); [RIKEN "It ain't magic" AU page](https://itaintmagic.riken.jp/hot-off-the-press/introducing-nikola-the-emotional-android-boy/)
- Validation: a FACS-certified coder identified each AU, and lay viewers recognized the six basic emotions with varying accuracy. — [RIKEN press release](https://www.riken.jp/en/news_pubs/research_news/pr/2022/20220210_1/index.html)
- Limitation: the silicone skin is less elastic than human skin and cannot form wrinkles, so AU9 (nose wrinkler) could not be implemented and disgust was hard to recognize. — [The Engineer](https://www.theengineer.co.uk/content/news/pneumatically-actuated-nikola-helps-with-study-of-emotions); [EurekAlert](https://www.eurekalert.org/news-releases/943657)
- Paper: Sato et al., "An Android for Emotional Interaction: Spatiotemporal Validation of Its Facial Expressions", *Frontiers in Psychology* (2022), doi 10.3389/fpsyg.2021.800657. — [ScienceDaily](https://www.sciencedaily.com/releases/2022/02/220216095846.htm)

### Gaps
- The full AU-to-actuator list is on the RIKEN AU page but was not extracted in detail.

## Q6. University of Tokyo, Takeuchi lab: living skin with perforation-type anchors (2024)

### Takeaway
Cultured living skin was anchored into V-shaped through-holes inspired by skin ligaments, and a motor pulled the skin through these anchors to make a smile. The anchors cut tissue shrinkage from 84.5% to about 26–34%.

### Cited Findings
- Kawai, Nie, Oda, Takeuchi, "Perforation-type anchors inspired by skin ligament for robotic face covered with living skin", *Cell Reports Physical Science* (June 2024), 102066, DOI 10.1016/j.xcrp.2024.102066. — [U-Tokyo press release](https://www.u-tokyo.ac.jp/focus/en/press/z0508_00360.html); [EurekAlert](https://www.eurekalert.org/news-releases/1049030)
- Method: skin-tissue gel is poured into V-shaped holes through the substrate. In the smiling face, the actuator pulls the skin via the anchors. — [The Engineer](https://www.theengineer.co.uk/content/news/perforations-on-robot-face-help-adhesion-of-engineered-skin)
- Shrinkage after 7 days: 84.5% with no anchors, 33.6% with 1 mm anchors, 26.4% with 3 mm, 32.2% with 5 mm. — [Live Science](https://www.livescience.com/technology/robotics/self-healing-living-skin-can-make-robots-more-humanlike-and-it-looks-just-as-creepy-as-youd-expect)
- Durability and wear at the anchors were not tested. — [Axios](https://www.axios.com/2024/06/26/robot-face-human-skin-cells)
- The publication date is given as June 25 or 26, 2024 depending on time zone. — [JST news](https://sj.jst.go.jp/news/202407/n0726-03k.html)

### Inferences
- The anchor concept (through-holes as "ligaments") transfers to silicone skins as a mechanical interlock instead of glue. This is relevant to any face where actuators pull the skin at points.

## Q7. Others: Affetto, Disney Research, Kokoro/A-Lab, AheadForm, EX-Robots

### Takeaway
Affetto (2018) has 22 pneumatic face DOF and was characterized at 116 surface points. Disney's 2012 "Physical Face Cloning" optimized skin thickness together with actuator parameters. The Chinese newcomers (AheadForm 2024–25, EX-Robots 2024) use electric micro-motors (AheadForm: brushless, up to about 25–30) under silicone skin. Their specs are mostly press-level.

### Cited Findings
- Affetto 2018 face: 22 DOF in the face, all pneumatic (linear cylinders and rotary vane actuators), 16 of them used in the study. Static 3D displacement was measured at 116 facial points and modeled with hysteretic sigmoid functions. — [Ishihara, Wu, Asada, Frontiers in Robotics and AI 2018, doi 10.3389/frobt.2018.00119](https://www.frontiersin.org/articles/10.3389/frobt.2018.00119)
- The 2015 Affetto upper body has 22 DOF in an 80 cm child-sized frame. This is body DOF, not face. — [Osaka Univ. 2015](https://resou.osaka-u.ac.jp/en/research/2015/20150731_1)
- Disney Research/MIT, Bickel et al., "Physical Face Cloning", SIGGRAPH 2012: measured elastic properties of candidate silicone skins, captured target expressions, then jointly optimized skin shape (varying thickness) and actuator parameters, and built a physical clone of a real face. — [Disney Research](https://la.disneyresearch.com/publication/physical-face-cloning/); [MIT CDFG paper](https://cdfg.mit.edu/publications/physical-face-cloning)
- AheadForm (China, founded 2024): custom brushless micro-motors in the face. The Origin M1 head has up to 25 motors, and Elf-series heads are reported at about 30 DOF. Still in development in 2025. — [Live Science](https://www.livescience.com/technology/robotics/chinese-company-develops-creepy-ultra-lifelike-robot-face-watch-it-blink-twitch-and-nod); [designboom 2025-10](https://www.designboom.com/technology/realistic-humanoid-robots-mimic-people-lifelike-skin-facial-expressions-aheadform-10-16-2025/); [VnExpress](https://e.vnexpress.net/news/tech/enterprises/china-firm-unveils-humanoid-robot-head-that-blinks-and-mimics-human-expressions-4942916.html)
- EX-Robots (Dalian), 2024: tiny motors in several places in the head, cast silicone parts, and an in-development multimodal model for expression. Price 1.5–2 M CNY (about US$207–276k), build time 2 weeks to 1 month, mostly museum use. — [The Star / Reuters 2024-06-12](https://www.thestar.com.my/tech/tech-news/2024/06/12/chinas-ex-robots-develops-humanoids-with-enhanced-facial-movement); [IoT World Today](https://iotworldtoday.com/robotics/humanoid-robots-with-realistic-facial-expressions-revealed)

### Inferences
- The industry trend for 2024–2026 is toward electric (servo or brushless) actuators in the head: Ameca, Emo, AheadForm, EX-Robots and Geminoid HI-6. Pneumatics remain mainly in Japanese research androids (Nikola, Affetto, Erica).
- A typical high-end face has about 25–30 actuators. The exceptions are the low-DOF Geminoids F and Erica (12–13).

### Gaps
- I found no specs for Kokoro/A-Lab actuator counts.
- I found no recent (2020–2026) Disney Research animatronic face paper in this pass. Only the 2012 work was confirmed.
- No EX-Robots motor count.

## Summary table (best-supported values)

| Robot (year) | Face actuators/DOF | Actuator type | Skin | Skin attachment | Control | Confidence |
|---|---|---|---|---|---|---|
| Ameca (2021–) | ~27 (61 total) | electric | grey rubber, ~1 mm | n/a | Tritium/animation tools | secondary |
| Sophia (2016–) | ~30–34 (32 DC gearmotors per Hanson) | servo/DC gearmotor | Frubber (porous elastomer) | n/a | scripted + AI | secondary/conflicting |
| Eva (2021) | not verified | motors + cables | silicone | cables pull face points | self-model + retargeting net | primary (method), count gap |
| Emo (2024/2026) | 26 | servo | silicone, blue | ~30 magnets, linkages | self-model + 839 ms prediction; learned lip-sync | press of primary paper |
| Geminoid HI-1 / F | 46–50 total / 12 | pneumatic | silicone | n/a | operator face tracking | secondary |
| Erica (2015) | 13 face (44 total) | pneumatic | silicone | n/a | — | aggregator |
| Affetto (2018) | 22 face | pneumatic | silicone | — | measured surface responses | primary |
| Nikola (2022) | 29 face + 6 head/eye | pneumatic | silicone | — | FACS AU-based | primary (RIKEN) |
| UTokyo living skin (2024) | 1 demo actuator | motor | cultured living skin | perforation (V-hole) anchors | — | primary |
| AheadForm (2025) | up to ~25–30 | brushless micro-motors | silicone | — | AI | press |
| EX-Robots (2024) | not given | small motors | silicone | — | multimodal model (in dev) | press |
