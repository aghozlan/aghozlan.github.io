# Winter Revision Labs 2026

**Live:** https://aghozlan.github.io/physics/revision/winter-2026/

Three interactive revision labs for the term-1 chapters of Mr. Ghozlan's BJSS physics classes.

| Lab | Classes | Stations |
| --- | --- | --- |
| [Matter Explorers](grade-7/) | 7A–7D | Volume · Free surface · Mass and density · Gaseous state · Boss |
| [Circuit City](grade-9/) | 9A–9D | DC voltage · Grouping · AC voltage · Mains and safety · Resistors · Boss |
| [Energy Quest](grade-12-se/) | 12 SE: ECA–ECB | Work · Mechanical energy · Forms of energy · Sources and pollution · Boss |

## Folder layout

```
revision/winter-2026/
  index.html          hub page (links to the three labs)
  assets/
    revision.css      shared look
    revision.js       shared engine: sign-in, map, takeaways, activities, XP, certificate, sync
    config.js         the backend URL (the only setting)
  grade-7/  grade-9/  grade-12-se/
    index.html        loads the assets and lab.js
    lab.js            the stations: takeaway text and activity generators (new numbers on every attempt)
  backend/Code.gs     Google Apps Script that receives the engagement data (no names, no secrets in this repo)
```

## Privacy

No student name is stored in this repository. The name picker loads each class list at run time from
Mr. Ghozlan's private Google Apps Script, which also writes the engagement data into his private sheet.
Without the backend, the labs still work: progress stays on the student's device and is sent later.

## Activity types (for new labs)

`num` (number + unit + tolerance), `mcq`, `pics` (choose a picture), `sort` (put items in bins, also true/false),
`slider` (a live simulation with a target). Each generator returns a fresh activity; see any `lab.js`.
