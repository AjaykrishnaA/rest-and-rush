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

Then open http://localhost:8000. An internet connection is needed for three.js and the fonts.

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

## Credits

- Body: MakeHuman, CC0
- Organs: BodyParts3D, © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), simplified and fitted to the body
- 3D engine: three.js, MIT

Written from general pharmacology knowledge for exam revision. Not for treating anyone.
