# AF ASVAB Prep

Unofficial study app for the **Armed Services Vocational Aptitude Battery**, aimed at someone preparing to enlist in the U.S. Air Force.

It uses the same study loop as the Mitchell Award practice app:

1. **Simulate** a closed-book form (no hints, no calculator)
2. **Debrief** by subtest
3. **Study round** — short notes on weak subtests, then retrieval with an explanation
4. **Focused retest** that oversamples what you missed and still mixes the other subtests

Questions are **original**. They are not ASVAB, PiCAT, or retired-form items.

## What you can practice

- **AFQT form** — 32 questions, 70 minutes. Word Knowledge, Paragraph Comprehension, Arithmetic Reasoning, and Mathematics Knowledge, in the same proportions as the scored computerized test. These four subtests become the enlistment percentile.
- **Auto, electrical, and mechanical** — 20 questions. Electronics Information (6), Auto Information (4), Shop Information (4), and Mechanical Comprehension (6), at the computerized pace for those items. General Science and Assembling Objects are left off this form. After you submit, a short YouTube clip follows any of those four that scored under the 70% study target. The clip does not change the score, and it is not shown during the timed form.
- **Technical form** — 30 questions, 30 minutes. General Science, Electronics, Auto, Shop, Mechanical Comprehension, and Assembling Objects.
- **Subtest drills** — one area at a time (Word Knowledge, Arithmetic Reasoning, and the rest), at the official CAT-ASVAB pace. Open **Subtests** and sort by what needs work.
- **Weak-area subtest** — after a scored attempt, a shorter set built only from subtests under the 70% study target. Subtests already on track are left out.
- **Focused retest** after the first scored attempt. This one still mixes in other subtests.

A **70%** score is a drill target inside this app. It is not an Air Force cutoff and it is not an AFQT percentile. The real CAT-ASVAB adapts and may insert unscored tryout items. This app does neither.

## What the Air Force publishes

From [airforce.com/asvab](https://www.airforce.com/asvab), as reviewed for this project:

- High-school seniors and graduates: minimum AFQT **31**
- GED holders: minimum AFQT **50**
- Officers take the **AFOQT**, not this test
- Scores can be used for enlistment for up to **two years**
- Retest: one month, then another month, then six months
- Job matching uses **MAGE** composites (Mechanical, Administrative, General, Electronics). The subtests in each composite are listed in the app. The page does not publish a raw-score formula.

## Flight crew and avionics

The home screen, the results page, and the mastery page track two enlisted paths. The minimums are MAGE percentiles from the Department of the Air Force Enlisted Classification Directory, 31 October 2025, Attachment 4.

Flight crew:

- **1A1X2** Mobility Force Aviator (loadmaster, boom operator, flight engineer): Mechanical **60**
- **1A1X3** Special Mission Aviator: Mechanical **60**
- **1A1X4** Multi-Domain Operations Aviator: Electronics **65**
- **1A1X8** Executive Mission Aviator: Mechanical **60** and Administrative **50**. The major command sets hiring.

Avionics:

- **2A3X4** Fighter Aircraft Integrated Avionics, **2A3X5** Advanced Fighter Aircraft Integrated Avionics, **2A9X4** Heavy Aircraft Integrated Avionics, and **2A2X1** MHU-139 Electrical, Environmental and Avionics Technician: Electronics **65**
- **2A0X1** Avionics Test Station, Components, and Electronic Warfare Systems: Electronics **70**

The bar next to each minimum is running practice on the subtests that feed that composite, filled toward the 70% drill target. Auto and Shop are averaged as Auto & Shop. Word Knowledge and Paragraph Comprehension are averaged as Verbal Expression. A recruiter applies the directory in force on the day you join. The percentile itself comes from a proctored ASVAB.

Scored CAT-ASVAB counts and clocks (without tryout items) are from [officialasvab.com](https://www.officialasvab.com/applicants/what-to-expect/). Confirm the live table before test day. A recruiter applies the standard in force when you join.

## On your phone

Open this in **Safari** (not Chrome):

**https://xbox44.github.io/asvab-af-prep/**

Then Share → **Add to Home Screen**. Name it AF ASVAB. Scores stay on that phone in the browser.

The repo is public. The live site is on the open web.

To use it from your own Mac on Wi-Fi instead, run `python3 -m http.server 8768 --bind 0.0.0.0` in this folder and open that address in Safari. The forms here are shorter practice sittings, not a full MEPS session.

## Run it

```bash
cd asvab-af-prep
python3 tools/build_bank.py
python3 -m http.server 8768
```

Open [http://localhost:8768](http://localhost:8768).

After editing `tools/build_bank.py`:

```bash
python3 tools/build_bank.py
```

One-file copy for AirDrop:

```bash
python3 tools/build_standalone.py
```

That writes `AFAsvabPrep.html`. Open it in Safari, not Quick Look. Progress stays in that browser.

## What is not here on purpose

This is not a U.S. Air Force, Department of Defense, or ASVAB program product. It does not use the Air Force seal, the Hap Arnold wings, or the Air Force star insignia. The mark and diagrams are original.

Do not use the app during the ASVAB, the PiCAT, or the confirmation test.

## Files

- `js/bank.js` — question bank (generated)
- `tools/build_bank.py` — source of the bank
- `js/engine.js` — form construction, scoring, spaced repetition
- `js/app.js` — interface
- `js/topics.js` — subtests, study briefs, published score rules
