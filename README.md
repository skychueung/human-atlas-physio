# Human Atlas · Physio

An interactive 3D human anatomy explorer with **26 in-situ physiology lessons** built on top of the BodyParts3D adult male reference. Take the body apart into **2,234 individually selectable meshes**, explore **15 anatomical systems**, search **3,432 named concepts**, and then watch a physiological mechanism play out on the real organs — coronary circulation, CSF flow, the cardiac cycle, gas exchange, nephron water handling, and twenty-one more.

This is a **second-development** project: the anatomy viewer and its BodyParts3D pipeline come from the upstream *Human Atlas* work; the physiology course system (`curriculum415`) and lessons 5–26 were added here. See [Credits and provenance](#credits-and-provenance).

## What you can do

- Orbit, zoom, and select structures directly on the body.
- Toggle individual systems or use skeleton and organ presets.
- Move from assembled anatomy to a spaced inventory of every visible piece.
- Search anatomical names and source identifiers.
- Isolate a selected structure and read its details.
- **Start a physiology lesson by clicking the organ itself**, then pause, resume, replay, scrub, or let it run to its natural end.
- Each lesson has 4–5 named stages, a schematic inset, a stage timeline, and a link to the source text.
- Use compact controls and detail panels on mobile.

## Lessons

Lessons 1–4 are the original trial run (blood glucose, skeletal muscle, ADH and the collecting duct, oxygen transport). Lessons 5–26 are the `curriculum415` expansion.

| # | Lesson | Mechanism |
| --- | --- | --- |
| 1 | 餐后血糖怎样回落？ | Post-prandial glucose and insulin |
| 2 | 骨骼肌兴奋－收缩耦联 | Excitation–contraction coupling |
| 3 | 抗利尿激素与集合管水重吸收 | ADH and collecting-duct water reabsorption |
| 4 | 跟着红细胞看氧运输 | Oxygen transport with a red blood cell |
| 5 | 乳酸循环 | Cori cycle: working muscle to liver |
| 6 | 胆汁乳化与胰脂肪酶水解 | Bile emulsification and lipase hydrolysis |
| 7 | 左心室一搏中的瓣膜与血流 | Valves and flow in one left-ventricular beat |
| 8 | 单眼受光与双眼缩瞳 | Pupillary light reflex |
| 9 | 一次平静呼吸 | One quiet breath: diaphragm, alveolar pressure, airflow |
| 10 | 皮质醇对下丘脑和垂体的负反馈 | Cortisol negative feedback |
| 11 | 食管蠕动 | Esophageal peristalsis |
| 12 | 近物调节 | Lens accommodation |
| 13 | 小腿肌泵 | Calf muscle pump |
| 14 | 吸气时的声门外展 | Glottal opening on inspiration |
| 15 | 有髓感觉纤维的跳跃式传导 | Saltatory conduction |
| 16 | 葡萄糖怎样穿过空肠上皮 | Jejunal glucose absorption |
| 17 | 胃酸分泌与碱潮 | Gastric acid secretion and alkaline tide |
| 18 | 排尿反射 | Micturition reflex |
| 19 | 脾脏滤血 | Splenic filtration of aged red cells |
| 20 | 止血三联反应 | The hemostatic response |
| 21 | 输尿管蠕动 | Ureteral peristalsis |
| 22 | 胸腺筛选 | T-cell selection in the thymus |
| 23 | 气管黏液纤毛清除 | Mucociliary clearance |
| 24 | 泪液的流向 | Lacrimal drainage |
| 25 | 脑脊液的循环 | CSF production, circulation and reabsorption |
| 26 | 冠状动脉循环 | Coronary supply and venous return |

Each lesson has a handoff note in [`curriculum415/`](curriculum415/) with the teaching reading, the textbook basis, the atlas landmarks used, the schematic boundaries, the mesh and timing checks, and the local browser acceptance readings.

## Run locally

Requires Node.js 22.13 or newer. No API keys or accounts are needed.

```sh
npm ci
npm run dev
```

Open http://localhost:3016. To build the static site, run `npm run build`; the output is in `dist/`.

To open a single lesson directly, append `?view=`:

```text
http://localhost:3016/?view=coronary-circulation
http://localhost:3016/?view=csf-circulation
http://localhost:3016/?view=body-glucose
```

## Validate

```sh
npm run check
node scripts/validate-atlas.mjs
node scripts/validate-interactions.mjs
npm run build
```

The physiology lessons have their own geometry and browser checks, for example:

```sh
node scripts/check-coronary.mjs
```

`scripts/check-*.mjs` verify mesh identity, surface distance of every route point, anchor vertices, camera projection in both viewports, and the 0.01 s timeline; `scripts/validate-*.js` are Playwright CLI run-code scripts that drive the isolated preview, read the drawn overlay by exact colour, and save evidence under `output/playwright/`.

## Repository layout

```text
app/                 React viewer, scene, and lesson system
  lesson/            course registry, panels, and one module per lesson
components/          UI primitives
curriculum415/       lesson queue, run log, and per-lesson handoff notes
public/models/       packed BodyParts3D geometry (see public/ATTRIBUTION.md)
scripts/             atlas, geometry, and browser validation
web/                 Vite entry point
output/playwright/   saved acceptance screenshots and reports
```

## Credits and provenance

- **Anatomy viewer and BodyParts3D pipeline:** the upstream *Human Atlas* project. This repository is a second development of it and keeps the original MIT license notice; see [LICENSE](LICENSE).
- **Anatomy data:** BodyParts3D 4.0, © The Database Center for Life Science, licensed CC BY 4.0. Full attribution, adaptation notes and historical assets are in [public/ATTRIBUTION.md](public/ATTRIBUTION.md).
- **Physiology lessons and course system:** added in this repository under `curriculum415/` and `app/lesson/`. Textbook anchors are OpenStax *Anatomy and Physiology 2e*, linked from each lesson.
- The atlas represents an adult male reference anatomy. It is educational and is not a clinical tool, and it does not represent every human structure or variation.

## Lesson status

Lessons 5–26 have passed their local geometry, timing and browser checks and are marked **pending human review** in [`curriculum415/expansion.json`](curriculum415/expansion.json). They have not been reviewed by a subject-matter teacher, have not been deployed as a release, and are not tied to any specific exam syllabus.

## License

MIT for the code, as inherited from the upstream project; anatomy data remains CC BY 4.0 with the attribution above.
