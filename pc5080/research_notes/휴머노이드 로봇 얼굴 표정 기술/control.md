# Control and Software for Expressive Robot Faces (research date 2026-11-16)

## Q1. Typical pipelines: open-loop lookup vs learned mapping with camera feedback (Eva, Emo, how data was collected, architectures, accuracy)

### Takeaway
Columbia's Creative Machines Lab has moved from hand-made lookup mappings to self-supervised "self-models". The robot does random motor babbling in front of a camera, and the logged (motor command, robot image/landmarks) pairs train an inverse model from face to motors. Eva 2.0 (2021) used 10 face motors and 16,000 babbling steps. Its full pipeline hit only about 55% per-motor discrete accuracy, but that still beat direct landmark-to-motor mapping (52.8%) and nearest-neighbour lookup (49.3%). Emo (2024) has 26 motors and adds a predictor that anticipates a human smile about 839 ms ahead. The learned gain over simple methods is modest, so a hobbyist with 10–20 servos can start open-loop and add camera calibration later.

### Cited Findings
**Eva 2.0: "Smile Like You Mean It: Driving Animatronic Robotic Face with Learned Models" (arXiv 2105.12724, May 2021; authors Boyuan Chen, Yuhang Hu, Lianfeng Li, Sara Cummings, Hod Lipson)** — all from [ar5iv full text](https://ar5iv.labs.arxiv.org/html/2105.12724)
- Hardware: soft skin pulled by nylon cords through vinyl tubes from 10 MG90S micro servos. The jaw has two coupled motors (up to 20°). Each eyeball is a 6-DoF module with 2 motors and 3 ball-joint linkages. The neck is a 6-DoF Stewart platform. A Raspberry Pi 4 receives commands over WiFi.
- Data: random motor babbling for 16,000 steps, with each motor value in {0, 0.25, 0.5, 0.75, 1}. Images came from an Intel RealSense D435i, cropped to 480×320. The split was 14,000 train / 1,000 val / 1,000 test. No human labels, kinematic model, camera calibration or predefined expression set were needed.
- Human landmarks: OpenPose, 53 face landmarks (x, y, confidence). Head pose was extracted separately for the neck.
- Two-stage model:
  - (1) Generative model: a fully convolutional encoder-decoder. Input is a landmark mask (2 channels) plus a static robot image (3 channels). Output is a synthetic robot "self-image". MSE loss, Adam, lr 1e-3, 200 epochs.
  - (2) Inverse model: robot image → 6 conv layers + fully connected layers → 5 discrete classes × 10 motors. Cross-entropy loss, lr 5e-5, 58 epochs.
- Inverse model alone: 75.86% per-motor class accuracy (chance about 20%).
- Full pipeline: 54.57% accuracy, command distance 0.83. Baselines scored lower:
  - Landmark→motor direct: 52.81% (distance 1.03)
  - Landmark nearest-neighbour: 49.3% (distance 0.98)
  - Generative + nearest-neighbour: 45.74%
- Response time was within 0.18 s. Training and inference ran on one GTX 1080 Ti. Evaluation used 380 salient frames (MMI database plus online videos). The paper is internally inconsistent about the number of subjects.
- Press coverage says the robot learned the expression-to-motor link in "a few hours" — [Columbia Engineering](https://www.engineering.columbia.edu/robot-can-mimic-your-facial-expression-watching-you)

**Emo: "Human-robot facial coexpression", Science Robotics 9(88), March 2024, DOI 10.1126/scirobotics.adi4724 (Hu, Chen, Lin, Wang, Wang, Mehlman, Lipson)**
- 26 actuators (some sources say DoF) under flexible silicone skin. The skin is replaceable and attaches with magnets. Linkages and soft lips are described as patent pending — [PubMed abstract](https://pubmed.ncbi.nlm.nih.gov/38536902/); [Columbia Tech Ventures](https://inventions.techventures.columbia.edu/technologies/humanoid-robot-capable-of--CU24301)
- Emo predicts a forthcoming human smile about 839 ms before it happens and "coexpresses" it at the same moment, using a learned inverse-kinematic facial self-model. The rationale given is that delayed mimicry looks disingenuous — [PubMed](https://pubmed.ncbi.nlm.nih.gov/38536902/); [ScienceDaily](https://sciencedaily.com/releases/2024/03/240327154854.htm)
- Two models:
  - Predictive model: input is 9 consecutive frames × 113 2D facial landmarks (sample shape (9, 2, 113)); it forecasts a target expression.
  - Inverse model: landmarks → motor commands.
  - Both are PyTorch. Self-model data came from a RealSense D435i (480×320), with motor command plus robot image logged as pairs and no labels.
  - The robot generated only symmetric expressions during babbling, to cover most cases and keep the model small.
  - Source: [Dryad dataset README](https://datadryad.org/dataset/doi:10.5061/dryad.gxd2547t7)
- The human-expression predictor was trained on videos of people. The robot first learned its own face from random movements in front of a camera — [EurekAlert release](https://www.eurekalert.org/news-releases/1039361)

**Lip-sync follow-up: "Learning realistic lip motions for humanoid face robots", Science Robotics 11(110), eadx3017, January 2026 (Hu, Lin, Goldfeder, … Chen, Lipson; 15 authors)**
- Soft silicone lips are driven by a 10-DoF mechanism. A self-supervised pipeline (VAE + "facial action transformer") infers lip trajectories directly from speech audio. It beat an amplitude-based baseline on lip-audio coherence and generalised to 10 languages not seen in training — [Duke abstract page](https://comphealth.duke.edu/publications/learning-realistic-lip-motions-for-humanoid-face-robots/)
- Two phases:
  - "Mirror" phase: the 26 face motors produce thousands of random expressions while the robot watches itself.
  - "Video" phase: the system learns from videos of humans talking and singing.
  - Self-described failure cases are hard "B" sounds and puckering sounds such as "W" — [Columbia Engineering news, 2026-01-14](https://www.engineering.columbia.edu/about/news/robot-learns-lip-sync); [ScienceDaily](https://sciencedaily.com/releases/2026/01/260116035308.htm)

### Inferences
- The common pattern is: babble → log (motor, image/landmarks) → train inverse model → drive it from human landmarks. The training data costs only robot time, not labels. For a 10–20 servo hobby face, a few thousand babbling frames and a small MLP from landmarks or blendshapes to servos is a feasible scaled-down version (estimate, not a measured result).
- Eva's learned full pipeline beat direct landmark→motor regression by only about 2 percentage points. Most of the benefit of "learning" may come from having any camera-calibrated mapping at all, rather than from the model architecture.
- Babbling only symmetric commands (Emo) cuts the search space roughly in half. That is a useful trick for small datasets.

### Gaps
- I could not extract the full text of the Emo 2024 and lip-sync 2026 papers. Missing details: inverse-model accuracy numbers, exact babbling sample counts, network layer details for Emo, the audio encoder used in the 2026 work, and latency figures. The lip-sync PDF was downloaded, but no PDF text tool was available.
- I found no published head-to-head comparison of an open-loop hand-tuned lookup table against a learned model on the same robot, other than Eva's baselines.

## Q2. Practical retargeting: mapping 52 blendshapes to ~10–20 servos, calibration, smoothing, latency

### Takeaway
MediaPipe Face Landmarker gives 478 landmarks plus 52 ARKit-style blendshape scores (0–1) and a head pose matrix, so it is a ready front end. The usual hobby approach is to pick the relevant blendshapes per servo, apply per-servo min/max calibration, and smooth with a One Euro filter. I found no ready-made open repo that maps MediaPipe blendshapes to PCA9685 servos.

### Cited Findings
- MediaPipe Face Landmarker basics — [Google MediaPipe docs](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker):
  - Outputs 478 3D landmarks and 52 blendshape scores in the 0–1 range (e.g., `jawOpen`, `browDownLeft`).
  - The `output_face_blendshapes` option is off by default, as is the optional 4×4 facial transformation matrix.
  - Running modes are IMAGE, VIDEO and LIVE_STREAM (asynchronous).
  - The bundle contains three models: BlazeFace detector (192×192), FaceLandmarker-V2 (256×256), and a blendshape model (input 1×146×2).
  - Platforms: Web, Android, iOS, Python, Flutter.
  - Left/right refer to the subject's face, so mirroring the image swaps them.
  - The docs page gives no latency benchmarks.
- NVIDIA Audio2Face-3D also outputs ARKit blendshape weights. Optional tongue output brings the total to 68 weights (52 face + 16 tongue) — [Audio2Face-3D microservice release notes](https://docs.nvidia.com/ace/audio2face-3d-microservice/2.0/text/changelog.html). So the 52-ARKit set works as a common interface for both vision tracking and audio-driven animation.
- The Blender servo-animation add-on maps animation to servo pulse ranges, with min/max set from servo pulse lengths for PCA9685 drivers — [blender-servo-animation README](https://github.com/timhendriks93/blender-servo-animation/blob/main/README.md)
- Existing examples:
  - Eye tracking with MediaPipe Face Mesh driving servos on a Raspberry Pi through a PCA9685 over I2C — [Instructables: Control Robotic Eyes](https://www.instructables.com/Control-Robotic-Eyes-With-My-Eyes-Using-AI-and-Dee)
  - A course-built animatronic face with eye tracking, automatic blinking and a moving mouth — [Instructables: Eye Tracking Animatronic Face](https://www.instructables.com/Eye-Tracking-Animatronic-Face)
  - KalidoKit (TypeScript face/pose solver) is deprecated — [ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Fyeemachine%2Fkalidokit)
- Smoothing with the One Euro filter (Casiez et al., CHI 2012) — [official 1€ page](https://cristal.univ-lille.fr/~casiez/1euro):
  - It is an adaptive low-pass filter: the cutoff rises with speed.
  - Tuning: set beta = 0 and mincutoff ≈ 1 Hz, then raise beta while moving fast to cut lag.
  - If slow jitter remains, lower mincutoff. If fast movement lags, raise beta.
  - The scale of beta depends on signal units (start around 0.001).
- Implementation defaults differ: the npm port uses mincutoff 1.0 and beta 0.1 — [npm 1eurofilter](https://www.npmjs.com/package/1eurofilter)
- Eva's end-to-end response was within 0.18 s — [ar5iv](https://ar5iv.labs.arxiv.org/html/2105.12724)

### Inferences
- A practical mapping for about 10–20 servos (inference; the grouping comes from ARKit names, not from a cited robot):
  - jaw ← `jawOpen`
  - lip corners L/R ← `mouthSmile_L/R` − `mouthFrown_L/R`
  - lip pucker ← `mouthPucker` / `mouthFunnel`
  - upper lip ← `mouthUpperUp_L/R`
  - lower lip ← `mouthLowerDown_L/R`
  - inner brow ← `browInnerUp`
  - outer brows L/R ← `browOuterUp_L/R` − `browDown_L/R`
  - eyelids L/R ← `eyeBlink_L/R` (with `eyeWide` for opening)
  - eye yaw/pitch ← `eyeLook*` combinations
  - cheeks ← `cheekSquint`
  - neck ← the transformation matrix
  - Turning this into a linear least-squares matrix (52 → N) is a natural upgrade. A babbling dataset (servo → MediaPipe blendshapes of the robot's own face) could fit its inverse, in the style of Eva.
- Calibration steps: record per-servo mechanical limits (min/max/neutral pulse), normalise to 0–1, and apply per-blendshape gain and dead-zone. Blendshapes from a person's neutral face are rarely exactly 0, so subtract a neutral-face baseline.
- Latency target: Eva's about 180 ms worked for mimicry. For lip-sync, audio-visual offsets beyond roughly a few tens of ms become noticeable (common broadcast lore, not verified here). That makes pre-computing lip-sync from known TTS audio and delaying audio to match preferable to purely reactive control.

### Gaps
- I did not find official MediaPipe latency numbers or a published study of blendshape→servo retargeting accuracy.
- I did not find a published, cited FACS-AU↔ARKit-blendshape correspondence table. ARKit names are loosely FACS-inspired, but that is an inference.

## Q3. Lip-sync: viseme sets, timing, open-source tools for hobbyists

### Takeaway
There are three tiers:
- Rhubarb Lip Sync: offline, 6 basic + 3 optional mouth shapes, timestamped cues. Easy to map to 1–3 mouth servos.
- NVIDIA Audio2Face-3D: open-sourced in 2025, outputs 52 ARKit blendshapes from audio, needs an NVIDIA GPU.
- Learned audio→motor models like Columbia's 2026 VAE + transformer: research-grade, beat amplitude baselines, generalise across languages.

### Cited Findings
- Rhubarb Lip Sync mouth shapes — [GitHub](https://github.com/DanielSWolf/rhubarb-lip-sync):
  - A: closed, for P/B/M
  - B: slightly open, clenched teeth, for most consonants and EE
  - C: open, for EH/AE
  - D: wide open, for AA
  - E: slightly rounded, for AO/ER
  - F: puckered, for UW/OW/W
  - G (optional): F/V
  - H (optional): L
  - X: idle/rest
- Rhubarb recognisers are PocketSphinx (English only) and "phonetic" (language-independent, less precise). Output is TSV/XML/JSON/DAT with timestamped cues. It is a command-line tool that processes audio files (appears offline/batch) — [GitHub](https://github.com/DanielSWolf/rhubarb-lip-sync)
- Audio2Face-3D open release — [arXiv 2508.16401](https://arxiv.org/abs/2508.16401v1); [NGC catalog](https://catalog.ngc.nvidia.com/orgs/nim/teams/nvidia/containers/audio2face-3d):
  - NVIDIA released the networks, SDK, training framework and an example dataset (2025).
  - Output is ARKit blendshape weights usable by MetaHuman or custom rigs.
  - Models v2.3 and v3.0 are listed as open-sourced. A Hugging Face date of 2025-08-27 is reported.
  - Models are under the NVIDIA Open Model License. One aggregator says the SDK is MIT and the training framework Apache, which is unverified — [sourcepulse summary](https://www.sourcepulse.org/projects/29194877)
- Columbia's 2026 learned lip-sync beat an amplitude-based baseline and worked in 10 unseen languages. B and W sounds remain hard — [Duke abstract](https://comphealth.duke.edu/publications/learning-realistic-lip-motions-for-humanoid-face-robots/); [Columbia news](https://www.engineering.columbia.edu/about/news/robot-learns-lip-sync)

### Inferences
- Hobby path, in increasing effort:
  - (a) Audio amplitude → jaw. This is the baseline that Columbia explicitly beat.
  - (b) Rhubarb cues → a lookup table of jaw/lip-corner/pucker servo poses, interpolated between cues.
  - (c) Audio2Face-3D blendshapes → the Q2 retargeting matrix.
- Language support: Rhubarb's English recogniser does not cover Korean, so use its phonetic mode or Audio2Face. Audio2Face's handling of Korean is not verified.
- Closed-lip shape A (P/B/M) needs a real lip seal. Columbia's "B" difficulty suggests mechanical lip closure is the hardest viseme to get right.

### Gaps
- I did not verify current versions, licenses or realtime capability of Rhubarb. Other open audio-to-blendshape tools, such as NeuroSync or the Oculus/Meta OVRLipSync viseme set (15 visemes), were not checked in this pass.

## Q4. Micro-expressions, idle motion, blinking and saccade timing for realism

### Takeaway
Human blink rate is about 17/min at rest and rises to about 26/min during conversation. Blink duration is about 100–400 ms. Blinks cluster at the ends of speaking turns, where they act as feedback signals. Gaze aversion timing matters in HRI, and getting it wrong hurts the interaction. I found no primary source giving saccade timing parameters for robots.

### Cited Findings
- Blink rate: mean 17/min at rest, 26/min during conversation, as low as 4.5/min while reading (1997 study, n = 150, via review). Mean blink duration 300–400 ms — [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8500445); [Medical News Today](https://www.medicalnewstoday.com/articles/323963.php)
- In avatar experiments (Max Planck, Hömke, Holler, Levinson 2018), listener blinks of 208 ms ("short") vs 607 ms ("long") changed speaker behaviour. Long blinks acted as feedback and led to shorter answers. Blinks occur in feedback slots near the ends of speaking units — [Hömke et al. 2018 PDF](https://pure.mpg.de/pubman/item/item_3008949_7/component/file_3014649/Hoemke_Holler_Levinson_2018_Eye%20blinks.pdf)
- Andrist et al. built a gaze-aversion timing model, tested on virtual agents and a NAO robot. Wrong timing hurt interactions — [SingularityHub 2014](https://singularityhub.com/2014/05/06/this-robots-been-programmed-to-look-you-in-the-eye-at-just-the-right-times/)
- A study on a humanoid with physical eyes compared statistical blink models against physiologically based ones (blink speed, rate, inter-blink interval) using the Godspeed questionnaire — [Springer chapter 10.1007/978-3-319-47437-3_9](https://unpaywall.org/10.1007%2F978-3-319-47437-3_9)
- A NAO robot tracked faces and periodically averted gaze. Participants fixated longest on the robot when its behaviour fell into the uncanny valley — [Springer, IJSR 2020](https://link.springer.com/article/10.1007/s12369-020-00726-w)

### Inferences
- A workable idle-behaviour recipe (inference):
  - Blinks: random inter-blink intervals averaging about 2–4 s (≈15–26/min) instead of a fixed timer, with extra blinks at the end of the robot's own utterances and on large gaze shifts. Close-open lasts about 150–300 ms, closing faster than opening.
  - Gaze: small random micro-saccades and gaze shifts every 1–3 s, with periodic aversion during the robot's own speech.
  - Expression: low-amplitude noise on brows and lip corners (a few % of range) plus slow neck sway. This avoids the frozen "dead" look.
  - None of this is source-validated for a particular robot.
- Hobby servos (MG90S-class) are slow and noisy compared with human saccades (tens of ms). Gaze shifts will look slower than human ones, so moving the head together with the eyes can mask that.

### Gaps
- I found no primary source for saccade main-sequence values, and no robot-specific study validating particular blink or saccade numbers against realism ratings. Micro-expression synthesis (brief 40–500 ms AU flashes) for robots was not found in this pass.

## Q5. Software stacks hobbyists use, and LLM-driven expression selection

### Takeaway
The typical hobby stack is Python on a Raspberry Pi or PC, an Adafruit PCA9685 16-channel I2C servo driver, and MediaPipe for tracking. Bottango is the dominant free keyframe animation tool: it has an Arduino driver, gamepad live puppeteering and export to standalone code. Ameca (Engineered Arts) showed in 2023 that an LLM can pick expressions: GPT-3 chose expressions, while GPT-4 was tried and rejected as too slow.

### Cited Findings
- Bottango:
  - A free timeline/keyframe animator for servos with per-keyframe easing — [Adafruit: Animating Animatronics](https://learn.adafruit.com/animating-animatronics.md)
  - Live control by gamepad axes, buttons as triggers, and live puppeteering recorded as editable keyframes — [Kevs Robots Bottango course](https://dcmpx.remotevs.com/com/kevsrobots/www/PL/learn/bottango/10_use_with_gamepad.html); [Hackster](https://www.hackster.io/news/animate-your-robot-with-bottango-b9da24bbdd93)
  - Ships an Arduino-compatible driver. Other MCUs work by implementing the Bottango API. It can drive the robot live from the PC or export code for standalone playback — [DigiKey guide 2024](https://www.digikey.co.th/en/maker/tutorials/2024/how-to-get-started-with-bottango)
- The Raspberry Pi + PCA9685 (I2C) + MediaPipe pattern appears in published hobby builds — [Instructables](https://www.instructables.com/Control-Robotic-Eyes-With-My-Eyes-Using-AI-and-Dee)
- The Blender add-on exports servo animation for Arduino/PCA9685 — [blender-servo-animation](https://github.com/timhendriks93/blender-servo-animation/blob/main/README.md)
- Ameca 2023 — [Futurism](https://futurism.com/the-byte/gpt-3-ameca-robot-facial-expressions); [IoT World Today](https://iotworldtoday.com/robotics/chatgpt-gives-humanoid-robot-ability-to-speak-in-multiple-languages):
  - Engineered Arts said GPT-3 selected the facial expressions in its demo video.
  - GPT-4 was tried, but its longer processing time made the robot less responsive.
  - The rest of the pipeline was GPT-3 for conversation/translation, DeepL for language detection and Amazon Polly for speech.
  - The LLM gets a basic self-description prompt.
- Research robots use their own code: Eva on a Raspberry Pi 4 over WiFi with PyTorch models on a GPU PC — [ar5iv](https://ar5iv.labs.arxiv.org/html/2105.12724); Emo models in PyTorch — [Dryad](https://datadryad.org/dataset/doi:10.5061/dryad.gxd2547t7)

### Inferences
- A suggested layered architecture (inference):
  - (1) High level: an LLM or rules pick a discrete emotion/expression tag plus intensity alongside each reply, with low latency, e.g., via structured output.
  - (2) Mid level: the tag selects a Bottango-authored or blendshape-pose clip. Lip-sync (Rhubarb/Audio2Face) and idle blink/gaze generators are layered on top and blended additively.
  - (3) Low level: 52-blendshape → servo matrix, then calibration, One Euro filter, rate limit, then PCA9685 at 50 Hz.
- The Ameca latency lesson points to a fast or small model for expression choice, or tagging expressions within the same LLM call that produces the speech.
- ROS is not necessary for a single-head face. A plain Python loop at 30–60 Hz suffices (inference).

### Gaps
- I did not obtain the official Bottango API/serial protocol documentation.
- I found nothing on Engineered Arts' current (2025–2026) Tritium software or its LLM integration details. The sources are 2023 press only.
- I did not survey ROS packages specific to animatronic faces.
