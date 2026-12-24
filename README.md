# Rest and Rush

A learning game about autonomic pharmacology. Give a drug to a 3D patient, watch each organ respond, and see why.

- Eight topics: meet the drugs, predict the effect, help the patient, quick quiz
- Case studies, a free lab and drug cards
- Every quiz and case-study option makes the body react

## Run it

It is a static site with no build step, but it needs a web server (opening `index.html` directly will not load the 3D patient):

```
python3 -m http.server 8000
```

Then open http://localhost:8000. After the first visit it also works offline.

## Install it on a phone

Open the site, then use **Share > Add to Home Screen** (iPhone, Safari) or **menu > Install app** (Android, Chrome).

## After changing any file

Run `node tools/stamp.js` before you commit. It updates the version in `sw.js`, which is how installed copies learn there is something new.

## Files

| File | What it holds |
|---|---|
| `data.js` | Questions, case studies, drug cards |
| `body.js` | What each drug does to each organ |
| `why.js` | Explanations and bedside numbers |
| `react.js` | How the body reacts to each quiz option |
| `patient.js`, `model/` | The 3D patient |
| `micro.js` | Close-up drawings |
| `game.js` | Screens and game flow |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline play and install |
| `vendor/` | three.js and the fonts |

## Credits

- Body: MakeHuman, CC0
- Organs: BodyParts3D, © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), simplified and fitted to the body
- 3D engine: three.js, MIT
- Fonts: Archivo and Figtree, SIL Open Font License

Written from general pharmacology knowledge for exam revision. Not for treating anyone.
