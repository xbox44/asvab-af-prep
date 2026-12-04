#!/usr/bin/env python3
"""Emit js/bank.js — original ASVAB-style practice items, not official or retired test questions."""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "js" / "bank.js"

TOPIC_EXAM = {
    "wk": "afqt",
    "pc": "afqt",
    "ar": "afqt",
    "mk": "afqt",
    "gs": "technical",
    "ei": "technical",
    "auto": "technical",
    "shop": "technical",
    "mc": "technical",
    "ao": "technical",
}
MINIMUMS = {
    "wk": 12,
    "pc": 8,
    "ar": 10,
    "mk": 10,
    "gs": 10,
    "ei": 10,
    "auto": 8,
    "shop": 8,
    "mc": 10,
    "ao": 8,
}

Q: list[dict] = []


def add(qid, topic, stem, choices, correct, why, difficulty=2, image=None, lock=False):
    if topic not in TOPIC_EXAM:
        raise SystemExit(f"{qid}: unknown topic {topic}")
    if not isinstance(choices, list) or len(choices) != 4 or len(set(choices)) != 4:
        raise SystemExit(f"{qid}: need 4 unique choices")
    if correct not in choices:
        raise SystemExit(f"{qid}: correct answer not in choices: {correct!r}")
    if not stem.strip() or not why.strip():
        raise SystemExit(f"{qid}: empty stem or explanation")
    item = {
        "id": qid,
        "exam": TOPIC_EXAM[topic],
        "topic": topic,
        "stem": stem.strip(),
        "choices": choices,
        "answer": choices.index(correct),
        "why": why.strip(),
        "difficulty": difficulty,
    }
    if image:
        if not (ROOT / image).exists():
            raise SystemExit(f"{qid}: missing image {image}")
        item["image"] = image
    if lock:
        item["lockChoices"] = True
    Q.append(item)


# ---------- Word Knowledge ----------
add("WK01", "wk", "Which word is closest in meaning to ARDUOUS?",
    ["Difficult", "Pleasant", "Colorful", "Sudden"], "Difficult",
    "Arduous means hard to do or requiring a lot of effort.")
add("WK02", "wk", "The benevolent neighbor shoveled the walk for free. BENEVOLENT most nearly means:",
    ["Kindly", "Wealthy", "Noisy", "Late"], "Kindly",
    "Benevolent means wanting to do good. The sentence shows a favor, not wealth.")
add("WK03", "wk", "Which word is closest in meaning to CONCISE?",
    ["Brief", "Angry", "Hidden", "Fancy"], "Brief",
    "Concise means saying what is needed in few words.")
add("WK04", "wk", "Which word is closest in meaning to DILIGENT?",
    ["Hardworking", "Careless", "Humorous", "Silent"], "Hardworking",
    "Diligent means steady, careful effort.")
add("WK05", "wk", "The readings were erratic, jumping up and down. ERRATIC most nearly means:",
    ["Unpredictable", "Exact", "Heavy", "Polite"], "Unpredictable",
    "Erratic means irregular or uneven, which matches readings that jump.")
add("WK06", "wk", "Which word is closest in meaning to FEASIBLE?",
    ["Possible", "Forbidden", "Fragile", "Famous"], "Possible",
    "Feasible means able to be done.")
add("WK07", "wk", "Which word is closest in meaning to GREGARIOUS?",
    ["Sociable", "Lonely", "Greedy", "Strict"], "Sociable",
    "Gregarious describes someone who likes being with other people.")
add("WK08", "wk", "Which word is closest in meaning to HOSTILE?",
    ["Unfriendly", "Helpful", "Patient", "Tiny"], "Unfriendly",
    "Hostile means opposed or unfriendly.")
add("WK09", "wk", "An impartial judge has no stake in the outcome. IMPARTIAL most nearly means:",
    ["Unbiased", "Impatient", "Incomplete", "Impolite"], "Unbiased",
    "Impartial means fair, without favoring a side. The sentence rules out the sound-alike traps.")
add("WK10", "wk", "Which word is closest in meaning to JEOPARDIZE?",
    ["Endanger", "Celebrate", "Explain", "Shorten"], "Endanger",
    "To jeopardize something is to put it at risk.")
add("WK11", "wk", "Her lucid explanation settled the argument. LUCID most nearly means:",
    ["Clear", "Loud", "Late", "Lucky"], "Clear",
    "In this sentence lucid means easy to understand, not see-through.")
add("WK12", "wk", "Which word is closest in meaning to METICULOUS?",
    ["Extremely careful", "Slightly late", "Very loud", "Easily bored"], "Extremely careful",
    "Meticulous means paying close attention to detail.")
add("WK13", "wk", "Which word is closest in meaning to NOVICE?",
    ["Beginner", "Expert", "Novel", "Officer"], "Beginner",
    "A novice is a person new at something. Novel is a look-alike, not a synonym.")
add("WK14", "wk", "Which word is closest in meaning to OBSOLETE?",
    ["Out of date", "Brand new", "Stubborn", "Visible"], "Out of date",
    "Obsolete means no longer in use or no longer useful.")
add("WK15", "wk", "Which word is closest in meaning to PRUDENT?",
    ["Wise and careful", "Proud and loud", "Quick and rude", "Poor and tired"], "Wise and careful",
    "Prudent means showing care and good judgment.")
add("WK16", "wk", "Which word is closest in meaning to RELUCTANT?",
    ["Unwilling", "Eager", "Relaxed", "Reliable"], "Unwilling",
    "Reluctant means not wanting to do something.")
add("WK17", "wk", "Which word is closest in meaning to SKEPTICAL?",
    ["Doubtful", "Certain", "Sleepy", "Generous"], "Doubtful",
    "Skeptical means not easily convinced.")
add("WK18", "wk", "Which word is closest in meaning to TEDIOUS?",
    ["Boring", "Speedy", "Dangerous", "Useful"], "Boring",
    "Tedious means long and tiresome.")
add("WK19", "wk", "A versatile tool handles many jobs. VERSATILE most nearly means:",
    ["Adaptable", "Broken", "Single-purpose", "Decorative"], "Adaptable",
    "Versatile means able to be used in many ways. The sentence says “many jobs.”")
add("WK20", "wk", "Which word is closest in meaning to WARY?",
    ["Cautious", "Weary", "Reckless", "Joyful"], "Cautious",
    "Wary means watchful and careful. Weary means tired and is the sound-alike trap.")
add("WK21", "wk", "The instructions were ambiguous, so two crews did the job two ways. AMBIGUOUS most nearly means:",
    ["Open to more than one meaning", "Very detailed", "Written in ink", "Too short to read"],
    "Open to more than one meaning",
    "Ambiguous means unclear because more than one reading is possible. The crews disagreed on the meaning.")
add("WK22", "wk", "Which word is closest in meaning to CANDID?",
    ["Frank", "Sugary", "Hidden", "Formal"], "Frank",
    "Candid means honest and direct. Sugary plays on candy, not the meaning.")
add("WK23", "wk", "Which word is closest in meaning to DURABLE?",
    ["Long-lasting", "Fragile", "During", "Shiny"], "Long-lasting",
    "Durable means able to withstand wear.")
add("WK24", "wk", "Which word is closest in meaning to FRUGAL?",
    ["Thrifty", "Wasteful", "Friendly", "Frozen"], "Thrifty",
    "Frugal means careful about spending.")

# ---------- Paragraph Comprehension ----------
add("PC01", "pc",
    """The base library runs a summer reading program for dependents. Readers who finish four books receive a small prize. Last July, 80 dependents signed up and 50 of them finished four books. The librarian said the goal was not the prize itself, but getting young people to keep reading after school let out.

What is the main idea?""",
    ["The program is meant to keep young people reading.",
     "Most of the prizes went unclaimed.",
     "The library closes in July.",
     "Only service members may join the program."],
    "The program is meant to keep young people reading.",
    "The librarian states the goal directly: keep young people reading. Fifty of the 80 finishers did claim a prize, and the passage says dependents signed up.")
add("PC02", "pc",
    """The shop shuttle leaves the dorms at 6:10 a.m., 6:40 a.m., and 7:10 a.m. The ride takes 15 minutes. Riders who miss the 7:10 shuttle have to walk or wait for the 8:00 shuttle.

If Jordan catches the 6:40 a.m. shuttle, about what time does he arrive?""",
    ["6:55 a.m.", "6:40 a.m.", "7:10 a.m.", "8:15 a.m."],
    "6:55 a.m.",
    "The ride is 15 minutes. 6:40 plus 15 minutes is 6:55. The other times are a departure, the next bus, or the later shuttle.")
add("PC03", "pc",
    """Maya's fern was green on Monday. She left it in a sunny window and did not water it for two weeks. By Friday of the second week the leaves were brown and drooping. A note on the pot said, "Water weekly. Direct afternoon sun dries the soil."

Which explanation is best supported?""",
    ["The fern dried out after missed watering and strong sun.",
     "The fern was kept in a dark closet.",
     "Insects are named as the cause.",
     "The plant had just been watered."],
    "The fern dried out after missed watering and strong sun.",
    "The passage gives two facts that point the same way: no water for two weeks, and a note that afternoon sun dries the soil. It never mentions insects or a closet.")
add("PC04", "pc",
    """The sergeant's instructions were terse: "Two minutes. Then move." No one asked for a longer explanation.

In this passage, TERSE most nearly means:""",
    ["Brief", "Angry", "Confusing", "Loud"],
    "Brief",
    "The only clue in the passage is that no one needed a longer explanation. Brief fits. Angry, confusing, and loud are not supported.")
add("PC05", "pc",
    """Before you climb a ladder, lock the spreader bars, set the feet on level ground, and keep your belt buckle between the rails. Do not stand on the top cap. A ladder is a tool, not a perch.

The author's main purpose is to:""",
    ["Give safety steps for using a ladder.",
     "Sell one brand of ladder.",
     "Explain how ladders are manufactured.",
     "Argue that ladders should be banned."],
    "Give safety steps for using a ladder.",
    "Every sentence is a use rule. There is no brand, no factory description, and no call to ban ladders.")
add("PC06", "pc",
    """To replace the filter, shut the machine off and unplug it. Remove the front panel. Slide the old filter out and note the arrow printed on the frame. Insert the new filter with its arrow pointing in the same direction. Replace the panel, then restore power.

What should you do immediately after removing the old filter?""",
    ["Note the direction of the arrow.",
     "Restore power.",
     "Replace the front panel.",
     "Turn the machine on to test the old filter."],
    "Note the direction of the arrow.",
    "The sentence right after sliding the old filter out is to note the arrow. Power comes back only at the end, and the machine stays unplugged until then.")
add("PC07", "pc",
    """Aluminum is light and resists rust, but it is softer than steel. Steel is stronger and usually cheaper for a heavy frame, yet it can corrode if the paint is broken. The shop picks the metal after looking at weight, strength, and weather.

According to the passage, why might the shop still choose steel?""",
    ["It is stronger and often cheaper for a heavy frame.",
     "It never corrodes.",
     "It is always lighter than aluminum.",
     "It cannot be painted."],
    "It is stronger and often cheaper for a heavy frame.",
    "The passage says steel is stronger and usually cheaper for a heavy frame. It also says steel can corrode, so “never corrodes” is the opposite, and aluminum is the lighter metal.")
add("PC08", "pc",
    """The clinic asks patients to arrive 10 minutes early and to bring a list of medicines. Walk-ins are seen after scheduled appointments. The clinic does not refill prescriptions by phone.

Which statement is NOT supported by the passage?""",
    ["Walk-ins are seen before scheduled patients.",
     "Patients should bring a medicine list.",
     "Phone refills are not offered.",
     "Arriving early is requested."],
    "Walk-ins are seen before scheduled patients.",
    "The passage says walk-ins are seen after scheduled appointments, so the “before” statement is the one that is not supported. The other three are stated.")
add("PC09", "pc",
    """Ice formed on the steps overnight. By 7 a.m. two people had slipped near the east door. Maintenance spread sand at 7:15. After that, no more falls were reported that morning.

What does the passage suggest about the sand?""",
    ["After it was spread, the morning falls stopped.",
     "It caused the two falls.",
     "It was spread before any ice formed.",
     "It removed the steps."],
    "After it was spread, the morning falls stopped.",
    "The passage puts the sand at 7:15 and then reports no more falls. It does not prove the sand was the only cause, and it does not say the sand caused the earlier falls.")
add("PC10", "pc",
    """A compass needle points toward magnetic north, which is not the same as the geographic North Pole. Maps often show the difference as declination. If you ignore declination, a long hike can drift off the planned line even when you walk a straight bearing.

A hiker who ignores declination should expect that:""",
    ["The route may drift off the map line over a long distance.",
     "The compass will point at the geographic North Pole.",
     "Declination matters only indoors.",
     "A straight bearing always matches the map's north."],
    "The route may drift off the map line over a long distance.",
    "The last sentence says a long hike can drift off the planned line. The passage also says magnetic north is not the geographic pole.")
add("PC11", "pc",
    """The dining facility serves breakfast from 5:30 to 8:00. Eggs and oatmeal are offered every weekday. Pancakes are served only on Monday and Thursday. Fruit is available at every breakfast.

On Wednesday, which food is not listed as being served?""",
    ["Pancakes", "Eggs", "Oatmeal", "Fruit"],
    "Pancakes",
    "Pancakes are only on Monday and Thursday. Eggs, oatmeal, and fruit are available on weekdays, which includes Wednesday.")
add("PC12", "pc",
    """Noise-canceling headsets can help in a loud shop, but they do not replace earplugs rated for the tool you are using. A headset made for music may not block the sharp sound of a grinder. Read the noise-reduction rating before you trust the gear.

Which conclusion is supported?""",
    ["A music headset may be the wrong protection for a grinder.",
     "Any headset is enough for every tool.",
     "Earplugs are illegal in the shop.",
     "Noise-reduction ratings are only decorations."],
    "A music headset may be the wrong protection for a grinder.",
    "The passage says a music headset may not block a grinder and tells you to read the rating. It does not ban earplugs or treat the rating as decoration.")

# ---------- Arithmetic Reasoning ----------
add("AR01", "ar", "A group has 36 people. One quarter of them are on duty. How many are not on duty?",
    ["9", "12", "27", "30"], "27",
    "Three quarters are not on duty: (3/4) × 36 = 27. The trap 9 is only the quarter on duty.", 1)
add("AR02", "ar", "A truck travels 150 miles in 3 hours at a steady speed. What is its average speed?",
    ["45 mph", "50 mph", "53 mph", "450 mph"], "50 mph",
    "Speed = distance ÷ time = 150 ÷ 3 = 50 mph.", 1)
add("AR03", "ar", "Paint costs $18 a gallon. A job needs 4.5 gallons. What is the paint cost?",
    ["$72.00", "$76.50", "$81.00", "$90.00"], "$81.00",
    "18 × 4.5 = 18 × 4 + 18 × 0.5 = 72 + 9 = 81.", 2)
add("AR04", "ar", "A shift starts at 6:40 a.m. and ends at 3:10 p.m. How long is the shift?",
    ["8 hours 30 minutes", "9 hours 30 minutes", "8 hours 10 minutes", "6 hours 30 minutes"],
    "8 hours 30 minutes",
    "From 6:40 to 3:10 is 8 hours and 30 minutes. From 6:40 to 2:40 would be 8 hours; the extra 30 minutes lands at 3:10.", 2)
add("AR05", "ar", "The ratio of wrenches to sockets is 3 to 5. There are 24 wrenches. How many sockets are there?",
    ["15", "24", "40", "45"], "40",
    "3/5 = 24/x, so x = 24 × 5 / 3 = 40.", 2)
add("AR06", "ar", "A jacket priced at $80 is discounted 25%. What is the sale price?",
    ["$20", "$55", "$60", "$75"], "$60",
    "Twenty-five percent of 80 is 20. The sale price is 80 − 20 = 60. The $20 choice is only the discount.", 1)
add("AR07", "ar", "After a 20% increase, a part costs $48. What was the price before the increase?",
    ["$28.00", "$38.40", "$40.00", "$57.60"], "$40.00",
    "The new price is 120% of the original, so original = 48 / 1.20 = 40. Subtracting 20% of 48 gives 38.40, which undoes the wrong base.", 3)
add("AR08", "ar", "Working alone, Alex finishes a job in 6 hours and Blair finishes the same job in 3 hours. How long will the job take if they work together at those rates?",
    ["1 hour", "2 hours", "4.5 hours", "9 hours"], "2 hours",
    "Rates add: 1/6 + 1/3 = 1/6 + 2/6 = 1/2 of the job per hour, so the job takes 2 hours.", 3)
add("AR09", "ar", "What is the average of 72, 85, 91, and 68?",
    ["76", "79", "82", "316"], "79",
    "The sum is 72 + 85 + 91 + 68 = 316. The average is 316 / 4 = 79. The 316 choice is the sum, not the average.", 2)
add("AR10", "ar", "On a map, 1 inch represents 20 miles. A road measures 3.5 inches on the map. How long is the road?",
    ["23.5 miles", "60 miles", "70 miles", "75 miles"], "70 miles",
    "3.5 × 20 = 70 miles.", 1)
add("AR11", "ar", "You buy 3 notebooks at $2.40 each and 2 pens at $1.15 each. What is the total?",
    ["$7.20", "$8.35", "$9.50", "$10.70"], "$9.50",
    "Notebooks: 3 × 2.40 = 7.20. Pens: 2 × 1.15 = 2.30. Total: 7.20 + 2.30 = 9.50.", 2)
add("AR12", "ar", "A tank holds 40 gallons when full. It is 3/8 full. How many gallons are in it?",
    ["5", "12", "15", "24"], "15",
    "(3/8) × 40 = 15.", 1)
add("AR13", "ar", "A runner completes 5 laps. Each lap is 400 meters. How many kilometers is that?",
    ["0.2 km", "2 km", "20 km", "200 km"], "2 km",
    "5 × 400 = 2,000 meters. 2,000 meters = 2 kilometers.", 2)
add("AR14", "ar", "How much simple interest is earned on $200 at 5% per year for 2 years? Give the interest only, not the total.",
    ["$10", "$20", "$50", "$220"], "$20",
    "Interest = principal × rate × time = 200 × 0.05 × 2 = 20. The $220 choice adds the principal back in.", 2)
add("AR15", "ar", "Eighteen of 60 recruits scored above a drill target. What percent is that?",
    ["18%", "30%", "42%", "60%"], "30%",
    "18 / 60 = 0.30 = 30%.", 1)
add("AR16", "ar", "A recipe for 4 people uses 2 cups of rice. How many cups are needed for 10 people, at the same amount per person?",
    ["4 cups", "5 cups", "8 cups", "12 cups"], "5 cups",
    "Ten people is 10/4 = 2.5 times the recipe. 2 × 2.5 = 5 cups.", 2)
add("AR17", "ar", "An aircraft flies 420 miles in 1 hour 24 minutes at a steady speed. What is the speed?",
    ["252 mph", "300 mph", "336 mph", "420 mph"], "300 mph",
    "1 hour 24 minutes = 1.4 hours. 420 / 1.4 = 300 mph.", 3)
add("AR18", "ar", "You have $50 and spend 2/5 of it. How much is left?",
    ["$20", "$25", "$30", "$40"], "$30",
    "You spend (2/5) × 50 = 20, so 50 − 20 = 30 remains. Equivalently, (3/5) × 50 = 30.", 2)
add("AR19", "ar", "Posts are placed every 6 feet along a 48-foot line, including a post at each end. How many posts are needed?",
    ["6", "8", "9", "48"], "9",
    "The line has 48 / 6 = 8 spaces. Posts, including both ends, are spaces + 1 = 9. Choosing 8 counts the spaces, not the posts.", 3)
add("AR20", "ar", "A mix uses 2 pounds at $3 a pound and 3 pounds at $5 a pound. What is the price per pound of the mix?",
    ["$3.80", "$4.00", "$4.20", "$8.00"], "$4.20",
    "Cost is 2 × 3 + 3 × 5 = 6 + 15 = 21 dollars for 5 pounds. 21 / 5 = 4.20 per pound.", 3)
add("AR21", "ar", "A pump can fill a tank in 8 hours. A drain can empty a full tank in 12 hours. If both are open and the tank starts empty, how long does it take to fill?",
    ["4 hours", "10 hours", "20 hours", "24 hours"], "24 hours",
    "The pump adds 1/8 of the tank per hour and the drain removes 1/12. Net rate: 1/8 − 1/12 = 3/24 − 2/24 = 1/24 of the tank per hour, so 24 hours.", 3)
add("AR22", "ar", "A shop floor is 18 feet by 12 feet. Each roll of covering handles 36 square feet. What is the minimum number of rolls needed?",
    ["4", "6", "8", "30"], "6",
    "Area = 18 × 12 = 216 square feet. 216 / 36 = 6 rolls.", 2)

# ---------- Mathematics Knowledge ----------
add("MK01", "mk", "What is the value of 3 + 4 × 2?",
    ["11", "14", "18", "24"], "11",
    "Multiply before you add: 4 × 2 = 8, then 3 + 8 = 11. Adding first to get 14 is the trap.", 1)
add("MK02", "mk", "What is the value of 2⁵?",
    ["10", "16", "25", "32"], "32",
    "2⁵ = 2 × 2 × 2 × 2 × 2 = 32. It is not 2 × 5.", 1)
add("MK03", "mk", "Solve for x: 3x − 5 = 16.",
    ["3", "5", "7", "11"], "7",
    "Add 5: 3x = 21. Divide by 3: x = 7.", 1)
add("MK04", "mk", "A triangle has a base of 10 and a height of 6. What is its area?",
    ["16", "30", "32", "60"], "30",
    "Area = (1/2) × base × height = (1/2) × 10 × 6 = 30. The 60 choice forgets the one-half.", 2)
add("MK05", "mk", "What is the perimeter of a rectangle that is 7 units long and 4 units wide?",
    ["11", "22", "28", "44"], "22",
    "Perimeter = 2 × (7 + 4) = 22. The 28 choice is the area.", 1)
add("MK06", "mk", "A right triangle has legs of 6 and 8. What is the hypotenuse?",
    ["10", "12", "14", "48"], "10",
    "6² + 8² = 36 + 64 = 100, and √100 = 10.", 2)
add("MK07", "mk", "Two angles of a triangle measure 40° and 65°. What is the third angle?",
    ["55°", "75°", "105°", "180°"], "75°",
    "Angles in a triangle sum to 180°. 180 − 40 − 65 = 75.", 1)
add("MK08", "mk", "Which expression is equal to (x + 3)(x − 3)?",
    ["x² − 9", "x² + 9", "x² − 6x + 9", "x² + 6x + 9"], "x² − 9",
    "This is a difference of squares: (x + 3)(x − 3) = x² − 9. The x² + 9 choice is the usual sign error.", 2)
add("MK09", "mk", "What is the principal square root of 81?",
    ["8", "9", "18", "40.5"], "9",
    "9 × 9 = 81, and the principal square root is the non-negative one.", 1)
add("MK10", "mk", "What is the slope of the line through (1, 2) and (4, 8)?",
    ["1/2", "2", "3", "6"], "2",
    "Slope = (8 − 2) / (4 − 1) = 6/3 = 2.", 2)
add("MK11", "mk", "What is 3/4 + 1/8?",
    ["4/12", "1/2", "7/8", "1"], "7/8",
    "3/4 = 6/8. Then 6/8 + 1/8 = 7/8.", 2)
add("MK12", "mk", "What is |−7| + |3|?",
    ["4", "10", "−4", "−10"], "10",
    "Absolute value drops the sign: 7 + 3 = 10.", 1)
add("MK13", "mk", "Which product equals x² + 5x + 6?",
    ["(x + 2)(x + 3)", "(x + 1)(x + 6)", "(x − 2)(x − 3)", "(x + 5)(x + 1)"],
    "(x + 2)(x + 3)",
    "(x + 2)(x + 3) = x² + 3x + 2x + 6 = x² + 5x + 6.", 2)
add("MK14", "mk", "A circle has radius 7. Which expression is its circumference?",
    ["14π", "49π", "7π", "21π"], "14π",
    "Circumference = 2πr = 2π(7) = 14π. The 49π choice is the area, πr².", 2)
add("MK15", "mk", "If y = 2x + 1 and x = 4, what is y?",
    ["6", "8", "9", "12"], "9",
    "y = 2(4) + 1 = 9.", 1)
add("MK16", "mk", "What is the complement of a 35° angle?",
    ["35°", "55°", "65°", "145°"], "55°",
    "Complementary angles sum to 90°. 90 − 35 = 55. The 145° choice is the supplement (180 − 35).", 2)
add("MK17", "mk", "What is 10³ × 10²?",
    ["10⁵", "10⁶", "100⁵", "10"], "10⁵",
    "When multiplying powers of the same base, add the exponents: 3 + 2 = 5, so 10⁵.", 2)
add("MK18", "mk", "Solve for x: 2(x − 4) = 10.",
    ["1", "7", "9", "12"], "9",
    "Divide by 2: x − 4 = 5, so x = 9. Or expand: 2x − 8 = 10, 2x = 18, x = 9.", 2)
add("MK19", "mk", "A box is 3 by 4 by 5. What is its volume?",
    ["12", "47", "60", "120"], "60",
    "Volume = length × width × height = 3 × 4 × 5 = 60.", 1)
add("MK20", "mk", "Which fraction is largest?",
    ["2/3", "3/5", "5/8", "7/12"], "2/3",
    "2/3 is about 0.667, 5/8 is 0.625, 3/5 is 0.600, and 7/12 is about 0.583.", 3)
add("MK21", "mk", "What is the sum of the interior angles of a quadrilateral?",
    ["90°", "180°", "270°", "360°"], "360°",
    "A quadrilateral can be split into two triangles, and 180° + 180° = 360°.", 1)
add("MK22", "mk", "What is −8 − (−3)?",
    ["−11", "−5", "5", "11"], "−5",
    "Subtracting a negative is adding: −8 + 3 = −5. The −11 choice adds the magnitudes instead.", 2)
add("MK23", "mk", "What is 2⁻³?",
    ["−6", "−8", "1/6", "1/8"], "1/8",
    "A negative exponent is a reciprocal: 2⁻³ = 1/2³ = 1/8. It does not make the result negative.", 3)
add("MK24", "mk", "What is the median of 3, 9, and 4?",
    ["3", "4", "5.3", "9"], "4",
    "In order the numbers are 3, 4, 9. The median is the middle value, 4. The 5.3 choice is closer to the mean (16/3).", 2)

# ---------- General Science ----------
add("GS01", "gs", "At standard sea-level pressure, the boiling point of water is:",
    ["0°C", "32°C", "100°C", "212°C"], "100°C",
    "Water boils at 100°C (212°F) at sea level. 0°C is the freezing point. 212 is the Fahrenheit boiling point, not Celsius.")
add("GS02", "gs", "Which gas makes up most of Earth's atmosphere?",
    ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], "Nitrogen",
    "Dry air is about 78% nitrogen and about 21% oxygen. Carbon dioxide is a small fraction.")
add("GS03", "gs", "Which gas is released by photosynthesis in green plants?",
    ["Oxygen", "Nitrogen", "Helium", "Methane"], "Oxygen",
    "Photosynthesis uses carbon dioxide and water and releases oxygen.")
add("GS04", "gs", "In a typical animal cell, which organelle releases usable energy from food?",
    ["Mitochondrion", "Nucleus", "Cell wall", "Chloroplast"], "Mitochondrion",
    "Mitochondria are the site of most cellular respiration. Chloroplasts are for photosynthesis and are not typical of animal cells. Animal cells do not have a cell wall.")
add("GS05", "gs", "Arteries are blood vessels that:",
    ["Carry blood away from the heart", "Always carry oxygen-rich blood", "Carry blood only to the lungs", "Have no muscle in their walls"],
    "Carry blood away from the heart",
    "Artery means a vessel leaving the heart. The pulmonary artery carries oxygen-poor blood, so “always oxygen-rich” is too strong.")
add("GS06", "gs", "A solution with a pH of 3 is:",
    ["Acidic", "Neutral", "Basic", "A pH that is impossible"], "Acidic",
    "pH below 7 is acidic, 7 is neutral, and above 7 is basic.")
add("GS07", "gs", "The solid outer layer of Earth, the part we stand on, is the:",
    ["Crust", "Mantle", "Outer core", "Inner core"], "Crust",
    "The crust is the thin outer shell. The mantle lies beneath it, and the core is deeper still.")
add("GS08", "gs", "Newton's third law of motion says that forces occur:",
    ["In equal and opposite pairs", "Only when an object is at rest", "In proportion to an object's color", "Without a reaction"],
    "In equal and opposite pairs",
    "For every action there is an equal and opposite reaction. F = ma is the second law. Inertia is the first.")
add("GS09", "gs", "Which is a physical change, not a chemical change?",
    ["Ice melting", "Wood burning", "Iron rusting", "A firework exploding"], "Ice melting",
    "Melting changes state but not the substance. Burning, rusting, and the chemical reaction in a firework produce new substances.")
add("GS10", "gs", "Which planet is closest to the Sun?",
    ["Mercury", "Venus", "Earth", "Mars"], "Mercury",
    "The order outward from the Sun begins Mercury, Venus, Earth, Mars.")
add("GS11", "gs", "Sound does not travel through:",
    ["A vacuum", "Air", "Water", "Steel"], "A vacuum",
    "Sound is a vibration of matter. A vacuum has no medium to carry it. Sound does travel through air, water, and steel.")
add("GS12", "gs", "An electron has which electric charge?",
    ["Negative", "Positive", "No charge", "A charge that flips every second"], "Negative",
    "Electrons are negative, protons are positive, and neutrons have no charge.")
add("GS13", "gs", "In a typical animal cell, most of the DNA is in the:",
    ["Nucleus", "Cell membrane", "Ribosome only", "Cell wall"], "Nucleus",
    "The nucleus holds the cell's chromosomes. Mature mammalian red blood cells are a special case that lack nuclei; a typical animal cell has one.")
add("GS14", "gs", "Water vapor cooling and becoming liquid droplets in a cloud is:",
    ["Condensation", "Evaporation", "Sublimation", "Combustion"], "Condensation",
    "Condensation is gas to liquid. Evaporation is liquid to gas. Sublimation is solid to gas.")
add("GS15", "gs", "An object floats in water when its density is:",
    ["Less than the density of water", "Greater than the density of water", "Exactly zero", "Unrelated to density"],
    "Less than the density of water",
    "Ice floats because solid water is less dense than liquid water. A denser object sinks.")
add("GS16", "gs", "The Sun is:",
    ["A star", "A planet", "An asteroid", "A moon of Earth"], "A star",
    "The Sun is the star at the center of the solar system. Earth is a planet that orbits it.")
add("GS17", "gs", "If the mass of an object doubles and its acceleration stays the same, the net force on it:",
    ["Doubles", "Is cut in half", "Stays the same", "Drops to zero"], "Doubles",
    "Newton's second law: F = ma. Same acceleration and twice the mass means twice the force.")
add("GS18", "gs", "At a high altitude, water boils:",
    ["Below 100°C, because air pressure is lower", "At exactly 100°C, always", "Above 100°C, because the air is thinner", "Only if salt is added"],
    "Below 100°C, because air pressure is lower",
    "Boiling point falls as the pressure on the liquid falls. That is why cooking times change in the mountains.")

# ---------- Electronics ----------
add("EI01", "ei", "In the series circuit shown, what is the current through the 4 Ω resistor?",
    ["0.5 A", "1 A", "2 A", "3 A"], "1 A",
    "Series resistances add: 4 Ω + 8 Ω = 12 Ω. Current = 12 V / 12 Ω = 1 A. In series that same current passes through both resistors. The 3 A trap uses only the 4 Ω resistor.",
    2, image="assets/diagrams/circuit-series.svg")
add("EI02", "ei", "In the series circuit shown, what is the voltage across the 8 Ω resistor?",
    ["4 V", "6 V", "8 V", "12 V"], "8 V",
    "The series current is 1 A. Voltage across the 8 Ω resistor is 1 A × 8 Ω = 8 V. The 4 Ω resistor drops the other 4 V, and 4 + 8 = 12.",
    2, image="assets/diagrams/circuit-series.svg")
add("EI03", "ei", "In the parallel circuit shown, what total current does the battery supply?",
    ["1 A", "2 A", "3 A", "4 A"], "4 A",
    "Each 6 Ω branch draws 12 V / 6 Ω = 2 A. Parallel branch currents add, so the battery supplies 4 A. The equivalent resistance is 3 Ω, and 12 / 3 = 4 A as well.",
    2, image="assets/diagrams/circuit-parallel.svg")
add("EI04", "ei", "In the parallel circuit shown, the voltage across either 6 Ω resistor is:",
    ["3 V", "6 V", "9 V", "12 V"], "12 V",
    "Parallel branches are each connected across the source, so each resistor has the full 12 V across it.",
    2, image="assets/diagrams/circuit-parallel.svg")
add("EI05", "ei", "Which material is the best electrical conductor of these four?",
    ["Copper", "Rubber", "Glass", "Dry wood"], "Copper",
    "Metals such as copper have free electrons and conduct well. Rubber, glass, and dry wood are insulators.")
add("EI06", "ei", "The purpose of a fuse in a circuit is to:",
    ["Open the circuit if current gets too high", "Increase the voltage", "Store a charge for later", "Convert AC to a higher frequency"],
    "Open the circuit if current gets too high",
    "A fuse is a deliberate weak link. Excess current melts it and stops the flow before the wiring overheats.")
add("EI07", "ei", "Which statement distinguishes alternating current from direct current?",
    ["AC reverses direction; DC does not.", "AC cannot power a motor.", "DC has no voltage.", "DC is only found in lightning."],
    "AC reverses direction; DC does not.",
    "Direct current holds one polarity. Alternating current cycles direction, which is what household outlets supply.")
add("EI08", "ei", "A diode is used mainly to:",
    ["Let current pass in one direction", "Measure only temperature", "Increase wire thickness", "Store drinking water"],
    "Let current pass in one direction",
    "A diode conducts readily one way and blocks the other. An LED is a diode that also emits light.")
add("EI09", "ei", "A capacitor is a part that:",
    ["Stores electric charge", "Always has zero resistance", "Can only be used with magnets", "Measures current by glowing"],
    "Stores electric charge",
    "A capacitor stores energy in an electric field between its plates. It is not a fuse and it is not an ammeter.")
add("EI10", "ei", "Which wire is thicker?",
    ["12 AWG", "14 AWG", "18 AWG", "22 AWG"], "12 AWG",
    "On the American Wire Gauge scale, a smaller number is a thicker wire. 12 AWG is thicker than 14, 18, or 22 and can carry more current.")
add("EI11", "ei", "To measure the voltage across a resistor, a voltmeter should be connected:",
    ["In parallel with the resistor", "In series, as the only path", "Across the fuse only, with the circuit open", "In place of the ground wire, with no other connection"],
    "In parallel with the resistor",
    "Voltage is measured across a component, so the meter is in parallel with it. An ammeter, which measures current, goes in series.")
add("EI12", "ei", "A device draws 2 A from a 12 V source. How much power does it use?",
    ["6 W", "10 W", "14 W", "24 W"], "24 W",
    "Power = voltage × current = 12 × 2 = 24 watts.")
add("EI13", "ei", "In an open circuit, the current is:",
    ["Zero", "Infinite", "Always 1 amp", "Equal to the voltage"], "Zero",
    "An open is a break. With no complete path, current does not flow. A short is the opposite problem: very low resistance and high current.")
add("EI14", "ei", "An ammeter is connected so that it:",
    ["Is in series with the current it measures", "Is in parallel and has a very high resistance on purpose", "Replaces the insulation", "Touches only one wire and not the circuit"],
    "Is in series with the current it measures",
    "Current has to pass through an ammeter, so it is placed in series. A voltmeter is the instrument placed in parallel.")
add("EI15", "ei", "A current of 2 A flows through a 5 Ω resistor. How much power is used in that resistor?",
    ["7 W", "10 W", "20 W", "25 W"], "20 W",
    "P = I²R = 2² × 5 = 4 × 5 = 20 W. You can also find V = IR = 10 V and then P = VI = 20 W.")

# ---------- Auto ----------
add("AU01", "auto", "The four-stroke cycle, in order, is:",
    ["Intake, compression, power, exhaust", "Intake, power, compression, exhaust", "Exhaust, intake, power, compression", "Compression, intake, exhaust, power"],
    "Intake, compression, power, exhaust",
    "The piston draws the mixture in, squeezes it, is driven down by combustion, then pushes the exhaust out.")
add("AU02", "auto", "Using the diagram, which panel is the power stroke?",
    ["Panel 1", "Panel 2", "Panel 3", "Panel 4"], "Panel 3",
    "Panel 3 shows both valves closed, the piston down, and the ignition mark. That is the power stroke. Panel 1 is intake, panel 2 is compression, and panel 4 is exhaust.",
    2, image="assets/diagrams/four-stroke.svg")
add("AU03", "auto", "Using the diagram, which panel is the compression stroke?",
    ["Panel 1", "Panel 2", "Panel 3", "Panel 4"], "Panel 2",
    "Compression has both valves closed and the piston up, squeezing the mixture before the spark. That is panel 2. Panel 3 is power, after ignition, with the piston driven down.",
    2, image="assets/diagrams/four-stroke.svg")
add("AU04", "auto", "Using the diagram, which panel is the intake stroke?",
    ["Panel 1", "Panel 2", "Panel 3", "Panel 4"], "Panel 1",
    "Panel 1 has an open valve and an arrow into the cylinder while the piston is down. That is the mixture being drawn in.",
    1, image="assets/diagrams/four-stroke.svg")
add("AU05", "auto", "While a gasoline engine is running, which part recharges the battery?",
    ["The alternator", "The starter", "The radiator cap", "The brake pads"], "The alternator",
    "The alternator is driven by the running engine and feeds current back to the battery. The starter only cranks the engine to get it started.")
add("AU06", "auto", "The starter motor's job is to:",
    ["Crank the engine until it starts", "Charge the battery on the highway", "Cool the radiator", "Measure tire pressure"],
    "Crank the engine until it starts",
    "The starter turns the crankshaft to begin the cycle. After the engine runs on its own, the starter is out of the picture.")
add("AU07", "auto", "The main job of engine oil is to:",
    ["Reduce friction between moving parts", "Inflate the tires", "Replace the spark", "Raise the octane of the fuel"],
    "Reduce friction between moving parts",
    "Oil lubricates bearings, pistons, and other moving parts. It also carries some heat, but lubrication is the purpose tested here.")
add("AU08", "auto", "Engine coolant mainly:",
    ["Carries heat from the engine to the radiator", "Lubricates the wheel bearings", "Sparks the mixture", "Adds air to the tires"],
    "Carries heat from the engine to the radiator",
    "Coolant circulates through the engine, picks up heat, and gives that heat up at the radiator.")
add("AU09", "auto", "On a disc brake, the pads:",
    ["Squeeze the rotor", "Pump fuel to the rail", "Open the intake valve", "Charge the battery"],
    "Squeeze the rotor",
    "Hydraulic pressure pushes the pads against the spinning rotor, and friction slows the wheel.")
add("AU10", "auto", "On a manual-transmission car, pressing the clutch pedal:",
    ["Disconnects the engine from the transmission", "Locks the differential", "Applies only the parking brake", "Advances the ignition timing"],
    "Disconnects the engine from the transmission",
    "The clutch lets you separate engine rotation from the gearbox so you can shift or stop without stalling.")
add("AU11", "auto", "A differential lets the drive wheels:",
    ["Rotate at different speeds in a turn", "Stop using engine oil", "Share one spark plug", "Avoid using brakes"],
    "Rotate at different speeds in a turn",
    "In a turn the outside wheel travels farther than the inside wheel. The differential allows those two speeds.")
add("AU12", "auto", "Compared with a low-viscosity oil, a higher-viscosity oil is:",
    ["Thicker", "Always lighter in color", "A type of brake fluid", "Used only in the radiator"],
    "Thicker",
    "Viscosity is resistance to flow. A higher number flows more slowly; it is thicker.")
add("AU13", "auto", "A typical passenger-car battery is:",
    ["12 volts", "1.5 volts", "120 volts", "480 volts"], "12 volts",
    "The common lead-acid car battery is a 12-volt battery, made of six cells of about 2 volts each.")
add("AU14", "auto", "Adding antifreeze to coolant:",
    ["Lowers the freezing point and raises the boiling point", "Removes the need for a radiator", "Replaces engine oil", "Makes the mixture freeze at a higher temperature"],
    "Lowers the freezing point and raises the boiling point",
    "A proper coolant mix stays liquid below 0°C and boils above the boiling point of plain water under the system's pressure.")

# ---------- Shop ----------
add("SH01", "shop", "A Phillips screwdriver is recognized by its:",
    ["Cross-head tip", "Single flat blade", "Socket on a ratchet", "Curved claw"],
    "Cross-head tip",
    "A Phillips screwdriver has a cross-head tip. People also call that tip a cross slot. It is not a crosscut. A crosscut saw is a wood saw that cuts across the grain. A single flat blade is a slotted screwdriver, and a claw belongs on a hammer.")
add("SH02", "shop", "Which saw is the usual choice for cutting metal?",
    ["Hacksaw", "Crosscut handsaw", "Rip saw", "Pruning saw"], "Hacksaw",
    "A hacksaw's fine blade cuts metal. Crosscut and rip saws are for wood. A pruning saw is for branches.")
add("SH03", "shop", "Sandpaper marked with a higher grit number is:",
    ["Finer", "Coarser", "Thicker in the paper", "Only for metal"], "Finer",
    "Grit count is grains per area. More grains means smaller grains and a finer scratch pattern. 220 grit is finer than 80 grit.")
add("SH04", "shop", "A level is used to check whether a surface is:",
    ["Horizontal or plumb", "Electrically hot", "The right temperature", "Sharp enough to cut"],
    "Horizontal or plumb",
    "The bubble tells you when a surface is level (horizontal) or plumb (vertical).")
add("SH05", "shop", "Before drilling a hole in metal, a center punch is used to:",
    ["Make a dimple so the bit does not walk", "Cut the threads", "Measure the diameter", "Cool the bit"],
    "Make a dimple so the bit does not walk",
    "The dimple gives the drill a place to start. Without it the bit skates across the surface.")
add("SH06", "shop", "Which tool cuts internal threads, such as the threads inside a nut?",
    ["A tap", "A die", "A plane", "A file"], "A tap",
    "A tap cuts threads on the inside of a hole. A die cuts threads on the outside of a rod.")
add("SH07", "shop", "A C-clamp is used to:",
    ["Hold work to a bench", "Measure voltage", "Inflate a tire", "Cut a mortise by itself"],
    "Hold work to a bench",
    "The C-shaped frame and screw press the work down so it does not move while you cut or drill.")
add("SH08", "shop", "The piece of shop safety gear this kind of work requires on your face is:",
    ["Safety glasses", "Earplugs alone, with no eye protection", "A necktie", "Cotton gloves while using a grinder"],
    "Safety glasses",
    "Eye protection is the basic requirement around chips, dust, and grinders. Gloves and a grinder are a separate hazard because a glove can catch.")
add("SH09", "shop", "An adjustable wrench has:",
    ["One movable jaw", "No jaws", "A blade like a saw", "A cross-shaped tip only"],
    "One movable jaw",
    "The knurled screw opens and closes one jaw so the wrench fits more than one nut size. A fixed open-end wrench does not adjust.")
add("SH10", "shop", "A crosscut saw is made to cut wood:",
    ["Across the grain", "Only through steel plate", "By melting it", "Parallel to the grain, and never across it"],
    "Across the grain",
    "Crosscut teeth slice wood across the grain. A rip saw cuts with the grain. A crosscut saw is not a Phillips screwdriver. The screwdriver with a cross-head tip is the Phillips.")
add("SH11", "shop", "Why is a wrench a better choice than pliers for turning a hex nut?",
    ["Pliers tend to round off the corners", "A wrench cannot fit a hex nut", "Pliers measure torque exactly", "A wrench is only for wood"],
    "Pliers tend to round off the corners",
    "Pliers grip on the corners and slip. A wrench bears on the flats of the nut.")
add("SH12", "shop", "A combination square can be used to check:",
    ["A 90° angle", "Battery voltage", "Tire pressure", "Thread pitch by electricity"],
    "A 90° angle",
    "The head of a combination square sits at 90° to the blade, so you can check a square corner. Many also mark 45°.")

# ---------- Mechanical ----------
add("MC01", "mc", "On the lever shown, what ideal effort force balances the 30 lb load? Ignore friction and the weight of the bar.",
    ["5 lb", "10 lb", "30 lb", "90 lb"], "10 lb",
    "For a first-class lever, effort × effort arm = load × load arm. E × 6 ft = 30 lb × 2 ft, so E = 60/6 = 10 lb. The 90 lb trap multiplies the load by 6/2 instead of by 2/6.",
    2, image="assets/diagrams/lever.svg")
add("MC02", "mc", "The small gear turns at 80 rpm clockwise and drives the large gear. How does the large gear turn?",
    ["20 rpm counterclockwise", "20 rpm clockwise", "80 rpm counterclockwise", "320 rpm counterclockwise"],
    "20 rpm counterclockwise",
    "Speed scales by teeth: 80 × (10/40) = 20 rpm. External gears mesh in opposite directions, so the large gear turns counterclockwise. The 320 rpm trap multiplies by 4 instead of dividing.",
    3, image="assets/diagrams/gears.svg")
add("MC03", "mc", "Ignoring friction, what pull on the free end lifts the 80 lb load?",
    ["20 lb", "40 lb", "80 lb", "160 lb"], "40 lb",
    "Two rope strands support the movable pulley, so the ideal mechanical advantage is 2. The pull is 80 / 2 = 40 lb. Real friction would make the pull a bit more than 40, not less.",
    2, image="assets/diagrams/pulley.svg")
add("MC04", "mc", "Ignoring friction, which ramp needs less force to move the same crate up to the platform?",
    ["Ramp A", "Ramp B", "They need the same force", "Neither, because only the crate's color matters"],
    "Ramp B",
    "The heights are the same, so the work against gravity is about the same. Ramp B is longer and less steep, so that work is spread over more distance and the force along the ramp is smaller.",
    2, image="assets/diagrams/ramp.svg")
add("MC05", "mc", "Which is a first-class lever?",
    ["A seesaw", "A wheelbarrow", "A pair of tweezers", "A fishing rod held at the butt with the hand partway up"],
    "A seesaw",
    "On a seesaw the fulcrum is between the effort and the load. A wheelbarrow is second class. Tweezers and that fishing-rod grip are third class.")
add("MC06", "mc", "On a wheelbarrow, the ideal mechanical advantage is:",
    ["Greater than 1, so the effort is less than the load", "Always exactly 1", "Less than 1, so you must lift more than the load", "Negative"],
    "Greater than 1, so the effort is less than the load",
    "A wheelbarrow is a second-class lever: the load sits between the wheel (fulcrum) and your hands. The effort arm is longer than the load arm.")
add("MC07", "mc", "Tweezers are a third-class lever. Compared with the force on the object, the force you apply is:",
    ["Greater", "Smaller", "Always zero", "Unrelated, because third-class levers have no fulcrum"],
    "Greater",
    "The effort is between the fulcrum and the load, so the effort arm is shorter. You trade a larger force for a wider movement at the tips.")
add("MC08", "mc", "A single fixed pulley, with the rope pulled down to lift a load up, has an ideal mechanical advantage of:",
    ["1", "2", "4", "0"], "1",
    "A fixed pulley changes the direction of the force. It does not multiply it. One strand supports the load, so the ideal pull equals the load.")
add("MC09", "mc", "A 40 lb force is spread evenly over 2 square inches. What is the pressure?",
    ["10 psi", "20 psi", "38 psi", "80 psi"], "20 psi",
    "Pressure = force / area = 40 lb / 2 in² = 20 pounds per square inch.")
add("MC10", "mc", "The same 40 lb force is applied to 0.5 square inch instead of 2 square inches. The pressure:",
    ["Increases", "Decreases", "Stays 20 psi", "Becomes zero"], "Increases",
    "Pressure = force / area. A smaller area under the same force raises the pressure: 40 / 0.5 = 80 psi, compared with 20 psi on 2 square inches.")
add("MC11", "mc", "In a hydraulic jack, a 10 lb force pushes a piston of 1 square inch. The output piston has an area of 5 square inches. Ignoring losses, the output force is:",
    ["2 lb", "10 lb", "15 lb", "50 lb"], "50 lb",
    "Pressure is 10 lb / 1 in² = 10 psi throughout the fluid. Output force = pressure × area = 10 × 5 = 50 lb.")
add("MC12", "mc", "All else equal, an object is more stable when its center of gravity is:",
    ["Lower", "Higher", "Outside the object, above it", "Moving to the uphill side"],
    "Lower",
    "A lower center of gravity has to be lifted farther before the object tips over its pivot edge. High and narrow objects tip more easily.")
add("MC13", "mc", "Friction between two solid surfaces:",
    ["Opposes sliding", "Always speeds sliding up", "Exists only in liquids", "Increases when the surfaces are perfectly separated by a thick oil film"],
    "Opposes sliding",
    "Friction acts against the relative motion, or against the motion that is about to start. A thick oil film is there to reduce that friction, not increase it.")
add("MC14", "mc", "To apply the same torque to a bolt, a longer wrench handle requires:",
    ["Less force", "More force", "The same force, because torque ignores length", "No force at all"],
    "Less force",
    "Torque = force × perpendicular distance from the bolt. A longer handle is a larger distance, so the force can be smaller for the same torque.")

# ---------- Assembling Objects ----------
add("AO01", "ao", "The drawing shows two pieces and four ways they might be joined. The dots have to meet. Which letter is the correct join?",
    ["A", "B", "C", "D"], "C",
    "C places the square against the rectangle's right edge so the two dots are the same point and the edges meet. A stacks them without the dots touching. B leaves a gap and points the square's dot outward. D overlaps the square into the rectangle instead of joining on the marked edge.",
    2, image="assets/diagrams/ao-dots.svg", lock=True)
add("AO02", "ao", "The slice has to fill the missing quarter of the disk. Which letter shows that assembly?",
    ["A", "B", "C", "D"], "B",
    "B sets the quarter-disk into the open northeast of the circle and completes the disk. A leaves the slice off to the side. C puts a quarter in the wrong part of the circle and leaves the original gap. D attaches a half-disk instead of the quarter.",
    2, image="assets/diagrams/ao-quarter.svg", lock=True)
add("AO03", "ao", "The square piece has to continue the bar into one longer rectangle, joined on a full edge with no overlap. Which letter does that?",
    ["A", "B", "C", "D"], "D",
    "D attaches the square to the short end of the bar, same height, so the outline is one rectangle. A makes an L. B overlaps the square onto the bar. C sets the square on the long side, which leaves a bump rather than a straight bar.",
    2, image="assets/diagrams/ao-bar.svg", lock=True)
add("AO04", "ao", "The square plug has to fill the square hole. Which letter shows that?",
    ["A", "B", "C", "D"], "A",
    "A puts the square plug in the square opening. B uses a circle, which does not match the plug. C leaves the hole empty and sets the plug outside the frame. D puts a triangle in the opening.",
    1, image="assets/diagrams/ao-hole.svg", lock=True)
add("AO05", "ao", "An arrow points up. It is rotated 90° clockwise in the plane of the page. It now points:",
    ["Right", "Left", "Down", "Still up"], "Right",
    "A quarter turn clockwise sends up to the right, right to down, down to the left, and left to up.")
add("AO06", "ao", "An arrow points up. It is rotated 90° counterclockwise. It now points:",
    ["Left", "Right", "Down", "Still up"], "Left",
    "Counterclockwise is the opposite of clockwise. From up, a quarter turn counterclockwise points left.")
add("AO07", "ao", "An arrow points right. After a 180° turn in the plane of the page, it points:",
    ["Left", "Up", "Down", "Right"], "Left",
    "A half turn reverses direction. Right becomes left. Up would become down.")
add("AO08", "ao", "The lowercase letter b is rotated 180° in the plane of the page (turned upside down, not mirrored). It looks like:",
    ["q", "d", "p", "b"], "q",
    "Turning b upside down produces q. A left-right mirror of b is d, which is a flip, not this rotation.")
add("AO09", "ao", "The lowercase letter b is mirrored left-to-right, not rotated. It looks like:",
    ["d", "q", "p", "n"], "d",
    "A horizontal flip swaps the stem side. b becomes d. The 180° rotation, which is a different move, produces q.")
add("AO10", "ao", "A clock's hour hand points at 6. It is rotated 90° clockwise. It now points at:",
    ["9", "3", "12", "6"], "9",
    "The hand at 6 points down. A quarter turn clockwise moves it toward 7, 8, and then 9, which is to the left.")
add("AO11", "ao", "A clock's hour hand points at 3. After a 180° rotation it points at:",
    ["9", "12", "6", "3"], "9",
    "A half turn sends 3 to the opposite side of the clock, which is 9. It sends 12 to 6.")
add("AO12", "ao", "A card has a mark on its northeast corner. The card is rotated 90° clockwise. The mark is now at the:",
    ["Southeast corner", "Northwest corner", "Southwest corner", "Northeast corner"],
    "Southeast corner",
    "Clockwise: northeast goes to southeast, southeast to southwest, southwest to northwest, and northwest to northeast.")
add("AO13", "ao", "Two identical squares are joined along one full edge, with no overlap. The outline is:",
    ["A rectangle that is not a square", "Still a square", "A triangle", "A circle"],
    "A rectangle that is not a square",
    "Joining two squares on a full side produces a 1-by-2 rectangle. Opposite sides match, so it is a rectangle, and the sides are not all equal, so it is not a square.")
add("AO14", "ao", "A tab sticking out of one piece is meant to lock into the other piece. It fits best into:",
    ["A notch the same shape, cut into the edge", "Another tab sticking out the same way", "A smooth edge with nothing cut", "A hole smaller than the tab"],
    "A notch the same shape, cut into the edge",
    "Assembling-objects joins match a projection to a matching cutout. Two tabs collide, a smooth edge has nowhere for the tab to seat, and a smaller hole will not take it.")


def main() -> None:
    ids = [item["id"] for item in Q]
    dupes = [i for i, n in Counter(ids).items() if n > 1]
    if dupes:
        raise SystemExit(f"duplicate ids: {dupes}")
    stems = [item["stem"] for item in Q]
    stem_dupes = [s[:40] for s, n in Counter(stems).items() if n > 1]
    if stem_dupes:
        raise SystemExit(f"duplicate stems: {stem_dupes}")
    counts = Counter(item["topic"] for item in Q)
    missing = {topic: need for topic, need in MINIMUMS.items() if counts[topic] < need}
    if missing:
        raise SystemExit(f"below minimums: {missing}; have {dict(counts)}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(Q, ensure_ascii=False, indent=2)
    OUT.write_text("window.BANK = " + payload + ";\n", encoding="utf-8")
    print(f"Wrote {OUT} ({len(Q)} items)")
    for topic in TOPIC_EXAM:
        print(f"  {topic:5} {counts[topic]:3}  {TOPIC_EXAM[topic]}")


if __name__ == "__main__":
    main()
